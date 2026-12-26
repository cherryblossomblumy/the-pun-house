// One-time, repeatable release step for the Notify me catalog.
// Runs only in the Vercel production build: preview builds share the same database.
import { readFileSync } from "node:fs";
import pg from "pg";

const mode = process.argv[2];
if (process.env.VERCEL_ENV !== "production") {
  console.log("notify release: skipped outside production");
  process.exit(0);
}
const batch = "notify-cards-2026-12";
const here = new URL("./", import.meta.url);
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  if (mode === "schema") {
    await client.query(readFileSync(new URL("notify-release.sql", here), "utf8"));
    console.log("notify release: schema ready");
  } else if (mode === "publish") {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(19062245)");
    const done = await client.query("SELECT 1 FROM catalog_releases WHERE id=$1 AND published_at IS NOT NULL", [batch]);
    if (done.rowCount) {
      console.log("notify release: already published");
    } else {
      const records = JSON.parse(readFileSync(new URL("notify-payload/catalog.json", here), "utf8"));
      const draft = records.map((r) => ({ slug: r.slug, name: r.name, tagline: r.tagline, description: r.description, price: "7.99", sku: r.slug, frontHash: r.images.front.sha256, insideHash: r.images.inside.sha256 }));
      await client.query("INSERT INTO catalog_releases(id,draft,cap) VALUES($1,$2,6)", [batch, JSON.stringify(draft)]);
      for (const r of records) for (const role of ["front", "inside"])
        await client.query("INSERT INTO catalog_release_media VALUES($1,$2,$3,$4)", [batch, r.slug, role, readFileSync(new URL("notify-payload/images/" + r.images[role].file, here))]);
      const { rows } = await client.query("SELECT encode(sha256(convert_to(jsonb_build_object('release',id,'cap',cap,'draft',draft)::text,'UTF8')),'hex') AS hash FROM catalog_releases WHERE id=$1", [batch]);
      const result = await client.query("SELECT publish_pun_notify_catalog($1,$2) AS n", [batch, rows[0].hash]);
      console.log("notify release: published " + result.rows[0].n + " cards");
    }
    await client.query("COMMIT");
    // Apparel Notify me listings. Inserted once by slug, never overwritten.
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(19062245)");
    await client.query("INSERT INTO categories (name,slug,emoji,description) VALUES ('Sweatshirts','sweatshirts','🧥','Cozy puns to pull on.') ON CONFLICT (slug) DO NOTHING");
    await client.query("UPDATE categories SET description='Cozy puns to pull on.' WHERE slug='sweatshirts' AND description='Cozy puns, coming soon.'");
    let added = 0;
    for (const item of JSON.parse(readFileSync(new URL("apparel.json", here), "utf8"))) {
      const result = await client.query(
        `INSERT INTO products (name,slug,tagline,description,price,image,images,category_id,featured,best_seller,stock_count,published,notify_only)
         SELECT $1::varchar,$2::varchar,$3,$4,$5,$6,$7::jsonb,c.id,false,false,0,true,true FROM categories c
         WHERE c.slug=$8 AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug=$2::varchar)`,
        [item.name, item.slug, item.tagline, item.description, item.price, item.images[0], JSON.stringify(item.images), item.category]);
      added += result.rowCount;
    }
    const live = await client.query("SELECT count(*)::int AS n FROM products WHERE published AND notify_only AND slug = ANY($1)", [JSON.parse(readFileSync(new URL("apparel.json", here), "utf8")).map((i) => i.slug)]);
    if (live.rows[0].n !== 13) console.log("notify release: " + live.rows[0].n + " apparel listings still on Notify me");
    await client.query("COMMIT");
    console.log("notify release: apparel added " + added);
    // NY and Virginia tees wait on size and color options. Runs once, so a later change in admin sticks.
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(19062245)");
    const hold = await client.query("INSERT INTO catalog_releases(id,draft,cap,published_at) VALUES('tees-notify-2026-12-23','[]'::jsonb,1,now()) ON CONFLICT (id) DO NOTHING");
    if (hold.rowCount) {
      const held = await client.query("UPDATE products SET notify_only=true WHERE slug IN ('ny-state-of-mind-tee','virginia-is-for-lovers-tee') AND NOT notify_only");
      console.log("notify release: tees held " + held.rowCount);
    }
    await client.query("COMMIT");
    // Apparel gets its size and color choices and stays on Notify me until Stripe is live. Runs once, so later admin edits stick.
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(19062245)");
    const sell = await client.query("INSERT INTO catalog_releases(id,draft,cap,published_at) VALUES('apparel-options-2026-12-23','[]'::jsonb,1,now()) ON CONFLICT (id) DO NOTHING");
    if (sell.rowCount) {
      let opened = 0;
      for (const [slug, options] of Object.entries(JSON.parse(readFileSync(new URL("options.json", here), "utf8")))) {
        const row = (await client.query("SELECT image, images FROM products WHERE slug=$1", [slug])).rows[0];
        if (!row) continue;
        // Color photos that aren't in the gallery yet are added to it.
        const images = row.images?.length ? [...row.images] : [row.image];
        for (const color of options.colors) if (color.image && !images.includes(color.image)) images.push(color.image);
        opened += (await client.query("UPDATE products SET options=$2::jsonb, images=$3::jsonb WHERE slug=$1",
          [slug, JSON.stringify(options), JSON.stringify(images)])).rowCount;
      }
      console.log("notify release: apparel choices added " + opened);
    }
    await client.query("COMMIT");
    // More of her Valentine's cards, as Notify me. Inserted once; never overwritten or brought back after a delete.
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(19062245)");
    const vday = await client.query("INSERT INTO catalog_releases(id,draft,cap,published_at) VALUES('valentine-cards-2026-12-23','[]'::jsonb,1,now()) ON CONFLICT (id) DO NOTHING");
    if (vday.rowCount) {
      let added = 0;
      for (const c of JSON.parse(readFileSync(new URL("valentine-cards.json", here), "utf8"))) {
        const front = "/cards/" + c.slug + "-front.jpg", inside = "/cards/" + c.slug + "-inside.jpg";
        added += (await client.query(
          `INSERT INTO products (name,slug,tagline,description,price,image,images,category_id,featured,best_seller,stock_count,published,notify_only)
           SELECT $1::varchar,$2::varchar,$3,$4,7.99,$5,$6::jsonb,id,false,false,0,true,true FROM categories
           WHERE slug='greeting-cards' AND NOT EXISTS (SELECT 1 FROM products p WHERE p.slug=$2::varchar)`,
          [c.name, c.slug, c.tagline, c.description, front, JSON.stringify([front, inside])])).rowCount;
      }
      console.log("notify release: valentine cards added " + added);
    }
    await client.query("COMMIT");
    // Clearer tee photos: matching flat lay for NY and Virginia, and a close-up of each print. Runs once.
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(19062245)");
    const photos = await client.query("INSERT INTO catalog_releases(id,draft,cap,published_at) VALUES('tee-photos-2026-12-26','[]'::jsonb,1,now()) ON CONFLICT (id) DO NOTHING");
    if (photos.rowCount) {
      for (const [slug, p] of Object.entries(JSON.parse(readFileSync(new URL("tee-photos.json", here), "utf8")))) {
        const row = (await client.query("SELECT image, images FROM products WHERE slug=$1", [slug])).rows[0];
        if (!row) continue;
        const main = p.main ?? row.image;
        const rest = (row.images?.length ? row.images : [row.image]).filter((i) => i !== main && i !== p.detail);
        await client.query("UPDATE products SET image=$2, images=$3::jsonb WHERE slug=$1", [slug, main, JSON.stringify([main, p.detail, ...rest])]);
      }
    }
    await client.query("COMMIT");
    // Drop the sign-off line from every listing. Runs once, so later admin edits stick.
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(19062245)");
    const signoff = await client.query("INSERT INTO catalog_releases(id,draft,cap,published_at) VALUES('signoff-line-2026-12-26','[]'::jsonb,1,now()) ON CONFLICT (id) DO NOTHING");
    if (signoff.rowCount) {
      const cleared = await client.query("UPDATE products SET description = rtrim(replace(description, $1, ''), E' \\n\\r\\t') WHERE strpos(description, $1) > 0",
        ["The more we smile, the more those around us do too."]);
      console.log("notify release: sign-off line removed from " + cleared.rowCount);
    }
    await client.query("COMMIT");
    // Blank-inside cards let the open photo show it. Runs once.
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(19062245)");
    const blank = await client.query("INSERT INTO catalog_releases(id,draft,cap,published_at) VALUES('blank-note-2026-12-26','[]'::jsonb,1,now()) ON CONFLICT (id) DO NOTHING");
    if (blank.rowCount) {
      const cleared = await client.query("UPDATE products SET description = replace(description, $1, '') WHERE slug='better-than-a-hole-in-one'",
        [" The inside is blank, so that part's up to you."]);
      const par = await client.query("UPDATE products SET description = replace(description, $1, '') WHERE slug='best-by-par-birthday'",
        ["The inside is blank, so you can write your own birthday message. Bonus points if it's tee-rific.\n\n"]);
      console.log("notify release: blank note removed from " + (cleared.rowCount + par.rowCount));
    }
    await client.query("COMMIT");
  } else {
    throw new Error("unknown mode");
  }
} finally {
  await client.end();
}
