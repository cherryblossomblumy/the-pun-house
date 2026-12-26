import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { db } from "@/db";
import { cartItems, products } from "@/db/schema";
import { and, eq, inArray } from "drizzle-orm";
import { choiceLabel, resolveChoice, unitPrice } from "@/lib/options";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  throw new Error("STRIPE_SECRET_KEY is required");
}

const stripe = new Stripe(stripeSecretKey);

// Sales tax stays off until the Florida registration is approved and added in Stripe Tax.
const salesTax = process.env.NEXT_PUBLIC_SALES_TAX === "on";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId } = body;

    if (typeof sessionId !== "string" || !sessionId || sessionId.length > 100) {
      return NextResponse.json(
        { error: "Missing sessionId" },
        { status: 400 }
      );
    }

    const items = await db
      .select({
        id: cartItems.id,
        productId: cartItems.productId,
        quantity: cartItems.quantity,
        name: products.name,
        price: products.price,
        image: products.image,
        stockCount: products.stockCount,
        notifyOnly: products.notifyOnly,
        published: products.published,
        size: cartItems.size,
        color: cartItems.color,
        options: products.options,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.sessionId, sessionId));

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const notForSale=items.filter(item=>item.notifyOnly || !item.published);
    if (notForSale.length) {
      // Remove only stale items that can no longer be purchased, never charge for them.
      const remove=notForSale.map(item=>item.id);
      await db.delete(cartItems).where(and(eq(cartItems.sessionId,sessionId),inArray(cartItems.id,remove)));
      return NextResponse.json({error:"A coming-soon item was removed from this cart. Refresh your cart before checking out."},{status:409});
    }

    const unchosen = items.filter((item) => !resolveChoice(item.options, item.size, item.color));
    if (unchosen.length) {
      await db.delete(cartItems).where(and(eq(cartItems.sessionId, sessionId), inArray(cartItems.id, unchosen.map((item) => item.id))));
      return NextResponse.json({ error: "Please add that shirt again and pick its size and color." }, { status: 409 });
    }
    // The size upcharge is applied here, from the database, never from the browser.
    for (const item of items) item.price = unitPrice(item.price, item.options, item.size).toFixed(2);

    for (const item of items) {
      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        return NextResponse.json({ error: "Please refresh your cart and try again." }, { status: 400 });
      }
      if (item.quantity > item.stockCount) {
        return NextResponse.json(
          {
            error: `${item.name} does not have enough stock available.`,
          },
          { status: 400 }
        );
      }
    }

    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.price) * item.quantity,
      0
    );

    const shipping = subtotal >= 35 ? 0 : 4.99;

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
      items.map((item) => ({
        price_data: {
          currency: "usd",
          ...(salesTax && { tax_behavior: "exclusive" as const }),
          product_data: {
            ...(salesTax && { tax_code: "txcd_99999999" }), // general tangible goods
            name: item.size || item.color ? `${item.name} (${choiceLabel(item.size, item.color)})` : item.name,
          },
          unit_amount: Math.round(Number(item.price) * 100),
        },
        quantity: item.quantity,
      }));

    if (shipping > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          ...(salesTax && { tax_behavior: "exclusive" as const }),
          product_data: {
            // Florida taxes shipping the buyer cannot avoid (Fla. Admin. Code 12A-1.045), so it uses the goods code.
            ...(salesTax && { tax_code: "txcd_99999999" }),
            name: "Shipping",
          },
          unit_amount: 499,
        },
        quantity: 1,
      });
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

if (!siteUrl) {
  return NextResponse.json(
    { error: "Site URL is not configured." },
    { status: 500 }
  );
}

    // Snapshot of exactly what is being charged (productId:quantity:cents:size:color), so the
    // order is built from this and not from a cart that can change mid-payment.
    // Stripe caps each metadata value at 500 characters, so long carts spill into items_1, items_2...
    const chunks: string[] = [];
    for (const item of items) {
      const entry = `${item.productId}:${item.quantity}:${Math.round(Number(item.price) * 100)}:${item.size ?? ""}:${item.color ?? ""}`;
      const last = chunks[chunks.length - 1];
      if (last !== undefined && last.length + entry.length + 1 <= 500) chunks[chunks.length - 1] = `${last},${entry}`;
      else chunks.push(entry);
    }
    if (chunks.length > 40) {
      return NextResponse.json(
        { error: "Please check out with fewer different items at once." },
        { status: 400 }
      );
    }
    const charged = Object.fromEntries(chunks.map((chunk, i) => [i ? `items_${i}` : "items", chunk]));

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      ...(salesTax && { automatic_tax: { enabled: true } }),
      shipping_address_collection: {
        allowed_countries: ["US"],
      },
      phone_number_collection: {
        enabled: true,
      },
      metadata: {
        sessionId,
        ...charged,
      },
      success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/cart`,
    });

    return NextResponse.json({
      url: checkoutSession.url,
    });
  } catch (error) {
    console.error("Checkout error:", error);

    return NextResponse.json(
      { error: "Could not start checkout." },
      { status: 500 }
    );
  }
}
