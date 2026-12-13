import 'server-only'
import { createHash } from 'node:crypto'

export const cases = [
  { key: 'deskpal', title: 'DeskPal Organizer 2001', game: 'The Unsent Map', wing: 'desktop_app' },
  { key: 'ringworld', title: 'RingWorld Webring Portal', game: 'The Orphan Between Two Neighbors', wing: 'website' },
  { key: 'pixelpets', title: 'PixelPets Plaza', game: 'The Last Feed', wing: 'game' },
  { key: 'shardfall', title: 'Shardfall Online', game: 'The Last Dance', wing: 'game' },
  { key: 'tunetracker', title: 'TuneTracker Pro 4.5', game: 'The Skin That Ate Stop', wing: 'desktop_app' },
  { key: 'shrine', title: "Dave's X-Files Shrine", game: 'The Missing Guestbook', wing: 'website' },
] as const
export type CaseKey = (typeof cases)[number]['key']
export function playableCase(hash: string) {
  return cases.find((item) => createHash('sha256').update(`seed:${item.title}`).digest('hex') === hash)
}
