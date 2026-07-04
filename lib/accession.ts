import { sql } from 'drizzle-orm'
import { db } from '@/lib/db'

/**
 * Atomically assigns the next accession number (year + sequence) to an
 * exhibit when it is published. Uses a single UPDATE with a subquery so
 * concurrent publishes cannot collide (the unique index is the backstop).
 */
export async function assignAccessionNumber(exhibitId: string): Promise<void> {
  const year = new Date().getFullYear()
  await db.execute(sql`
    UPDATE exhibits
    SET accession_year = ${year},
        accession_seq = (
          SELECT COALESCE(MAX(accession_seq), 0) + 1
          FROM exhibits
          WHERE accession_year = ${year}
        )
    WHERE id = ${exhibitId} AND accession_seq IS NULL
  `)
}
