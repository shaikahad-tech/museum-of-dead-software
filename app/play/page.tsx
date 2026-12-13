import Link from 'next/link'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { exhibits } from '@/lib/db/schema'
import { playableCase } from '@/lib/play/cases'
import { Drawer } from '@/components/play/drawer'

export const dynamic = 'force-dynamic'
export default async function PlayIndex() {
  const rows = await db.select({ id: exhibits.id, contentHash: exhibits.contentHash }).from(exhibits).where(eq(exhibits.status, 'published'))
  const games = rows.flatMap((row) => {
    const item = playableCase(row.contentHash)
    return item ? [{ ...item, id: row.id }] : []
  })
  return <main className="mx-auto max-w-5xl px-4 py-12">
    <p className="text-xs tracking-widest uppercase">Fictional reconstructions · The collection</p>
    <h1 className="font-serif text-5xl">Last Working Copy</h1>
    <p className="mt-4 max-w-2xl">Six ordinary tasks at the edge of disappearance. Each case records what you could save, what was lost, and what remains uncertain.</p>
    <div className="mt-8 grid gap-4 sm:grid-cols-2">{games.map((game) => <Link key={game.id} href={`/exhibit/${game.id}/play`} className="border border-border bg-card p-6 hover:border-primary focus-visible:outline-2 focus-visible:outline-primary">
      <p className="text-xs uppercase tracking-widest">{game.wing.replace('_',' ')}</p><h2 className="mt-2 font-serif text-3xl">{game.game}</h2><p className="mt-2">{game.title}</p>
    </Link>)}</div>
    <Drawer />
  </main>
}
