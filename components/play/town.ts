export const tiles = [
  'Quay',
  'Bakery',
  'Arch',
  'Well',
  'Square',
  'Bridge',
  'Garden',
  'Steps',
  'Pier',
]
export const residents = 'Ivy Sol Ren Bea Kit Ari Bo Kai Nia Rue Jo Lin'.split(
  ' ',
)
export const guild = (i: number) => ['Glass', 'Ink', 'Salt'][Math.floor(i / 4)]
export const schedule = residents.map((_, i) =>
  Array.from({ length: 7 }, (_, t) => (i >= 8 ? 8 : (i + t) % 8)),
)
export function dance(steps: string[]) {
  const frames = [schedule.map((s) => s[0])]
  const photos: { beat: number; tile: string; people: number[] }[] = []
  steps.slice(0, 6).forEach((a, t) => {
    const next = frames[t].map((x, i) =>
      a === 'Ferry' && x === 8
        ? 4
        : a === 'Bell' && [1, 3, 4, 5, 7].includes(x)
          ? 4
          : x === 4
            ? 4
            : schedule[i][t + 1],
    )
    frames.push(next)
    if (a.startsWith('Camera '))
      photos.push({
        beat: t + 1,
        tile: a.slice(7),
        people: next.flatMap((x, i) => (tiles[x] === a.slice(7) ? [i] : [])),
      })
  })
  return { frames, photos }
}
export function endings(ids: number[]) {
  return [
    ids.length >= 6 ? 'Crowded photograph' : '',
    new Set(ids.map(guild)).size === 3 ? 'All guilds' : '',
    ids.length === 1 ? 'Private farewell' : '',
  ].filter(Boolean)
}
