import { and, count, desc, eq, inArray, isNotNull, sql } from 'drizzle-orm'
import { artifactUrl } from '@/lib/blob'
import { db } from '@/lib/db'
import { exhibitAssets, exhibitTags, exhibits, tags } from '@/lib/db/schema'
import type { Exhibit } from '@/lib/db/schema'

export type ExhibitWithThumb = Exhibit & { thumbnail: string | null }

async function attachThumbnails(rows: Exhibit[]): Promise<ExhibitWithThumb[]> {
  if (rows.length === 0) return []
  const ids = rows.map((r) => r.id)
  const assets = await db
    .select()
    .from(exhibitAssets)
    .where(
      and(
        inArray(exhibitAssets.exhibitId, ids),
        inArray(exhibitAssets.kind, ['thumbnail', 'screenshot']),
      ),
    )
  return rows.map((row) => {
    const thumb =
      assets.find((a) => a.exhibitId === row.id && a.kind === 'thumbnail') ??
      assets.find((a) => a.exhibitId === row.id && a.kind === 'screenshot')
    return { ...row, thumbnail: thumb ? artifactUrl(thumb.storageKey) : null }
  })
}

export async function getRecentExhibits(
  limit = 6,
): Promise<ExhibitWithThumb[]> {
  const rows = await db
    .select()
    .from(exhibits)
    .where(eq(exhibits.status, 'published'))
    .orderBy(desc(exhibits.createdAt))
    .limit(limit)
  return attachThumbnails(rows)
}

export async function getRandomExhibit() {
  const rows = await db
    .select({ id: exhibits.id, title: exhibits.title })
    .from(exhibits)
    .where(and(eq(exhibits.status, 'published'), isNotNull(exhibits.placard)))
    .orderBy(sql`random()`)
    .limit(1)
  return rows[0] ?? null
}

export async function getWingCounts(): Promise<Record<string, number>> {
  const rows = await db
    .select({ category: exhibits.category, total: count() })
    .from(exhibits)
    .where(eq(exhibits.status, 'published'))
    .groupBy(exhibits.category)
  return Object.fromEntries(rows.map((r) => [r.category, Number(r.total)]))
}

export async function getGalleryExhibits(options: {
  year?: number
  wing?: string
  tag?: string
  query?: string
  page?: number
  pageSize?: number
}): Promise<{ items: ExhibitWithThumb[]; total: number }> {
  const { wing, tag, query, page = 1, pageSize = 12 } = options
  const conditions = [eq(exhibits.status, 'published' as const)]
  if (options.year)
    conditions.push(
      sql`(${exhibits.eraStart} IS NULL OR ${exhibits.eraStart} <= ${options.year}) AND (${exhibits.eraEnd} IS NULL OR ${exhibits.eraEnd} >= ${options.year})`,
    )
  if (query) {
    const pattern = `%${query}%`
    conditions.push(
      sql`(${exhibits.title} ILIKE ${pattern} OR coalesce(${exhibits.placard}::text, '') ILIKE ${pattern} OR coalesce(${exhibits.sourceUrl}, '') ILIKE ${pattern})`,
    )
  }
  if (wing && ['website', 'desktop_app', 'game'].includes(wing)) {
    conditions.push(
      eq(exhibits.category, wing as 'website' | 'desktop_app' | 'game'),
    )
  }
  if (tag) {
    conditions.push(
      sql`${exhibits.id} IN (
        SELECT ${exhibitTags.exhibitId} FROM ${exhibitTags}
        JOIN ${tags} ON ${tags.id} = ${exhibitTags.tagId}
        WHERE ${tags.name} = ${tag}
      )`,
    )
  }
  const where = and(...conditions)
  const [rows, totalRows] = await Promise.all([
    db
      .select()
      .from(exhibits)
      .where(where)
      .orderBy(desc(exhibits.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ total: count() }).from(exhibits).where(where),
  ])
  const items = await attachThumbnails(rows)
  return { items, total: Number(totalRows[0]?.total ?? 0) }
}

export async function getExhibit(id: string) {
  const rows = await db
    .select()
    .from(exhibits)
    .where(eq(exhibits.id, id))
    .limit(1)
  const exhibit = rows[0]
  if (!exhibit) return null
  const [assets, tagRows] = await Promise.all([
    db.select().from(exhibitAssets).where(eq(exhibitAssets.exhibitId, id)),
    db
      .select({ name: tags.name })
      .from(exhibitTags)
      .innerJoin(tags, eq(tags.id, exhibitTags.tagId))
      .where(eq(exhibitTags.exhibitId, id)),
  ])
  return { exhibit, assets, tags: tagRows.map((t) => t.name) }
}

export async function getAllTags(): Promise<{ name: string; total: number }[]> {
  const rows = await db
    .select({ name: tags.name, total: count(exhibitTags.exhibitId) })
    .from(tags)
    .innerJoin(exhibitTags, eq(exhibitTags.tagId, tags.id))
    .innerJoin(
      exhibits,
      and(
        eq(exhibits.id, exhibitTags.exhibitId),
        eq(exhibits.status, 'published'),
      ),
    )
    .groupBy(tags.name)
    .orderBy(desc(count(exhibitTags.exhibitId)))
    .limit(30)
  return rows.map((r) => ({ name: r.name, total: Number(r.total) }))
}
