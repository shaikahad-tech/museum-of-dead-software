export const files = ['A', 'B', 'C'] as const
export type FileName = (typeof files)[number]
export type Direction = 'left' | 'right'
export const initialSectors = ['A', 'A', '', 'B', '', 'C', '', '']

function positions(sectors: string[], file: FileName) {
  return sectors.flatMap((cell, i) => (cell === file ? [i] : []))
}

export function move(
  sectors: string[],
  file: FileName,
  direction: Direction,
) {
  const at = positions(sectors, file)
  if (
    at.length === 0 ||
    at.some((value, i) => i > 0 && value !== at[i - 1] + 1)
  )
    return null
  const target = direction === 'left' ? at[0] - 1 : at.at(-1)! + 1
  if (target < 0 || target >= sectors.length || sectors[target]) return null
  const next = [...sectors]
  if (direction === 'left') {
    next[at.at(-1)!] = ''
    next[target] = file
  } else {
    next[at[0]] = ''
    next[target] = file
  }
  return next
}

export function packed(sectors: string[]) {
  let end = -1
  return files.every((file) => {
    const at = positions(sectors, file)
    const valid =
      at.length > 0 &&
      at[0] === end + 1 &&
      at.every((value, i) => i === 0 || value === at[i - 1] + 1)
    if (at.length) end = at.at(-1)!
    return valid
  })
}

export function defrag(steps: string[]) {
  let sectors = [...initialSectors]
  let moves = 0
  for (const step of steps.slice(0, 12)) {
    const match = /^Move ([ABC]) (left|right)$/.exec(step)
    if (!match) continue
    const next = move(
      sectors,
      match[1] as FileName,
      match[2] as Direction,
    )
    if (!next) continue
    sectors = next
    moves++
  }
  return { sectors, moves, complete: packed(sectors) }
}
