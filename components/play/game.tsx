'use client'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useEffect, useState, type ReactNode } from 'react'
import type { CaseKey } from '@/lib/play/cases'
import {
  get,
  put,
  readReports,
  saveReport,
  tone,
  type Run,
  type Report,
} from './reports'
type Props = {
  embedded?: boolean
  gameKey: CaseKey
  gameTitle: string
  exhibitTitle: string
  exhibitId: string
}
export type SceneProps = {
  steps: string[]
  act: (s: string) => void
  previous?: Run
  sound: boolean
}
const scenes = {
  deskpal: dynamic(() => import('./deskpal')),
  ringworld: dynamic(() => import('./ringworld')),
  pixelpets: dynamic(() => import('./pixelpets')),
  shardfall: dynamic(() => import('./shardfall')),
  tunetracker: dynamic(() => import('./tunetracker')),
  shrine: dynamic(() => import('./shrine')),
  defrag: dynamic(() => import('./defrag')),
}
import { createContext, useContext } from 'react'
const Filing = createContext<{
  old?: Report
  file: (r: Run, b: boolean) => void
  done: string
}>({ file: () => {}, done: '' })
export function Ledger({
  steps,
  hint,
  children,
  result,
}: {
  steps: string[]
  hint: string
  children: ReactNode
  result?: Omit<Run, 'steps'>
}) {
  const { old, file, done } = useContext(Filing)
  return (
    <aside>
      <small>Evidence ledger / {steps.length}</small>
      <div aria-live="polite">
        {children}
        <p>{steps.at(-1)}</p>
      </div>
      <details>
        <summary>Curator’s hint</summary>
        {hint}
      </details>
      {result && (
        <section className="paper">
          <h2>Conservation report</h2>
          <b>Archive</b>
          <p>{result.fact}</p>
          <b>Memory</b>
          <p>{result.memory}</p>Lost · {result.loss}
          <p>{result.question}</p>
          {done ? (
            <Link href="/play">{done} · Open drawer →</Link>
          ) : (
            <>
              {old && (
                <>
                  <p>
                    On file · {old.fact} / {old.memory} / {old.loss} /{' '}
                    {old.question}
                  </p>
                  <button onClick={() => file({ ...result, steps }, false)}>
                    Keep original
                  </button>
                </>
              )}
              <button onClick={() => file({ ...result, steps }, true)}>
                {old ? 'Replace report' : 'File conservation report'}
              </button>
            </>
          )}
        </section>
      )}
    </aside>
  )
}
export function Game({
  embedded = false,
  gameKey: k,
  gameTitle,
  exhibitTitle,
  exhibitId,
}: Props) {
  const Wrapper = embedded ? 'section' : 'main'
  const [expanded, expand] = useState(false)
  useEffect(() => {
    if (!expanded) return
    const exit = (event: KeyboardEvent) => {
      if (event.key === 'Escape') expand(false)
    }
    document.addEventListener('keydown', exit)
    return () => document.removeEventListener('keydown', exit)
  }, [expanded])
  const Scene = scenes[k],
    draft = 'draft-' + k
  const [round, restart] = useState(0)
  const [steps, set] = useState<string[]>([]),
    [old, prior] = useState<Report>(),
    [sound, mute] = useState(false),
    [done, mark] = useState(''),
    [ready, start] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => {
      prior(readReports().find((r) => r.key === k))
      try {
        const arr = JSON.parse(get(draft))
        if (
          Array.isArray(arr) &&
          arr.length <= 150 &&
          arr.every((x) => typeof x === 'string' && x.length < 150)
        )
          set(arr)
      } catch {}
      start(true)
    }, 0)
    return () => {
      clearTimeout(timer)
      tone()
    }
  }, [k, draft])
  function update(a: string[]) {
    mark('')
    put(draft, JSON.stringify(a))
    set(a)
  }
  function act(s: string) {
    if (sound) tone(k)
    update([...steps, s])
  }
  function file(r: Run, b: boolean) {
    saveReport(k, exhibitTitle, r, b)
    mark(b ? 'Filed' : 'Original kept')
    prior(readReports().find((x) => x.key === k))
  }
  return (
    <Wrapper
      id="game"
      className={'night console-frame ' + (expanded ? 'expanded' : '')}
      aria-label={exhibitTitle}
    >
      <div className="console-title">
        <h1>{exhibitTitle}</h1>
        <small>Fictional reconstruction</small>
      </div>
      <nav aria-label="Game controls">
        <button onClick={() => expand(!expanded)}>
          {expanded ? 'Exit focus' : 'Focus mode'}
        </button>
        <button
          onClick={() => {
            tone()
            mute(!sound)
          }}
        >
          Sound {sound ? 'on' : 'off'}
        </button>
        <button
          disabled={!steps.length}
          onClick={() => update(steps.slice(0, -1))}
        >
          Undo
        </button>
        <button
          onClick={() => {
            restart(round + 1)
            update([])
          }}
        >
          Restart
        </button>
        {embedded ? (
          <a href="#archive" onClick={() => expand(false)}>
            Original artifact ↓
          </a>
        ) : (
          <Link href={'/exhibit/' + exhibitId + '#archive'}>
            Exit to exhibit
          </Link>
        )}
        <Link href="/play">Floor plan</Link>
        {steps.length >= 150 && 'Notebook full. Undo or restart.'}
      </nav>
      <div className="case-strip">{gameTitle}</div>
      <Filing.Provider value={{ old, file, done }}>
        <div
          className={'bench ' + k}
          style={{ viewTransitionName: embedded ? undefined : 'artifact' }}
        >
          {!ready && <p role="status">Opening {gameTitle}…</p>}
          {ready && (
            <Scene
              key={k + round}
              steps={steps}
              act={(s) => {
                if (steps.length < 150) act(s)
              }}
              previous={old?.runs.at(-1)}
              sound={sound}
            />
          )}
        </div>
      </Filing.Provider>
    </Wrapper>
  )
}
