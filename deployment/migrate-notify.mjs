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
  } else {
    throw new Error("unknown mode");
  }
} finally {
  await client.end();
}
