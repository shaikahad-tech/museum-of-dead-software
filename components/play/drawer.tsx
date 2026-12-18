'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  keys,
  readReports,
  clearReports,
  tone,
  get,
  put,
  type Report,
} from './reports'
import type { stations, CaseKey } from '@/lib/play/cases'
type Games = Awaited<ReturnType<typeof stations>>
const info: Record<CaseKey, [string, string, string, string]> = {
  deskpal: [
    'Find Dad at the station',
    'Calendar import',
    'Recurring appointments vanish',
    'Paper keys',
  ],
  ringworld: [
    'Reconnect seven neighbors',
    'Hosting',
    'Next links stop responding',
    'Dial tone',
  ],
  pixelpets: ['Keep a meal receipt', 'Runtime', 'Pet gestures freeze', 'Ear chirp'],
  shardfall: ['Keep the last photograph', 'Server', 'Dancers disconnect', 'Ferry bell'],
  tunetracker: ['Repair three controls', 'Runtime', 'Playback stops', 'Three notes'],
  shrine: ['Date the missing signatures', 'Hosting', 'Signing closes', 'Page chime'],
  defrag: ['Pack the last files', 'Runtime', 'Files stay scattered', 'Disk chirp'],
}
const slots: Record<CaseKey, number> = {
  deskpal: 0,
  ringworld: 1,
  pixelpets: 2,
  tunetracker: 3,
  shrine: 4,
  shardfall: 5,
  defrag: 6,
}
export function Seat({ games }: { games: Games }) {
  const [href, set] = useState('/play')
  useEffect(() => {
    const timer = setTimeout(() => {
      const rows = readReports(),
        next =
          games.find((g) => get('draft-' + g.key).length > 2) ||
          games.find((g) => !rows.some((r) => r.key === g.key))
      if (next) set('/exhibit/' + next.id + '/play')
    }, 0)
    return () => clearTimeout(timer)
  }, [games])
  return (
    <Link className="seat" href={href}>
      Take a seat →
    </Link>
  )
}
export function Motion() {
  const [off, set] = useState(false)
  function apply(v: boolean) {
    document.documentElement.classList.toggle('still', v)
    set(v)
  }
  useEffect(() => {
    const timer = setTimeout(() => {
      const reduced = get('mds-still') === 'yes'
      document.documentElement.classList.toggle('still', reduced)
      set(reduced)
    }, 0)
    return () => clearTimeout(timer)
  }, [])
  return (
    <button
      className="p-3 text-xs"
      onClick={() => {
        put('mds-still', off ? 'no' : 'yes')
        apply(!off)
      }}
    >
      Motion · {off ? 'reduced' : 'system'}
    </button>
  )
}
function Compare({ report: r }: { report: Report }) {
  const [a, b] = r.runs,
    [split, set] = useState(50)
  if (!b) return null
  const n = Math.max(a.steps.length, b.steps.length),
    diff = Array.from({ length: n }, (_, i) => i).find(
      (i) => a.steps[i] !== b.steps[i],
    )
  return (
    <details>
      <summary>
        Compare visits ·{' '}
        {diff === undefined ? 'identical' : 'diverge at ' + (diff + 1)}
      </summary>
      <input
        aria-label="Comparison divider"
        type="range"
        min="25"
        max="75"
        value={split}
        onChange={(e) => set(+e.target.value)}
      />
      {Array.from({ length: n + 1 }, (_, i) => (
        <div
          key={i}
          className={'compare ' + (i === diff ? 'paper' : '')}
          style={{ gridTemplateColumns: split + '% 1fr' }}
        >
          {[a, b].map((v, j) => (
            <span key={j}>
              {j ? 'Latest' : 'Earlier'} ·{' '}
              {i === n ? v.fact + ' / ' + v.loss : v.steps[i] || '—'}
            </span>
          ))}
        </div>
      ))}
    </details>
  )
}
export function Drawer({ games }: { games: Games }) {
  const [rows, set] = useState<Report[]>([]),
    [selected, pick] = useState(0),
    [list, toggle] = useState(false),
    [off, disable] = useState(''),
    [playing, sound] = useState(''),
    [chosen, choose] = useState<CaseKey[]>([]),
    [claim, say] = useState(''),
    [walk, move] = useState(-1)
  useEffect(() => {
    const timer = setTimeout(() => {
      set(readReports().filter((r) => games.some((g) => g.key === r.key)))
    }, 0)
    return () => {
      clearTimeout(timer)
      tone()
    }
  }, [games])
  const wing = (k: CaseKey) => games.find((g) => g.key === k)?.wing
  const evidence = rows.filter((r) => chosen.includes(r.key)),
    complete = games.length > 0 && rows.length === games.length,
    requiredWings = ['desktop_app', 'website', 'game'].filter((w) =>
      games.some((g) => g.wing === w),
    ),
    ready =
      complete &&
      requiredWings.length === 3 &&
      evidence.length === requiredWings.length &&
      Boolean(claim)
  const slot = (i: number) => slots[games[i].key]
  const g = games[selected],
    filed = (k: CaseKey) => rows.some((r) => r.key === k)
  return (
    <main className="night">
      <small>After hours · Fictional reconstructions</small>
      <h1>Last Working Copy</h1>
      {g ? (
        <>
          <nav>
            <button onClick={() => toggle(!list)}>
              {list ? 'Floor plan' : 'List view'}
            </button>
            <span>
              {rows.length} / {games.length} filed
            </span>
          </nav>
          {list ? (
            games.map((x) => (
              <Link
                className="row"
                key={x.id}
                href={'/exhibit/' + x.id + '/play'}
              >
                {x.game} · {filed(x.key) ? 'Filed' : 'Open'}
              </Link>
            ))
          ) : (
            <div className="plan">
              <div className="map">
                <svg
                  viewBox="0 0 300 210"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M150 205V180H15V15H285V180H150M105 15V180M195 15V180M15 70H285M15 125H285M5 5H295V190H160V205H140V190H5Z"
                    fill="none"
                    stroke="currentColor"
                  />
                  {['Desktop', 'Web', 'Games'].map((s, i) => (
                    <text
                      key={s}
                      x={60 + 90 * i}
                      y={29}
                      fontSize="9"
                      textAnchor="middle"
                      fill="currentColor"
                    >
                      {s}
                    </text>
                  ))}
                  <path
                    key={selected}
                    className="trace"
                    d={
                      'M150 205V180H' +
                      (60 + 90 * (slot(selected) % 3)) +
                      'V' +
                      (55 + 56 * Math.floor(slot(selected) / 3))
                    }
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="none"
                  />
                </svg>
                {games.map((x, i) => (
                  <button
                    key={x.key}
                    style={{
                      left: 20 + 30 * (slot(i) % 3) + '%',
                      top: 26 + 27 * Math.floor(slot(i) / 3) + '%',
                    }}
                    aria-pressed={selected === i}
                    aria-label={x.game}
                    onFocus={() => pick(i)}
                    onClick={() => pick(i)}
                  >
                    0{keys.indexOf(x.key) + 1}
                    {filed(x.key) ? '✓' : ''}
                  </button>
                ))}
                <small>Entrance</small>
              </div>
              <article key={g.id}>
                <small>
                  {g.wing.replace('_', ' ')} · {filed(g.key) ? 'Filed' : 'Open'}
                </small>
                <h2>{g.game}</h2>
                <p>{g.title}</p>
                {info[g.key][0]}
                <Link className="seat mt-4" href={'/exhibit/' + g.id + '/play'}>
                  Play reconstruction →
                </Link>
              </article>
            </div>
          )}
        </>
      ) : (
        <p>There are no playable exhibits on display.</p>
      )}
      <details>
        <summary>Dependency atlas · hypothetical outage</summary>
        {['Hosting', 'Runtime', 'Server', 'Calendar import', ''].map((s) => (
          <button key={s} aria-pressed={off === s} onClick={() => disable(s)}>
            {s || 'Restore all'}
          </button>
        ))}
        {games.map((x) => {
          const [, dep, loss] = info[x.key]
          return (
            <p key={x.key}>
              <span style={{ opacity: dep === off ? 0.55 : 1 }}>
                {dep} ── {x.title}
              </span>{' '}
              · {dep === off ? loss + ' · photograph remains' : 'available'}
            </p>
          )
        })}
      </details>
      <h2>Conservation drawer</h2>
      {rows.length < 2 ? (
        'Complete two cases to unlock.'
      ) : (
        <section className="drawer">
          {rows.map((r) => (
            <article key={r.key}>
              <small>
                0{keys.indexOf(r.key) + 1} / {wing(r.key)}
              </small>
              <h2>{r.title}</h2>
              <div className="tiles">
                <p>Archive · {r.fact}</p>
                <p>Memory · {r.memory}</p>
              </div>
              Lost · {r.loss}
              <p>{r.question}</p>
              <Compare report={r} />
            </article>
          ))}
        </section>
      )}
      {rows.length > 0 && (
        <details>
          <summary>Sound cabinet</summary>
          {rows.map((r) => (
            <button
              key={r.key}
              onClick={() => {
                sound(r.key)
                tone(r.key, () => sound(''))
              }}
            >
              {info[r.key][3]} · 0.6s{' '}
              {playing === r.key && <span className="scope">▂▅█▃▇▂</span>}
            </button>
          ))}
          <button
            onClick={() => {
              tone()
              sound('')
            }}
          >
            Stop
          </button>
        </details>
      )}
      {complete && requiredWings.length === 3 && (
        <>
          <h2>Conservation hearing</h2>
          <p>Choose one fact from each wing to defend a claim.</p>
          <select
            aria-label="Claim"
            value={claim}
            onChange={(e) => say(e.target.value)}
          >
            <option value="">Choose a claim</option>
            <option>Records outlast the machines.</option>
            <option>Every recovery leaves a gap.</option>
          </select>
          {rows.map((r) => (
            <label className="row" key={r.key}>
              <input
                type="checkbox"
                checked={chosen.includes(r.key)}
                onChange={() =>
                  choose(
                    chosen.includes(r.key)
                      ? chosen.filter((k) => k !== r.key)
                      : [
                          ...chosen.filter((k) => wing(k) !== wing(r.key)),
                          r.key,
                        ],
                  )
                }
              />
              {wing(r.key)} · {r.fact}
            </label>
          ))}
          {!ready ? (
            <p>
              Needed ·{' '}
              {requiredWings
                .filter((w) => !chosen.some((k) => wing(k) === w))
                .join(', ')}{' '}
              {!claim && ' / claim'}
            </p>
          ) : (
            <>
              <article className="paper" id="label">
                <small>MDS / Fictional reconstruction</small>
                <h2>{claim}</h2>
                {evidence.map((r) => (
                  <p key={r.key}>
                    {r.title} — {r.fact} Lost · {r.loss}
                  </p>
                ))}
                {evidence[0].question}
              </article>
              <button onClick={() => window.print()}>Print label</button>
              <details>
                <summary>Plain text</summary>
                {claim}{' '}
                {evidence
                  .map((r) => r.title + ' — ' + r.fact + ' / ' + r.loss)
                  .join(' ')}{' '}
                {evidence[0].question}
              </details>
              {walk < 0 ? (
                <button onClick={() => move(0)}>Closing walk</button>
              ) : (
                <section className="hall" key={walk}>
                  {walk < rows.length ? (
                    <>
                      <h2>{rows[walk].title}</h2>
                      <p>{rows[walk].memory}</p>
                      <p>{rows[walk].fact}</p>
                      <button onClick={() => move(walk + 1)}>
                        {walk === rows.length - 1
                          ? 'Switch off lamp'
                          : 'Next station'}
                      </button>
                    </>
                  ) : (
                    <h2 className="darken">{rows.at(-1)?.question}</h2>
                  )}
                  <button onClick={() => move(-1)}>Reopen museum</button>
                  <a href="#label">View label</a>
                </section>
              )}
            </>
          )}
        </>
      )}
      {rows.length > 0 && (
        <button
          onClick={() => {
            if (confirm('Clear all local reports and saved turns?')) {
              clearReports()
              set([])
              choose([])
              move(-1)
            }
          }}
        >
          Clear local progress
        </button>
      )}
    </main>
  )
}
