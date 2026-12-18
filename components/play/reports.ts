import type { CaseKey } from '@/lib/play/cases'
export type Run = {
  steps: string[]
  fact: string
  loss: string
  question: string
  memory: string
  frames?: number[][]
}
export type Report = Run & { key: CaseKey; title: string; runs: Run[] }
export const keys = [
  'deskpal',
  'ringworld',
  'pixelpets',
  'shardfall',
  'tunetracker',
  'shrine',
  'defrag',
] as const
const prefix = 'mds-conservation-v1'
const fallback = new Map<string, string>()
export function get(k: string) {
  try {
    return fallback.get(k) ?? localStorage.getItem(k) ?? ''
  } catch {
    return fallback.get(k) || ''
  }
}
export function put(k: string, v: string) {
  try {
    localStorage.setItem(k, v)
    fallback.delete(k)
  } catch {
    fallback.set(k, v)
  }
}
function valid(x: Run) {
  return (
    x &&
    [x.fact, x.loss, x.question, x.memory].every(
      (v) => typeof v === 'string' && v.length < 500,
    ) &&
    Array.isArray(x.steps) &&
    x.steps.length <= 150 &&
    x.steps.every((s) => typeof s === 'string' && s.length < 150) &&
    (!x.frames ||
      (Array.isArray(x.frames) &&
        x.frames.length <= 7 &&
        x.frames.every(
          (f) =>
            Array.isArray(f) &&
            f.length === 12 &&
            f.every((i) => Number.isInteger(i) && i >= 0 && i < 9),
        )))
  )
}
export function readReports(): Report[] {
  const map = new Map<string, Report>()
  try {
    const data = JSON.parse(get(prefix))
    const rows = Array.isArray(data)
      ? data
      : data?.version === 2
        ? data.rows
        : []
    for (const x of rows) {
      if (!x || !keys.includes(x.key) || typeof x.title !== 'string') continue
      const r = Array.isArray(data)
        ? { ...x, memory: 'Earlier visit', steps: [], runs: [] }
        : x
      if (valid(r) && Array.isArray(r.runs) && r.runs.every(valid))
        map.set(r.key, { ...r, runs: r.runs.slice(-2) })
    }
  } catch {}
  return [...map.values()]
}
export function saveReport(
  key: CaseKey,
  title: string,
  run: Run,
  replace: boolean,
) {
  const rows = readReports(),
    old = rows.find((x) => x.key === key)
  const next = {
    ...(old && !replace ? old : run),
    title,
    key,
    runs: [...(old?.runs || []), run].slice(-2),
  }
  put(
    prefix,
    JSON.stringify({
      version: 2,
      rows: [...rows.filter((r) => r.key !== key), next],
    }),
  )
  put('draft-' + key, '')
}
export function clearReports() {
  put(prefix, '')
  keys.forEach((k) => put('draft-' + k, ''))
}
let audio: AudioContext | undefined
export function tone(key?: CaseKey, finished?: () => void) {
  if (audio) void audio.close()
  audio = undefined
  if (!key || typeof window === 'undefined' || !window.AudioContext)
    return finished?.()
  const ctx = (audio = new window.AudioContext())
  const i = keys.indexOf(key)
  for (let j = 0; j < 3; j++) {
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime + j * 0.16
    o.type = i % 2 ? 'sine' : 'triangle'
    o.frequency.value = [150, 390, 680, 520, 240, 850, 330][i] * [1, 1.5, 1.25][j]
    g.gain.setValueAtTime(0.05, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28)
    o.connect(g).connect(ctx.destination)
    if (j === 2) {
      o.onended = () => {
        if (audio !== ctx) return
        audio = undefined
        void ctx.close()
        finished?.()
      }
    }
    o.start(t)
    o.stop(t + 0.28)
  }
}
