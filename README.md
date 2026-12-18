# The Museum of Dead Software

Explore discontinued games, desktop apps and websites through screenshots, short exhibit labels, searchable records and playable fictional reconstructions. Visitors can submit an artifact, and the app checks for duplicates before a curator reviews the submission.

[Browse the collection](https://museum-of-dead-software.vercel.app/gallery) · [Visit PixelPets Plaza](https://museum-of-dead-software.vercel.app/exhibit/0e3cf153-b778-4123-a770-480efa39eea2)

![From the museum entrance through the collection to the PixelPets Plaza exhibit](gallery.gif)

## From submission to exhibit

| Stage | How it works |
| --- | --- |
| Intake | [Upload validation](lib/validate-upload.ts), [rate limits](lib/rate-limit.ts) and [content hashes](lib/hashing.ts) help filter invalid and duplicate submissions. |
| Interpretation | A [two-model workflow](lib/docent.ts) uses Haiku to screen evidence and Sonnet to write a placard. The prompt asks the model to flag uncertain dates and origins. |
| Curation | The [admin area](app/admin) supports review and moderation. The [gallery](app/gallery) filters published exhibits by wing, tag, year and text search. |

## Run the gallery locally

Use Node.js 22, pnpm and an empty development PostgreSQL database. Set `DATABASE_URL` in your shell to that database before running these commands. Review the [Drizzle schema](lib/db/schema.ts) before applying it.

```bash
pnpm install --frozen-lockfile
pnpm dlx drizzle-kit push --dialect=postgresql --schema=./lib/db/schema.ts --url="$DATABASE_URL"
node scripts/seed.mjs
pnpm dev
```

Open the [local collection](http://localhost:3000/gallery). The seed script adds seven example exhibits. Live submissions also need Vercel Blob and AI Gateway access. Configure `IP_HASH_SALT` for rate limiting and `ADMIN_PASSWORD` for curator access.
