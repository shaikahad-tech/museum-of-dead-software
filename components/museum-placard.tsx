import Link from 'next/link'
import type { PlacardData } from '@/lib/db/schema'

export function MuseumPlacard({
  placard,
  accession,
  era,
  tags,
  linkTags = true,
}: {
  placard: PlacardData
  accession: string
  era: string
  tags: string[]
  linkTags?: boolean
}) {
  return (
    <article
      aria-label={`Museum placard for ${placard.title}`}
      className="placard-texture border border-primary/40 bg-card p-6 shadow-[0_0_60px_-20px_var(--brass)] md:p-8"
    >
      <div className="border border-primary/25 p-5 md:p-7">
        <p className="text-[10px] tracking-[0.3em] text-primary uppercase">{accession}</p>
        <h1 className="mt-3 font-serif text-3xl leading-tight text-foreground md:text-4xl text-balance">
          {placard.title}
        </h1>
        <p className="mt-1 font-serif text-lg text-muted-foreground italic">{era}</p>

        <dl className="mt-5 flex flex-col gap-1.5 border-y border-border py-4 text-sm">
          {placard.origin && (
            <div className="flex gap-2">
              <dt className="w-20 shrink-0 text-xs tracking-widest text-muted-foreground uppercase">
                Origin
              </dt>
              <dd className="text-foreground/90">{placard.origin}</dd>
            </div>
          )}
          {placard.medium && (
            <div className="flex gap-2">
              <dt className="w-20 shrink-0 text-xs tracking-widest text-muted-foreground uppercase">
                Medium
              </dt>
              <dd className="text-foreground/90">{placard.medium}</dd>
            </div>
          )}
        </dl>

        <div className="mt-5 flex flex-col gap-4">
          {placard.placard
            .split(/\n\s*\n/)
            .filter((p) => p.trim())
            .map((paragraph, i) => (
              <p
                key={`para-${i}-${paragraph.slice(0, 12)}`}
                className="font-serif leading-relaxed text-foreground/90 text-pretty"
              >
                {paragraph.trim()}
              </p>
            ))}
        </div>

        {placard.cause_of_death && (
          <p className="mt-6 border-t border-border pt-4 text-sm text-muted-foreground">
            <span className="text-xs tracking-widest text-primary uppercase">Cause of death</span>
            <br />
            <span className="font-serif italic">{placard.cause_of_death}</span>
          </p>
        )}

        {tags.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Exhibit tags">
            {tags.map((tag) =>
              linkTags ? (
                <li key={tag}>
                  <Link
                    href={`/gallery?tag=${encodeURIComponent(tag)}`}
                    className="border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
                  >
                    {tag}
                  </Link>
                </li>
              ) : (
                <li
                  key={tag}
                  className="border border-border px-2.5 py-1 text-xs text-muted-foreground"
                >
                  {tag}
                </li>
              ),
            )}
          </ul>
        )}
      </div>
    </article>
  )
}
