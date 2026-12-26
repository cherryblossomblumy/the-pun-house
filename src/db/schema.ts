import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  numeric,
  timestamp,
  boolean,
  jsonb,
  customType,
  primaryKey,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { ProductOptions } from "@/lib/options";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  emoji: varchar("emoji", { length: 10 }).notNull().default("🎉"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const catalogReleases = pgTable("catalog_releases", {
  id: varchar("id", { length: 64 }).primaryKey(),
  draft: jsonb("draft").notNull(),
  cap: integer("cap").notNull(),
  publishedAt: timestamp("published_at"),
  acceptingOrders: boolean("accepting_orders").notNull().default(false),
});

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => "bytea" });
export const catalogReleaseMedia = pgTable("catalog_release_media", {
  releaseId: varchar("release_id", { length: 64 }).notNull().references(() => catalogReleases.id),
  slug: varchar("slug", { length: 255 }).notNull(),
  role: varchar("role", { length: 8 }).notNull(),
  image: bytea("image").notNull(),
}, (t) => [primaryKey({ columns: [t.releaseId,t.slug,t.role] })]);

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  tagline: varchar("tagline", { length: 255 }).notNull(),
  description: text("description").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  comparePrice: numeric("compare_price", { precision: 10, scale: 2 }),
  image: varchar("image", { length: 500 }).notNull(),
images: jsonb("images").$type<string[]>().notNull().default([]),
categoryId: integer("category_id")
    .references(() => categories.id)
    .notNull(),
  featured: boolean("featured").default(false).notNull(),
  bestSeller: boolean("best_seller").default(false).notNull(),
  stockCount: integer("stock_count").default(100).notNull(),

  releaseId: varchar("release_id", { length: 64 }).references(() => catalogReleases.id),
  options: jsonb("options").$type<ProductOptions>(),
  notifyOnly: boolean("notify_only").notNull().default(false),
  published: boolean("published").default(true).notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  sessionId: varchar("session_id", { length: 100 }).notNull(),
  stripeCheckoutSessionId: varchar("stripe_checkout_session_id", {
    length: 255,
  })
    .notNull()
    .unique(),
  stripePaymentIntentId: varchar("stripe_payment_intent_id", {
    length: 255,
  }),
  status: varchar("status", { length: 50 }).notNull().default("paid"),
  customerEmail: varchar("customer_email", { length: 255 }),
  customerPhone: varchar("customer_phone", { length: 50 }),
  trackingNumber: varchar("tracking_number", { length: 100 }),
  carrier: varchar("carrier", { length: 50 }),
  trackingEmailSentAt: timestamp("tracking_email_sent_at"),
  inProductionAt: timestamp("in_production_at"),
  shippedAt: timestamp("shipped_at"),
  deliveredAt: timestamp("delivered_at"),
  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
  shipping: numeric("shipping", { precision: 10, scale: 2 }).notNull(),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  shippingAddress: jsonb("shipping_address"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .references(() => orders.id)
    .notNull(),
  productId: integer("product_id")
    .references(() => products.id)
    .notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  quantity: integer("quantity").notNull(),
  image: varchar("image", { length: 500 }).notNull(),
  size: varchar("size", { length: 40 }),
  color: varchar("color", { length: 40 }),
});
export const cartItems = pgTable("cart_items", {
  id: serial("id").primaryKey(),
  sessionId: varchar("session_id", { length: 100 }).notNull(),
  productId: integer("product_id")
    .references(() => products.id)
    .notNull(),
  quantity: integer("quantity").default(1).notNull(),
  size: varchar("size", { length: 40 }),
  color: varchar("color", { length: 40 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const availabilityRequests = pgTable("availability_requests", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").references(() => products.id).notNull(),
  email: varchar("email",{length:254}).notNull(),
  firstName: varchar("first_name",{length:60}),
  requestedAt: timestamp("requested_at").defaultNow().notNull(),
},t=>[uniqueIndex("availability_requests_product_email").on(t.productId,t.email)]);

export const newsletterSignups = pgTable("newsletter_signups", {
  id: serial("id").primaryKey(),
  email: varchar("email",{length:254}).notNull().unique(),
  signedUpAt: timestamp("signed_up_at").defaultNow().notNull(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: varchar("name",{length:80}),
  email: varchar("email",{length:254}).notNull(),
  message: varchar("message",{length:3000}).notNull(),
  emailed: boolean("emailed").notNull().default(false),
  receivedAt: timestamp("received_at").defaultNow().notNull(),
});

export const punOfDaySignups = pgTable("pun_of_day_signups", {
  id: serial("id").primaryKey(),
  email: varchar("email",{length:254}).notNull().unique(),
  token: varchar("token",{length:40}).notNull().unique(),
  signedUpAt: timestamp("signed_up_at").defaultNow().notNull(),
  welcomeSentAt: timestamp("welcome_sent_at"),
  unsubscribedAt: timestamp("unsubscribed_at"),
  sentCount: integer("sent_count").notNull().default(0),
  lastSentOn: varchar("last_sent_on",{length:10}),
});
