export function formatAccession(year: number | null, seq: number | null): string {
  if (!year || !seq) return 'MDS.PENDING'
  return `MDS.${year}.${String(seq).padStart(4, '0')}`
}

export function formatEra(
  start: number | null,
  end: number | null,
  confidence?: string | null,
): string {
  let era: string
  if (!start && !end) era = 'Date unknown'
  else if (start && end && start !== end) era = `${start}\u2013${end}`
  else era = `c. ${start ?? end}`
  if (confidence === 'low') era += ' (attributed)'
  return era
}

export const WINGS: Record<string, { label: string; slug: string }> = {
  website: { label: 'Hall of Websites', slug: 'website' },
  desktop_app: { label: 'Wing of Desktop Software', slug: 'desktop_app' },
  game: { label: 'Gallery of Games', slug: 'game' },
}

export function wingLabel(category: string): string {
  return WINGS[category]?.label ?? category
}
