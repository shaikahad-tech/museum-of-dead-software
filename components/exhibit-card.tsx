import { playableCase } from '@/lib/play/cases'
import Link from 'next/link'
import type { ExhibitWithThumb } from '@/lib/data'
import { formatAccession, formatEra, wingLabel } from '@/lib/format'

export function ExhibitCard({ exhibit }: { exhibit: ExhibitWithThumb }) {
  return (
    <Link
      href={`/exhibit/${exhibit.id}`}
      className="group flex flex-col gap-0 border border-border bg-card transition-colors hover:border-primary/60"
    >
      <div className="relative overflow-hidden border-b border-border bg-background p-4">
        {exhibit.placard && playableCase(exhibit.contentHash) && (
          <span className="absolute bottom-6 left-6 bg-black/90 px-3 py-2 text-xs tracking-widest text-primary uppercase">
            ▶ Playable reconstruction
          </span>
        )}
        <div className="border-6 border-primary/50 shadow-[0_0_40px_-8px_var(--brass)] transition-shadow group-hover:shadow-[0_0_56px_-4px_var(--brass)]">
          {exhibit.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={exhibit.thumbnail || '/placeholder.svg'}
              alt={`Screenshot of ${exhibit.title}`}
              className="aspect-[4/3] w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[4/3] w-full items-center justify-center bg-secondary">
              <span className="font-serif text-sm text-muted-foreground italic">
                Artifact not photographed
              </span>
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="text-[10px] tracking-widest text-primary uppercase">
          {formatAccession(exhibit.accessionYear, exhibit.accessionSeq)}
        </p>
        <h3 className="font-serif text-xl leading-snug text-foreground text-balance">
          {exhibit.title || 'Untitled Artifact'}
        </h3>
        <p className="text-xs text-muted-foreground">
          {formatEra(exhibit.eraStart, exhibit.eraEnd, exhibit.eraConfidence)}
          {' \u00b7 '}
          {wingLabel(exhibit.category)}
        </p>
        {exhibit.placard?.cause_of_death && (
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground italic">
            Cause of death: {exhibit.placard.cause_of_death}
          </p>
        )}
      </div>
    </Link>
  )
}
