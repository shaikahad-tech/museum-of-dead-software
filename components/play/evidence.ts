export function recover(a: string[]) {
  const has = (n: number) => a.includes('Note ' + n)
  return [has(1), has(3) && (has(2) || has(5)), has(4) || has(5)]
}
export function receipt(a: string[]) {
  const fed = a.indexOf('Feed')
  const request = a.findIndex(
    (v, i) => v === 'Request receipt' && fed >= 0 && i > fed,
  )
  return request < 0 ? 0 : request + 3
}
export function aligned(a: number[]) {
  return a.every(
    (x, i) =>
      Math.abs(x - (1 + i * 3)) <= 1 &&
      a.every((y, j) => j === i || Math.abs(x - y) >= 2),
  )
}
export function supported(a: string[]) {
  return ['Contradicted / 2001', 'Supported / 1999', 'Unknown / 2003'].every(
    (s, i) => a[i] === s,
  )
}
