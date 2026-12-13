import Link from 'next/link'

const navLinks = [
  { href: '/play', label: 'Play' },
  { href: '/gallery', label: 'Collection' },
  { href: '/gallery?wing=website', label: 'Websites' },
  { href: '/gallery?wing=desktop_app', label: 'Desktop Software' },
  { href: '/gallery?wing=game', label: 'Games' },
]

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 md:px-6">
        <Link href="/" className="flex items-baseline gap-3">
          <span className="font-serif text-xl font-semibold tracking-wide text-primary md:text-2xl">
            MDS
          </span>
          <span className="hidden font-serif text-sm tracking-widest text-muted-foreground uppercase sm:inline">
            The Museum of Dead Software
          </span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-2 md:gap-5">
          <Link className="md:hidden py-3" href="/play">
            Play
          </Link>
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="hidden text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground md:inline"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/gallery"
            className="text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground md:hidden"
          >
            Collection
          </Link>
          <Link
            href="/submit"
            className="border border-primary px-3 py-1.5 text-xs tracking-widest text-primary uppercase transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            Donate<span className="hidden lg:inline"> an Artifact</span>
          </Link>
        </nav>
      </div>
    </header>
  )
}
