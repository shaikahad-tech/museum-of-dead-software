import { Seat } from '@/components/play/drawer'
import { stations } from '@/lib/play/cases'
import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { ExhibitCard } from '@/components/exhibit-card'
import { getRecentExhibits, getWingCounts } from '@/lib/data'

export const dynamic = 'force-dynamic'

const wings = [
  {
    slug: 'website',
    title: 'Hall of Websites',
    image: '/images/wing-websites.png',
    blurb:
      'Personal homepages, forums, and portals that once received visitors. Their guestbooks remain unsigned.',
  },
  {
    slug: 'desktop_app',
    title: 'Wing of Desktop Software',
    image: '/images/wing-desktop.png',
    blurb:
      'Applications that installed, updated, and one day failed to launch. Serial numbers no longer accepted.',
  },
  {
    slug: 'game',
    title: 'Gallery of Games',
    image: '/images/wing-games.png',
    blurb:
      'Worlds whose servers went dark mid-quest. The final boss remains undefeated, permanently.',
  },
]

export default async function Home() {
  const games = await stations().catch(() => [])
  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0">
          <Image
            src="/images/hall.png"
            alt=""
            fill
            priority
            className="object-cover opacity-40"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/30 to-background" />
        </div>
        <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-4 py-14 text-center md:px-6 md:py-20">
          <p className="text-xs tracking-[0.35em] text-primary uppercase">
            One computer is still on.
          </p>
          <h1 className="max-w-3xl font-serif text-5xl leading-tight font-medium text-foreground text-balance md:text-7xl">
            The Museum of Dead Software
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground text-pretty md:text-lg">
            A permanent collection of abandoned websites, discontinued
            applications, and games whose servers have gone dark. Every artifact
            receives a placard. Every placard is written by our resident docent,
            who has seen too much.
          </p>
          <div className="lamplight" aria-hidden="true" />
          <svg
            aria-hidden="true"
            width="155"
            viewBox="0 0 180 79"
            fill="#211c16"
            stroke="var(--primary)"
            strokeWidth="1.4"
          >
            <path d="M5 70H175M22 70V78M158 70V78M38 68L57 34L30 9L20 20L52 34M20 20L14 37L38 15L30 9" />
            <rect x="71" y="6" width="67" height="51" rx="5" />
            <rect x="77" y="12" width="55" height="35" rx="4" fill="#503b24" />
            <path d="M85 24l5 4-5 4m8 0h7M96 57v6h17v-6M73 63h62l6 7H67Z" />
            <circle cx="130" cy="52" r="1.2" fill="gold" />
          </svg>{' '}
          <Seat games={games} />{' '}
          <div className="mt-2 flex flex-col items-center gap-3 sm:flex-row">
            <Link
              href="/gallery"
              className="border border-primary bg-primary px-6 py-3 text-xs tracking-widest text-primary-foreground uppercase transition-opacity hover:opacity-90"
            >
              Browse the collection
            </Link>
            <Link
              href="/submit"
              className="border border-border px-6 py-3 text-xs tracking-widest text-foreground uppercase transition-colors hover:border-primary hover:text-primary"
            >
              Donate an Artifact
            </Link>
          </div>
        </div>
      </section>

      {/* Wings */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 md:px-6 md:py-24">
        <div className="mb-10 flex flex-col gap-2">
          <p className="text-xs tracking-[0.3em] text-primary uppercase">
            Permanent Exhibitions
          </p>
          <h2 className="font-serif text-3xl text-foreground text-balance md:text-4xl">
            Three Wings. One Cause of Death Each.
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {wings.map((wing) => (
            <Suspense key={wing.slug} fallback={null}>
              <WingCard wing={wing} />
            </Suspense>
          ))}
        </div>
      </section>

      {/* Recent accessions */}
      <Suspense fallback={null}>
        <RecentAccessions />
      </Suspense>

      {/* Accession CTA */}
      <section className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-5 px-4 py-16 text-center md:px-6 md:py-24">
          <p className="text-xs tracking-[0.3em] text-primary uppercase">
            Accessions Office
          </p>
          <h2 className="max-w-2xl font-serif text-3xl text-foreground text-balance md:text-4xl">
            Do you possess the remains of dead software?
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground text-pretty md:text-base">
            Screenshots, saved HTML, a URL that no longer resolves &mdash; the
            museum accepts all manner of digital remains. Our docent will
            examine your donation, date it, determine the cause of death, and
            prepare a placard for permanent display.
          </p>
          <Link
            href="/submit"
            className="border border-primary px-6 py-3 text-xs tracking-widest text-primary uppercase transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            Begin the Accession Process
          </Link>
        </div>
      </section>
    </main>
  )
}

async function WingCard({
  wing,
}: {
  wing: { slug: string; title: string; image: string; blurb: string }
}) {
  const counts = await getWingCounts().catch(
    () => ({}) as Record<string, number>,
  )
  const total = counts[wing.slug] ?? 0
  return (
    <Link
      href={`/gallery?wing=${wing.slug}`}
      className="group flex flex-col border border-border bg-card transition-colors hover:border-primary/60"
    >
      <div className="relative aspect-[4/3] overflow-hidden border-b border-border">
        <Image
          src={wing.image || '/placeholder.svg'}
          alt={wing.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-serif text-2xl text-foreground">{wing.title}</h3>
          <span className="text-xs whitespace-nowrap text-primary">
            {total} {total === 1 ? 'artifact' : 'artifacts'}
          </span>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
          {wing.blurb}
        </p>
      </div>
    </Link>
  )
}

async function RecentAccessions() {
  const recent = await getRecentExhibits(6).catch(() => [])
  if (recent.length === 0) return null
  return (
    <section className="border-t border-border bg-card/50">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 md:px-6 md:py-24">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <p className="text-xs tracking-[0.3em] text-primary uppercase">
              Recent Accessions
            </p>
            <h2 className="font-serif text-3xl text-foreground md:text-4xl">
              Newly Interred in the Collection
            </h2>
          </div>
          <Link
            href="/gallery"
            className="hidden text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground md:inline"
          >
            View all &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recent.map((exhibit) => (
            <ExhibitCard key={exhibit.id} exhibit={exhibit} />
          ))}
        </div>
      </div>
    </section>
  )
}
