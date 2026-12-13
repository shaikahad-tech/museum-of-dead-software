import { notFound } from 'next/navigation'
import { getExhibit } from '@/lib/data'
import { playableCase } from '@/lib/play/cases'
import { Game } from '@/components/play/game'
export const dynamic = 'force-dynamic'
export default async function PlayPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const data = await getExhibit(id).catch(() => null)
  if (!data || data.exhibit.status !== 'published' || !data.exhibit.placard)
    notFound()
  const item = playableCase(data.exhibit.contentHash)
  if (!item) notFound()
  return (
    <Game
      gameKey={item.key}
      gameTitle={item.game}
      exhibitTitle={item.title}
      exhibitId={id}
    />
  )
}
