import { Year } from '@/components/play/year'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ExhibitCard } from '@/components/exhibit-card'
import { getAllTags, getGalleryExhibits } from '@/lib/data'
import { WINGS } from '@/lib/format'

export const metadata: Metadata = {
  title: 'The Collection — Museum of Dead Software',
  description:
    'Browse the permanent collection: abandoned websites, discontinued desktop software, and games whose servers have gone dark.',
}

const PAGE_SIZE = 12

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{
    year?: string
    wing?: string
    tag?: string
    page?: string
  }>
}) {
  const params = await searchParams
  const year = /^[1-9][0-9]{0,3}$/.test(params.year || '') ? params.year || '' : ''
  const wing = params.wing
  const tag = params.tag
  const page = Math.max(1, Number.parseInt(params.page ?? '1', 10) || 1)

  const [{ items, total }, allTags] = await Promise.all([
    getGalleryExhibits({
      year: Number(year),
      wing,
      tag,
      page,
      pageSize: PAGE_SIZE,
    }),
    getAllTags(),
  ])
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const buildHref = (overrides: {
    wing?: string | null
    tag?: string | null
    page?: number
  }) => {
    const q = new URLSearchParams()
    const w = overrides.wing === undefined ? wing : overrides.wing
    const t = overrides.tag === undefined ? tag : overrides.tag
    const p = overrides.page ?? 1
    if (year) q.set('year', year)
    if (w) q.set('wing', w)
    if (t) q.set('tag', t)
    if (p > 1) q.set('page', String(p))
    const s = q.toString()
    return s ? `/gallery?${s}` : '/gallery'
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 md:py-16">
      <header className="flex flex-col gap-3">
        <p className="text-xs tracking-[0.25em] text-primary uppercase">
          Permanent Collection
        </p>
        <h1 className="font-serif text-4xl text-foreground md:text-5xl text-balance">
          The Collection
        </h1>
        <p className="max-w-2xl leading-relaxed text-muted-foreground">
          {total === 1
            ? 'One artifact is currently on display.'
            : `${total} artifacts are currently on display.`}{' '}
          Artifacts are grouped by wing and catalogued by the museum&apos;s
          resident docent.
        </p>
      </header>

      <Year key={year} year={year} />
      <nav aria-label="Museum wings" className="mt-8 flex flex-wrap gap-2">
        <Link
          href={buildHref({ wing: null, page: 1 })}
          className={`border px-4 py-2 text-sm transition-colors ${
            !wing
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border text-muted-foreground hover:border-primary/60 hover:text-foreground'
          }`}
        >
          All Wings
        </Link>
        {Object.entries(WINGS).map(([slug, w]) => (
          <Link
            key={slug}
            href={buildHref({ wing: slug, page: 1 })}
            className={`border px-4 py-2 text-sm transition-colors ${
              wing === slug
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border text-muted-foreground hover:border-primary/60 hover:text-foreground'
            }`}
          >
            {w.label}
          </Link>
        ))}
      </nav>

      {allTags.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs tracking-widest text-muted-foreground uppercase">
            Tags:
          </span>
          {tag && (
            <Link
              href={buildHref({ tag: null, page: 1 })}
              className="border border-primary bg-primary/10 px-2.5 py-1 text-xs text-primary hover:bg-primary/20"
            >
              {tag} ✕
            </Link>
          )}
          {allTags
            .filter((t) => t.name !== tag)
            .slice(0, 14)
            .map((t) => (
              <Link
                key={t.name}
                href={buildHref({ tag: t.name, page: 1 })}
                className="border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
              >
                {t.name}{' '}
                <span className="text-muted-foreground/60">({t.total})</span>
              </Link>
            ))}
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-16 border border-border bg-card p-12 text-center">
          <p className="font-serif text-2xl text-foreground italic">
            This wing is empty.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            No artifacts match the current filters. The museum welcomes{' '}
            <Link
              href="/submit"
              className="text-primary underline underline-offset-4"
            >
              new donations
            </Link>
            .
          </p>
        </div>
      ) : (
        <div
          key={year}
          className="results mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[false, true].map((unknown) => {
            const group = items.filter(
              (e) => (e.eraStart === null && e.eraEnd === null) === unknown,
            )
            return group.length ? (
              <section className="contents" key={String(unknown)}>
                {unknown && <h2 className="col-span-full">Undated</h2>}
                {group.map((e) => (
                  <div
                    key={e.id}
                    className={
                      e.eraConfidence !== 'high'
                        ? 'border border-dashed p-1'
                        : ''
                    }
                  >
                    <ExhibitCard exhibit={e} />
                  </div>
                ))}
              </section>
            ) : null
          })}
        </div>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-12 flex items-center justify-center gap-4"
        >
          {page > 1 ? (
            <Link
              href={buildHref({ page: page - 1 })}
              className="border border-border px-4 py-2 text-sm text-muted-foreground hover:border-primary/60 hover:text-foreground"
            >
              Previous
            </Link>
          ) : (
            <span className="border border-border/40 px-4 py-2 text-sm text-muted-foreground/40">
              Previous
            </span>
          )}
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          {page < totalPages ? (
            <Link
              href={buildHref({ page: page + 1 })}
              className="border border-border px-4 py-2 text-sm text-muted-foreground hover:border-primary/60 hover:text-foreground"
            >
              Next
            </Link>
          ) : (
            <span className="border border-border/40 px-4 py-2 text-sm text-muted-foreground/40">
              Next
            </span>
          )}
        </nav>
      )}
    </main>
  )
}
