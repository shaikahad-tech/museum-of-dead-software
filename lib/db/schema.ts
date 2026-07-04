import {
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'

export type PlacardData = {
  title: string
  era: string
  origin: string
  medium: string
  placard: string
  cause_of_death: string
  tags: string[]
}

export const exhibits = pgTable('exhibits', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull().default(''),
  category: text('category', { enum: ['website', 'desktop_app', 'game'] }).notNull(),
  eraStart: integer('era_start'),
  eraEnd: integer('era_end'),
  eraConfidence: text('era_confidence', { enum: ['high', 'medium', 'low'] }),
  placard: jsonb('placard').$type<PlacardData>(),
  contentHash: text('content_hash').notNull(),
  status: text('status', { enum: ['pending', 'published', 'flagged', 'rejected'] })
    .notNull()
    .default('pending'),
  submittedByIpHash: text('submitted_by_ip_hash'),
  accessionYear: integer('accession_year'),
  accessionSeq: integer('accession_seq'),
  sourceUrl: text('source_url'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const exhibitAssets = pgTable('exhibit_assets', {
  id: uuid('id').primaryKey().defaultRandom(),
  exhibitId: uuid('exhibit_id').references(() => exhibits.id, { onDelete: 'cascade' }),
  kind: text('kind', { enum: ['screenshot', 'thumbnail', 'source_snapshot'] }).notNull(),
  storageKey: text('storage_key').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const tags = pgTable('tags', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
})

export const exhibitTags = pgTable(
  'exhibit_tags',
  {
    exhibitId: uuid('exhibit_id')
      .notNull()
      .references(() => exhibits.id, { onDelete: 'cascade' }),
    tagId: integer('tag_id')
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.exhibitId, t.tagId] })],
)

export const reports = pgTable('reports', {
  id: uuid('id').primaryKey().defaultRandom(),
  exhibitId: uuid('exhibit_id').references(() => exhibits.id, { onDelete: 'cascade' }),
  reason: text('reason').notNull(),
  details: text('details'),
  reporterIpHash: text('reporter_ip_hash'),
  status: text('status', { enum: ['open', 'resolved', 'dismissed'] })
    .notNull()
    .default('open'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const rateLimits = pgTable(
  'rate_limits',
  {
    ipHash: text('ip_hash').notNull(),
    bucket: text('bucket').notNull(),
    windowStart: timestamp('window_start', { withTimezone: true }).notNull(),
    count: integer('count').notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.ipHash, t.bucket, t.windowStart] })],
)

export type Exhibit = typeof exhibits.$inferSelect
export type ExhibitAsset = typeof exhibitAssets.$inferSelect
export type Report = typeof reports.$inferSelect
