import { useState } from 'react'
import { Ledger, type SceneProps } from './game'
import { supported } from './evidence'
const years = ['1999', '2001', '2003'],
  claims = [
    'The counter never reset',
    'Mira signed the guestbook',
    'The owner visited in 2003',
  ]
export default function Shrine({ steps, act }: SceneProps) {
  const [mix, blend] = useState(50)
  const pins = years.filter((y) => steps.includes('Pin ' + y))
  const read = (id: string) =>
    steps.findLast((x) => x.startsWith(id + ' '))?.slice(id.length + 1) || ''
  const win = supported(
    claims.map((_, i) => read('Claim' + i) + ' / ' + read('Source' + i)),
  )
  return (
    <>
      <section>
        <small>✧ Dave’s midnight observatory ✧</small>
        <h2>Pin the caches in time</h2>
        {[
          '814 · Mira signed “Still awake!” · updated May',
          '12 · Counter reset · book closed · updated June',
          '73 · Book missing · auto-update only, owner log lost',
        ].map((s, i) => (
          <p className="cache" key={s}>
            <button
              disabled={pins.includes(years[i])}
              onClick={() => act('Pin ' + years[i])}
            >
              Pin {years[i]}
            </button>{' '}
            {s}
          </p>
        ))}
        {pins.length >= 2 && (
          <div className="carbon">
            Overlay · {pins.slice(-2).join(' → ')}
            <br />
            <div className="overlay">
              {pins.slice(-2).map((y, i) => (
                <ins
                  style={{ opacity: 0.3 + (0.7 * (i ? mix : 100 - mix)) / 100 }}
                  key={y}
                >
                  {
                    ['814 / signed', '12 / reset', '73 / automated'][
                      years.indexOf(y)
                    ]
                  }
                </ins>
              ))}
            </div>
            <input
              type="range"
              aria-label="Blend captures"
              value={mix}
              onChange={(e) => blend(+e.target.value)}
            />
          </div>
        )}
        {claims.map((c, i) => (
          <div key={c}>
            <p>{c}</p>
            {['Claim', 'Source'].map((k) => (
              <select
                key={k}
                aria-label={k + ' ' + c}
                value={read(k + i)}
                onChange={(e) => act(k + i + ' ' + e.target.value)}
              >
                <option value="">{k}</option>
                {(k === 'Claim'
                  ? ['Supported', 'Contradicted', 'Unknown']
                  : pins
                ).map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            ))}
          </div>
        ))}
      </section>
      <Ledger
        steps={steps}
        hint="An automatic update proves nothing about the owner. Cite the year of each observation."
        result={
          win
            ? {
                fact: 'Mira signed in 1999. The counter reset.',
                memory: 'Still awake!',
                loss: 'The owner log',
                question: 'When did the owner last visit?',
              }
            : undefined
        }
      >
        Timeline · {pins.join(' → ')}
        <p>{win ? 'Evidence reconciled' : 'Classify and cite each claim.'}</p>
      </Ledger>
    </>
  )
}
