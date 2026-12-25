import { db } from "@/db";
import { sql } from "drizzle-orm";

// Admin sign-in lockout: 5 tries per address, 100 across all addresses, per 15 minutes.
// Stored in the database because server instances don't share memory.
export async function takeLoginAttempt(ip: string) {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(19062246)`);
    await tx.execute(sql`delete from login_attempts where attempted_at < now() - interval '15 minutes'`);
    const { rows } = await tx.execute(sql`select count(*)::int as total, count(*) filter (where ip = ${ip})::int as mine from login_attempts`);
    const { total, mine } = rows[0] as { total: number; mine: number };
    if (mine >= 5 || total >= 100) return false;
    await tx.execute(sql`insert into login_attempts (ip) values (${ip})`);
    return true;
  });
}

export async function clearLoginAttempts(ip: string) {
  await db.execute(sql`delete from login_attempts where ip = ${ip}`);
}
