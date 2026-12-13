import { useState, useEffect } from 'react'
import { Ledger, type SceneProps } from './game'
import { trace, score, optimum, broken } from './ring'
const target = optimum(),
  names = ['Atlas', 'Bluebird', 'Comet', 'Dialtone', 'Echo', 'Fable', 'Grove']
const point = (i: number) => [
  150 + 115 * Math.sin((i * 2 * Math.PI) / 7),
  145 - 110 * Math.cos((i * 2 * Math.PI) / 7),
]
export default function Ring({ steps, act }: SceneProps) {
  const links = broken.map((x, i) => {
    const n = names.indexOf(
      steps.findLast((s) => s.startsWith(names[i] + ' → '))?.split(' → ')[1] ||
        '',
    )
    return i === 6 || n < 0 ? x : n
  })
  const route = trace(links),
    full = route.length === 8 && route.at(-1) === 0
  const [advanced, toggle] = useState(false),
    [pos, set] = useState(0),
    [run, play] = useState(false)
  useEffect(() => {
    if (run && pos < route.length - 1) {
      const t = setTimeout(() => set(pos + 1), 320)
      return () => clearTimeout(t)
    }
    play(false)
  }, [run, pos, route.length])
  const cursor = Math.min(pos, route.length - 1)
  return (
    <>
      <section>
        <p>
          Reconnect seven cached homepages in one circle. Grove always points to
          Fable.
        </p>
        <svg
          viewBox="0 0 300 290"
          className="mx-auto max-w-sm w-full"
          aria-hidden
        >
          {links.map((x, i) => (
            <path
              key={i}
              d={'M' + point(i) + ' L' + point(x)}
              stroke={route.slice(0, cursor).includes(i) ? 'gold' : '#71654c'}
            />
          ))}
          {names.map((n, i) => (
            <text
              key={n}
              x={point(i)[0]}
              y={point(i)[1] - 8}
              fill="wheat"
              textAnchor="middle"
              fontSize="11"
            >
              {n}
            </text>
          ))}
          <circle
            r="6"
            fill="gold"
            style={{
              transform:
                'translate(' + point(route[cursor]).join('px,') + 'px)',
              transition: 'transform 300ms',
            }}
          />
        </svg>
        {names.map((n, i) => (
          <label key={n} className="row">
            {n} →{' '}
            <select
              aria-label={n}
              disabled={i === 6}
              value={names[links[i]]}
              onChange={(e) => {
                set(0)
                play(false)
                act(n + ' → ' + e.target.value)
              }}
            >
              {names.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
        ))}
      </section>
      <Ledger
        steps={steps}
        hint="Join the loops by exchanging two destinations. Keep Grove fixed."
        result={
          full && (!advanced || score(links) === target) && cursor === 7
            ? {
                fact:
                  'Seven pages connected with ' +
                  score(links) +
                  ' documented links.',
                memory: route.map((x) => names[x]).join(' → '),
                loss: 'The original two loops',
                question: 'Who last signed Fable’s book?',
              }
            : undefined
        }
      >
        <p>
          Previous on Atlas · Fable
          <br />
          Guestbook, 21:04 · Left Echo
          <br />
          21:05 · Arrived at Grove
        </p>
        <button
          onClick={() => {
            set(0)
            play(true)
          }}
        >
          Test surfer
        </button>
        <button
          onClick={() => {
            play(false)
            set(Math.min(cursor + 1, route.length - 1))
          }}
        >
          Step
        </button>
        <button onClick={() => set(route.length - 1)}>Skip</button>
        <p>
          {route
            .slice(0, cursor + 1)
            .map((i) => names[i])
            .join(' → ')}{' '}
          {cursor === route.length - 1 &&
            (full ? '· Complete' : '· Early repeat')}
        </p>
        <label>
          <input
            type="checkbox"
            checked={advanced}
            onChange={() => toggle(!advanced)}
          />{' '}
          Advanced · retain {target} links
        </label>
        <p>Documented · {score(links)} retained</p>
        {broken.map((x, i) => (
          <div key={i}>
            {names[i]} → {names[x]}
          </div>
        ))}
      </Ledger>
    </>
  )
}
