import { Game } from '@/components/play/game'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MuseumPlacard } from '@/components/museum-placard'
import { ReportButton } from '@/components/report-button'
import { artifactUrl } from '@/lib/blob'
import { getExhibit } from '@/lib/data'
import { playableCase } from '@/lib/play/cases'
import { formatAccession, formatEra, wingLabel } from '@/lib/format'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const data = await getExhibit(id).catch(() => null)
  if (!data || data.exhibit.status !== 'published') {
    return { title: 'Exhibit — Museum of Dead Software' }
  }
  return {
    title: `${data.exhibit.title} — Museum of Dead Software`,
    description: data.exhibit.placard?.cause_of_death
      ? `Cause of death: ${data.exhibit.placard.cause_of_death}`
      : 'An artifact in the permanent collection of the Museum of Dead Software.',
  }
}

export default async function ExhibitPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const data = await getExhibit(id).catch(() => null)
  if (!data || data.exhibit.status !== 'published' || !data.exhibit.placard)
    notFound()

  const { exhibit, assets, tags } = data
  const item = playableCase(exhibit.contentHash)
  const screenshots = assets.filter((a) => a.kind === 'screenshot')
  const accession = formatAccession(exhibit.accessionYear, exhibit.accessionSeq)
  const era = formatEra(exhibit.eraStart, exhibit.eraEnd, exhibit.eraConfidence)

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6">
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
        <Link href="/gallery" className="hover:text-foreground">
          The Collection
        </Link>
        {' / '}
        <Link
          href={`/gallery?wing=${exhibit.category}`}
          className="hover:text-foreground"
        >
          {wingLabel(exhibit.category)}
        </Link>
        {' / '}
        <span className="text-foreground/80">{accession}</span>
      </nav>

      {item && (
        <Game
          key={id}
          embedded
          gameKey={item.key}
          gameTitle={item.game}
          exhibitTitle={exhibit.title}
          exhibitId={id}
        />
      )}
      {item && (
        <div id="archive" className="flex items-center justify-between pt-8">
          <h2 className="font-serif text-3xl">Original artifact</h2>
          <a href="#game" className="seat">
            Return to game ↑
          </a>
        </div>
      )}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-5">
        {/* The artifact, hung and lit */}
        <div className="flex flex-col gap-6 lg:col-span-3">
          {screenshots.length > 0 ? (
            screenshots.map((shot, i) => (
              <figure
                style={{ viewTransitionName: i === 0 ? 'artifact' : undefined }}
                key={shot.id}
                className="flex flex-col gap-2"
              >
                <div className="border-8 border-primary/50 bg-background shadow-[0_0_80px_-16px_var(--brass)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={artifactUrl(shot.storageKey) || '/placeholder.svg'}
                    alt={`Screenshot ${i + 1} of ${exhibit.title}`}
                    className="w-full"
                  />
                </div>
                <figcaption className="text-center text-xs text-muted-foreground italic">
                  Fig. {i + 1} — {exhibit.title}, as preserved at time of
                  accession.
                </figcaption>
              </figure>
            ))
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center border-8 border-primary/40 bg-secondary">
              <p className="font-serif text-lg text-muted-foreground italic">
                No photograph of this artifact survives.
              </p>
            </div>
          )}
        </div>

        {/* The placard beside it */}
        <div className="flex flex-col gap-4 lg:col-span-2">
          <MuseumPlacard
            placard={exhibit.placard!}
            accession={accession}
            era={era}
            tags={tags}
          />

          <div className="flex flex-col gap-2 border border-border bg-card p-4 text-xs text-muted-foreground">
            {exhibit.sourceUrl && (
              <p className="break-all">
                <span className="tracking-widest text-muted-foreground/70 uppercase">
                  Provenance:{' '}
                </span>
                {exhibit.sourceUrl}
              </p>
            )}
            <p>
              <span className="tracking-widest text-muted-foreground/70 uppercase">
                Accessioned:{' '}
              </span>
              {exhibit.createdAt.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
            <div className="mt-1 border-t border-border pt-3">
              <ReportButton exhibitId={exhibit.id} />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
