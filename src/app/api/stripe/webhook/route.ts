import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { Resend } from "resend";
import { db } from "@/db";
import { cartItems, orderItems, orders, products } from "@/db/schema";
import { eq, and, inArray, sql } from "drizzle-orm";
import { choiceLabel } from "@/lib/options";
import { escapeHtml } from "@/lib/escape";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const webhookSecretValue = process.env.STRIPE_WEBHOOK_SECRET;
const resendApiKey = process.env.RESEND_API_KEY;
const adminEmail = process.env.ADMIN_EMAIL;

if (!stripeSecretKey) {
  throw new Error("STRIPE_SECRET_KEY is required");
}

if (!webhookSecretValue) {
  throw new Error("STRIPE_WEBHOOK_SECRET is required");
}

if (!resendApiKey) {
  throw new Error("RESEND_API_KEY is required");
}

if (!adminEmail) {
  throw new Error("ADMIN_EMAIL is required");
}

const webhookSecret = webhookSecretValue;

const stripe = new Stripe(stripeSecretKey);
const resend = new Resend(resendApiKey);

export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing Stripe signature" },
      { status: 400 }
    );
  }

  const body = await request.text();

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      webhookSecret
    );
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error);

    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 }
    );
  }

  if (
    event.type !== "checkout.session.completed" &&
    event.type !== "checkout.session.async_payment_succeeded"
  ) {
    return NextResponse.json({ received: true });
  }

  const session = event.data.object as Stripe.Checkout.Session;

  if (session.payment_status !== "paid") {
    return NextResponse.json({ received: true });
  }

  const sessionId = session.metadata?.sessionId;

  if (!sessionId) {
    console.error("Stripe checkout session is missing sessionId metadata.");

    return NextResponse.json(
      { error: "Missing session metadata" },
      { status: 400 }
    );
  }

  try {
    const result = await db.transaction(async (tx) => {
      // Stripe may send the same event more than once, even at the same moment.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${session.id}))`);
      const existingOrder = await tx
        .select({ id: orders.id })
        .from(orders)
        .where(eq(orders.stripeCheckoutSessionId, session.id))
        .limit(1);

      if (existingOrder.length > 0) {
        return { alreadyProcessed: true };
      }

      const snapshot = Object.entries(session.metadata ?? {})
        .filter(([key]) => /^items(_\d+)?$/.test(key))
        .sort(([a], [b]) => Number(a.split("_")[1] ?? 0) - Number(b.split("_")[1] ?? 0))
        .map(([, value]) => value)
        .join(",");
      const charged = snapshot
        .split(",")
        .filter(Boolean)
        .map((entry) => {
          const [productId, quantity, cents, size, color] = entry.split(":");
          return { productId: Number(productId), quantity: Number(quantity), price: (Number(cents) / 100).toFixed(2), size: size || null, color: color || null };
        });

      // Sessions opened before the snapshot existed fall back to the cart.
      const lines = charged.length
        ? charged
        : await tx
            .select({
              productId: cartItems.productId,
              quantity: cartItems.quantity,
              price: products.price,
              size: cartItems.size,
              color: cartItems.color,
            })
            .from(cartItems)
            .innerJoin(products, eq(cartItems.productId, products.id))
            .where(eq(cartItems.sessionId, sessionId));

      if (lines.length === 0) {
        throw new Error("No items found for paid order.");
      }

      const details = await tx
        .select({ id: products.id, name: products.name, image: products.image, options: products.options })
        .from(products)
        .where(inArray(products.id, lines.map((line) => line.productId)));

      const items = lines.map((line) => {
        const product = details.find((row) => row.id === line.productId);
        if (!product) {
          throw new Error(`Paid product ${line.productId} no longer exists.`);
        }
        const image = product.options?.colors.find((c) => c.name === line.color)?.image ?? product.image;
        return { ...line, price: String(line.price), name: product.name, image };
      });

      const subtotal = items.reduce(
        (sum, item) => sum + Number(item.price) * item.quantity,
        0
      );

      // Record what Stripe actually charged.
      const total =
        session.amount_total != null
          ? session.amount_total / 100
          : subtotal + (subtotal >= 35 ? 0 : 4.99);
      const tax = (session.total_details?.amount_tax ?? 0) / 100;
      const shipping = Math.max(0, total - subtotal - tax);

      const paymentIntentId =
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id ?? null;

      const customerEmail =
        session.customer_details?.email ?? null;

      const customerPhone =
        session.customer_details?.phone ?? null;

      const shippingAddress =
        session.collected_information?.shipping_details
          ? {
              name:
                session.collected_information.shipping_details.name ?? null,
              address:
                session.collected_information.shipping_details.address,
            }
          : null;

      const [order] = await tx
        .insert(orders)
        .values({
          sessionId,
          stripeCheckoutSessionId: session.id,
          stripePaymentIntentId: paymentIntentId,
          status: "paid",
          customerEmail,
          customerPhone,
          subtotal: subtotal.toFixed(2),
          shipping: shipping.toFixed(2),
          total: total.toFixed(2),
          shippingAddress,
        })
        .returning({ id: orders.id });

      for (const item of items) {
        await tx.insert(orderItems).values({
          orderId: order.id,
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
          size: item.size,
          color: item.color,
        });

        await tx
          .update(products)
          .set({
            stockCount: sql`greatest(${products.stockCount} - ${item.quantity}, 0)`,
          })
          .where(eq(products.id, item.productId));
      }

      await tx
        .delete(cartItems)
        .where(
          and(
            eq(cartItems.sessionId, sessionId),
            inArray(cartItems.productId, items.map((item) => item.productId))
          )
        );

      return {
  alreadyProcessed: false,
  orderId: order.id,
  customerEmail,
  customerName: shippingAddress?.name ?? null,
  customerPhone,
  shippingAddress: shippingAddress?.address ?? null,
  subtotal: subtotal.toFixed(2),
  shipping: shipping.toFixed(2),
  total: total.toFixed(2),
  items: items.map((item) => ({
    name: item.name,
    quantity: item.quantity,
    price: item.price,
    choice: choiceLabel(item.size, item.color),
  })),
};

});

    console.log(
      result.alreadyProcessed
        ? `Stripe order already processed: ${session.id}`
        : `Stripe order created: ${result.orderId}`
    );

    if (!result.alreadyProcessed) {
      const itemsHtml = (result.items ?? [])
  .map(
    (item: {
      name: string;
      quantity: number;
      price: string;
      choice: string;
    }) =>
      `<li>${escapeHtml(item.name)}${item.choice ? ` <strong>(${escapeHtml(item.choice)})</strong>` : ""} × ${item.quantity} — $${(
        Number(item.price) * item.quantity
      ).toFixed(2)}</li>`
  )
  .join("");

      const { error: emailError } = await resend.emails.send({
        from: "The Pun House <orders@thepunhouse.com>",
        to: [adminEmail!],
        subject: `New Pun House Order #${result.orderId}`,
        html: `
  <h2>🎉 New Pun House Order #${result.orderId}</h2>

  <p><strong>Status:</strong> Paid — Ready for fulfillment</p>

  <p>${new Date().toLocaleString("en-US", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/New_York",
  })}</p>

  <hr />

  <h3>Customer</h3>
  <p>
    <strong>Name:</strong> ${escapeHtml(result.customerName ?? "Not provided")}<br />
    <strong>Email:</strong> ${escapeHtml(result.customerEmail ?? "Not provided")}<br />
    <strong>Phone:</strong> ${escapeHtml(result.customerPhone ?? "Not provided")}
  </p>

  <h3>Ship To</h3>
  <p>
    ${escapeHtml(result.customerName ?? "Not provided")}<br />
    ${escapeHtml(result.shippingAddress?.line1 ?? "")}<br />
    ${
      result.shippingAddress?.line2
        ? `${escapeHtml(result.shippingAddress.line2)}<br />`
        : ""
    }
    ${escapeHtml(result.shippingAddress?.city ?? "")}, ${escapeHtml(result.shippingAddress?.state ?? "")} ${escapeHtml(result.shippingAddress?.postal_code ?? "")}<br />
    ${escapeHtml(result.shippingAddress?.country ?? "")}
  </p>

  <h3>Items</h3>
  <ul>
    ${itemsHtml}
  </ul>

  <p><strong>Subtotal:</strong> $${result.subtotal}</p>
  <p><strong>Shipping:</strong> $${result.shipping}</p>
  <p><strong>Total:</strong> $${result.total}</p>

  <hr />

  <p>
    <strong>Next step:</strong> Place this order with Gooten,
    then mark the order <strong>In Production</strong> in Admin.
  </p>

  <p>
    Log in to The Pun House admin to view the complete order.
  </p>
`,
      });

      if (emailError) {
        console.error(
          "New order email failed to send:",
          emailError
        );
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook processing failed:", error);

    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}