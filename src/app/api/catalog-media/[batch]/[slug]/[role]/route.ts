import { db } from "@/db";
import { catalogReleaseMedia, catalogReleases, products } from "@/db/schema";
import { and, eq, isNotNull } from "drizzle-orm";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
export async function GET(_request: Request, { params }: { params: Promise<{ batch:string; slug:string; role:string }> }) {
  const {batch,slug,role} = await params;
  if (!/^[a-z0-9][a-z0-9-]{1,63}$/.test(batch) || !/^[a-z0-9-]{1,150}$/.test(slug) || !/^(front|inside)$/.test(role)) return new Response(null,{status:404,headers});
  const [match] = await db.select({ bytes: catalogReleaseMedia.image }).from(catalogReleaseMedia)
    .innerJoin(catalogReleases, eq(catalogReleaseMedia.releaseId,catalogReleases.id))
    .innerJoin(products, and(eq(products.releaseId,catalogReleases.id),eq(products.slug,catalogReleaseMedia.slug)))
    .where(and(eq(catalogReleaseMedia.releaseId,batch),eq(catalogReleaseMedia.slug,slug),eq(catalogReleaseMedia.role,role),eq(products.published,true),isNotNull(catalogReleases.publishedAt))).limit(1);
  return match ? new Response(new Uint8Array(match.bytes),{headers:{...headers,"Content-Type":"image/jpeg"}}) : new Response(null,{status:404,headers});
}
