import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cartItems, products } from "@/db/schema";
import { eq, and } from "drizzle-orm";

// GET cart items
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId");

  if (!sessionId) {
    return NextResponse.json({ items: [] });
  }

  const items = await db
    .select({
      id: cartItems.id,
      productId: cartItems.productId,
      quantity: cartItems.quantity,
      name: products.name,
      price: products.price,
      image: products.image,
      tagline: products.tagline,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .where(
      and(
        eq(cartItems.sessionId, sessionId),
        eq(products.published, true),
        eq(products.notifyOnly, false)
      )
    );

  return NextResponse.json({ items });
}

// ADD to cart
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { sessionId, productId } = body;

  if (!sessionId || !productId) {
    return NextResponse.json(
      { error: "Missing fields" },
      { status: 400 }
    );
  }

  const [product] = await db
    .select({ id: products.id })
    .from(products)
    .where(
      and(
        eq(products.id, Number(productId)),
        eq(products.published, true),
        eq(products.notifyOnly, false)
      )
    )
    .limit(1);

  if (!product) {
    return NextResponse.json(
      { error: "Product not found." },
      { status: 404 }
    );
  }

  // Check if item already in cart
  const existing = await db
    .select()
    .from(cartItems)
    .where(
      and(
        eq(cartItems.sessionId, sessionId),
        eq(cartItems.productId, productId)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    // Increment quantity
    await db
      .update(cartItems)
      .set({ quantity: existing[0].quantity + 1 })
      .where(eq(cartItems.id, existing[0].id));
  } else {
    await db.insert(cartItems).values({
      sessionId,
      productId,
      quantity: 1,
    });
  }

  return NextResponse.json({ success: true });
}

// UPDATE quantity
export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const { itemId, quantity, sessionId } = body;

  if (!itemId || !sessionId || quantity < 1) {
    return NextResponse.json({ error: "Invalid" }, { status: 400 });
  }

  const [available] = await db.select({id:cartItems.id}).from(cartItems).innerJoin(products,eq(cartItems.productId,products.id))
    .where(and(eq(cartItems.id,itemId),eq(cartItems.sessionId,sessionId),eq(products.published,true),eq(products.notifyOnly,false))).limit(1);
  if (!available) return NextResponse.json({error:"This item is not available for purchase."},{status:400});
  await db
    .update(cartItems)
    .set({ quantity })
    .where(
      and(
        eq(cartItems.id, itemId),
        eq(cartItems.sessionId, sessionId)
      )
    );

  return NextResponse.json({ success: true });
}

// DELETE from cart
export async function DELETE(request: NextRequest) {
  const body = await request.json();
  const { itemId, sessionId } = body;

  if (!itemId || !sessionId) {
    return NextResponse.json(
      { error: "Missing itemId" },
      { status: 400 }
    );
  }

  await db.delete(cartItems).where(
    and(
      eq(cartItems.id, itemId),
      eq(cartItems.sessionId, sessionId)
    )
  );

  return NextResponse.json({ success: true });
}