import { sql } from 'drizzle-orm'
import { db } from '@/lib/db'

/**
 * Postgres-backed fixed-window rate limiter.
 * Returns true if the request is allowed, false if the limit is exceeded.
 */
export async function checkRateLimit(
  ipHash: string,
  bucket: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const windowStart = new Date(
    Math.floor(Date.now() / (windowSeconds * 1000)) * windowSeconds * 1000,
  )
  const result = await db.execute(sql`
    INSERT INTO rate_limits (ip_hash, bucket, window_start, count)
    VALUES (${ipHash}, ${bucket}, ${windowStart.toISOString()}, 1)
    ON CONFLICT (ip_hash, bucket, window_start)
    DO UPDATE SET count = rate_limits.count + 1
    RETURNING count
  `)
  const rows = result.rows as { count: number }[]
  return Number(rows[0]?.count ?? 1) <= limit
}
