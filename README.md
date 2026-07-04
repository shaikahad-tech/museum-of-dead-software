# The Museum of Dead Software

A digital museum that preserves and celebrates abandoned websites, discontinued desktop applications, and dead games. Visitors browse three curatorial wings, view AI-written museum placards for each artifact, and submit their own lost software for accession into the permanent collection.

## Overview

The Museum is a full-featured collection management system with:

- **Three Wings**: Websites (GeoCities shrines, old forums), Desktop Software (WinAmp, system utilities, shareware), Games (abandoned MMOs, Flash games)
- **AI Docent**: Each artifact gets a formal museum placard written by Claude Sonnet, with metadata (era, category, condition, historical context)
- **Submission Pipeline**: Visitors donate screenshots, links, or source code; the system extracts evidence, runs a cost-gated pre-check (Haiku), streams the docent's analysis in real time, and publishes to the gallery
- **Moderation**: Password-gated admin dashboard for curators to review pending exhibits and manage visitor reports
- **Content Deduplication**: Identical artifacts are detected and merged using normalized content hashing
- **Rate Limiting**: Per-IP submission throttling; spam honeypot field

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org) (App Router)
- **Database**: [Neon](https://neon.tech) PostgreSQL + [Drizzle ORM](https://orm.drizzle.team)
- **Storage**: [Vercel Blob](https://vercel.com/docs/vercel-blob) (screenshots, HTML zips)
- **AI**: [Vercel AI SDK](https://sdk.vercel.ai) with Vercel AI Gateway (Claude Sonnet docent, Haiku pre-check)
- **Design**: [Tailwind CSS](https://tailwindcss.com) + custom theme (museum palette: charcoal, brass, cream)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com)

## Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm, npm, or yarn
- Vercel account with Neon and Blob integrations enabled

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/shaikahad-tech/museum-of-dead-software.git
   cd museum-of-dead-software
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Set up integrations in Vercel project settings:
   - **Neon**: PostgreSQL database (auto-provisions `DATABASE_URL`)
   - **Blob**: Private object storage (auto-provisions `BLOB_READ_WRITE_TOKEN`)
   - **AI Gateway**: Included by default; no key setup needed in dev

4. Add environment variables (`.env.local`):
   ```
   DATABASE_URL=postgresql://user:password@host/museum
   BLOB_READ_WRITE_TOKEN=your_blob_token_here
   ADMIN_PASSWORD=choose_a_strong_password
   ```

5. Seed the database with founding exhibits:
   ```bash
   node scripts/seed.mjs
   ```

6. Start the dev server:
   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
app/
  page.tsx                    # Home: hero hall image, three wings, featured exhibits
  gallery/page.tsx            # Filterable collection grid (category, tags, era)
  exhibit/[id]/page.tsx       # Artifact detail page with museum placard
  submit/page.tsx             # Donation form with live-streaming analysis
  admin/
    page.tsx                  # Moderation queue (password-gated)
    login/page.tsx            # Admin login form
  api/
    submit/route.ts           # Submission pipeline (upload, dedupe, SSE stream)
    report/route.ts           # Visitor flag/report endpoint
    artifact/route.ts         # Serve screenshots from private Blob
    admin/                    # Moderation actions (approve/reject/resolve)

lib/
  db/
    index.ts                  # Drizzle client + shared Pool
    schema.ts                 # Database schema (exhibits, assets, tags, reports)
  placard-parser.ts           # Incremental parser for AI streamed output
  docent.ts                   # Claude Sonnet prompt & model config
  hashing.ts                  # Content deduplication hash
  accession.ts                # Accession number generator (MDS.YYYY.NNNN)
  rate-limit.ts               # Per-IP throttling via Postgres fixed-window
  html-extract.ts             # Static signal extraction from HTML/Wayback
  validate-upload.ts          # File type/size/magic-byte validation
  blob.ts                     # Vercel Blob helpers & artifact URL routing
  data.ts                     # Gallery queries, exhibit lookup
  format.ts                   # Display formatters (eras, accession numbers)
  admin-auth.ts               # Password authentication for /admin

app/actions/
  admin.ts                    # Server actions for moderation (publish/reject/flag)

components/
  site-header.tsx             # Navigation bar with logo & links
  site-footer.tsx             # Footer with museum info & links
  exhibit-card.tsx            # Gallery grid card (thumbnail, title, era)
  museum-placard.tsx          # Artifact placard display (glass-case styled)
  submission-form.tsx         # Multi-step form (category picker → file upload → streaming)
  report-button.tsx           # Flag artifact modal with reason/details
  admin-exhibit-row.tsx       # Moderation queue row (approve/reject actions)
  admin-report-row.tsx        # Reports queue row (resolve/dismiss actions)
  admin-login-form.tsx        # Admin password login

public/images/
  hall.png                    # Hero gallery hall (museum interior)
  wing-websites.png           # Websites wing hero image
  wing-desktop.png            # Desktop software wing hero image
  wing-games.png              # Games wing hero image
  seeds/                      # Founding exhibit screenshots (seeded exhibits)

scripts/
  seed.mjs                    # Populate database with ~6 curated founding exhibits

styles/
  globals.css                 # Museum design system (colors, fonts, animations)
```

## Key Features

### Submission Pipeline (`POST /api/submit`)

1. **Validation**: Check file types (images, .html, .zip), sizes (max 50 MB), magic bytes
2. **Honeypot & Rate Limiting**: Reject spam; throttle per IP (5 submissions/hour)
3. **Blob Upload**: Store screenshots/sources, generate thumbnails
4. **Content Deduplication**: Compute normalized hash; return existing exhibit if found
5. **Analysis (SSE Stream)**:
   - Pre-check (Haiku): Is this plausibly old software? Fast cost gate.
   - Docent (Sonnet): Stream formatted placard with tags, era estimates, historical context
   - Parse & Persist: Extract tags, assign accession number, publish to gallery

### Museum Placard Design

Each exhibit displays a formal museum label (natural history museum style):

```
┌──────────────────────────────────────┐
│  [ARTIFACT SCREENSHOT]               │
├──────────────────────────────────────┤
│  Title                               │
│  MDS.2026.0042                       │
│                                      │
│  Category: Website / App / Game      │
│  Era: 1997–2003 (medium confidence)  │
│  Condition: Preserved in dark store  │
│                                      │
│  Historical Context:                 │
│  [Docent's curatorial description]   │
│                                      │
│  Tags: [tag1] [tag2] [tag3]          │
└──────────────────────────────────────┘
```

Styled with brass accents, serif fonts (Fraunces), monospace accession numbers, and a subtle brass-rule animation when exhibit publishes.

### Admin Moderation (`/admin`)

Password-protected registrar dashboard:
- **Moderation Queue**: Review pending exhibits (thumbnails, placard preview, docent's tags)
  - Approve → publish to gallery, assign accession number
  - Reject → remove from system, optional admin notes
- **Reports Management**: View visitor flags, mark resolved/dismissed
- **Statistics**: Total exhibits by status, pending count, most-flagged exhibits

## Database Schema

### Core Tables

| Table | Columns | Purpose |
|-------|---------|---------|
| `exhibits` | id, title, category, era_start/end/confidence, placard (JSONB), content_hash, status, accession_year, accession_seq, created_at | Museum artifacts |
| `exhibit_assets` | id, exhibit_id, kind (screenshot/thumbnail), storage_key | Blob references |
| `exhibit_tags` | exhibit_id, tag_id | M:N link exhibits ↔ tags |
| `tags` | id, name | Controlled vocabulary |
| `reports` | id, exhibit_id, reason, reporter_ip_hash, status, created_at | Visitor flags |
| `rate_limits` | ip_hash, bucket, window_start, count | Throttling state |

### Key Indexes

- Partial unique on `exhibits(content_hash)` WHERE `status='published'` (dedupe)
- Composite on `exhibits(status, created_at DESC)` (gallery queries)
- Partial on `exhibits(category)` WHERE `status='published'` (wing filtering)
- Partial on `exhibits(accession_year, accession_seq)` (accession uniqueness)

## Deployment

### To Vercel

1. Push to GitHub; connect repo to Vercel
2. Vercel auto-detects Next.js and configures build
3. In project settings, add integrations:
   - Neon (auto-provisions `DATABASE_URL`)
   - Blob (auto-provisions `BLOB_READ_WRITE_TOKEN`)
4. Set `ADMIN_PASSWORD` in Environment Variables
5. Deploy; databases and storage are auto-provisioned

### Environment Variables (Production)

```
DATABASE_URL           # Neon connection (auto-provisioned by integration)
BLOB_READ_WRITE_TOKEN  # Blob token (auto-provisioned by integration)
ADMIN_PASSWORD         # Admin dashboard password (set manually, ≥12 chars recommended)
```

## Local Development

### Testing Features

- **Submit an artifact**: `/submit` → pick category → upload files → watch placard stream in real time
- **Admin moderation**: `/admin/login` → enter password → review & approve/reject pending exhibits
- **Gallery filters**: `/gallery?category=game&tag=mmorpg&era_start=2000&era_end=2010`
- **Rate limiting**: Submit 5+ exhibits quickly from same IP; 6th gets throttled

### Debugging

Console logs for v0 debugging use the `[v0]` prefix:

```typescript
console.log('[v0] Exhibit published:', { id, accession, hash })
```

## Performance & Caching

- **Lazy-loaded thumbnails**: Gallery images load on-demand via Intersection Observer
- **Blob CDN caching**: Screenshots served with `Cache-Control: public, max-age=31536000` (1 year)
- **SSE streaming**: Placard sections appear incrementally as docent analyzes; no waiting for full response
- **Content hash deduplication**: Prevents redundant processing and storage

## Future Enhancements

- **Turnstile CAPTCHA**: Replace honeypot with Cloudflare Turnstile for stronger bot defense
- **ClamAV scanning**: Virus scanning for uploaded source code zips
- **Headless browser**: Render live URL submissions as screenshots (external service)
- **Bulk export/import**: Curators export exhibits as JSON, import archived collections
- **Full-text search**: Elasticsearch or Postgres full-text for artifact discovery
- **User accounts**: Registered donors track submissions, curate personal collections
- **Analytics**: Visitor heatmaps, artifact view counts, trending exhibits

## Contributing

Contributions welcome! Please:

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/museum-feature`)
3. Commit with clear messages (`git commit -am 'Add feature: X'`)
4. Push to the branch (`git push origin feature/museum-feature`)
5. Open a Pull Request with description of changes

## License

MIT — see `LICENSE` for details.

## Built with v0

This repository is linked to a [v0](https://v0.app) project. You can continue developing by visiting the project link to start new chats, and v0 will push commits directly to this repo.

[Continue working on v0 →](https://v0.app/chat/projects/prj_xys7eFE3aH6tiWhihR9PgofAAYOF)

---

**The museum is now open. Please bring your forgotten software.**
