export const broken = [1, 2, 3, 4, 0, 6, 5]
export function trace(edges: number[]) {
  const path: number[] = []
  let at = 0
  while (!path.includes(at) && path.length < 7) {
    path.push(at)
    at = edges[at]
  }
  return [...path, at]
}
export function score(edges: number[]) {
  return edges.filter((v, i) => v === broken[i]).length
}
export function optimum(path = [0]): number {
  if (path.length === 7) {
    const edges: number[] = []
    path.forEach((v, i) => (edges[v] = path[(i + 1) % 7]))
    return edges[6] === 5 ? score(edges) : -1
  }
  return Math.max(
    ...broken.flatMap((_, i) =>
      path.includes(i) ? [] : [optimum([...path, i])],
    ),
  )
}
