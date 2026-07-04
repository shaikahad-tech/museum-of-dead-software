# The Museum of Dead Software

A digital museum that preserves and celebrates abandoned websites, discontinued desktop applications, and dead games. Visitors browse three curatorial wings, view AI-written museum placards for each artifact, and submit their own lost software for accession into the permanent collection.

#Overview

The Museum is a full-featured collection management system with:

Three Wings**: Websites (GeoCities shrines, old forums), Desktop Software (WinAmp, system utilities, shareware), Games (abandoned MMOs, Flash games)
- AI Docent**: Each artifact gets a formal museum placard written by Claude Sonnet, with metadata (era, category, condition, historical context)
- Submission Pipeline**: Visitors donate screenshots, links, or source code; the system extracts evidence, runs a cost-gated pre-check (Haiku), streams the docent's analysis in real time, and publishes to the gallery
- Moderation**: Password-gated admin dashboard for curators to review pending exhibits and manage visitor reports
- Content Deduplication**: Identical artifacts are detected and merged using normalized content hashing
- Rate Limiting**: Per-IP submission throttling; spam honeypot field

## Tech Stack

- Framework**: [Next.js 16](https://nextjs.org) (App Router)
- Database**: [Neon](https://neon.tech) PostgreSQL + [Drizzle ORM](https://orm.drizzle.team)
- Storage**: [Vercel Blob](https://vercel.com/docs/vercel-blob) (screenshots, HTML zips)
- Design**: [Tailwind CSS](https://tailwindcss.com) + custom theme (museum palette: charcoal, brass, cream)
- UI Components**: [shadcn/ui](https://ui.shadcn.com)

- Please visit https://museum-of-dead-software.vercel.app/    --->to ascess site 
