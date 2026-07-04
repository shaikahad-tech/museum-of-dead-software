import Link from 'next/link'

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-end md:justify-between md:px-6">
        <div className="flex flex-col gap-2">
          <p className="font-serif text-lg text-foreground">The Museum of Dead Software</p>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground text-pretty">
            Preserving the memory of software that once ran, rendered, and shipped &mdash; and now
            does not. Open daily. The servers never come back on.
          </p>
        </div>
        <nav aria-label="Footer" className="flex items-center gap-6">
          <Link
            href="/gallery"
            className="text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground"
          >
            Collection
          </Link>
          <Link
            href="/submit"
            className="text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground"
          >
            Accessions
          </Link>
          <Link
            href="/admin"
            className="text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground"
          >
            Curators
          </Link>
        </nav>
      </div>
    </footer>
  )
}
