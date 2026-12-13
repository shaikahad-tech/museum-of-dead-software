import { useState } from 'react'
import { Ledger, type SceneProps } from './game'
import { dance, endings, tiles, guild, residents, schedule } from './town'
export default function Town({ steps, act, previous }: SceneProps) {
  const [tile, choose] = useState('Square'),
    [ghost, show] = useState(false)
  const moves = steps.slice(0, 6),
    t = moves.length,
    { frames, photos } = dance(moves),
    past = ghost ? previous?.frames?.[t] : undefined
  const chosen = photos.find((p) => 'Keep ' + p.beat === steps.at(-1))
  const names = (a: number[], j: number) =>
    residents.filter((_, i) => a[i] === j).join(' ')
  return (
    <>
      <section>
        <small>Lantern harbor · Beat {t}/6</small>
        <p>
          Gather dancers and keep a photograph. The bell pulls adjacent streets
          into the square. The ferry brings Salt from the pier. Dancers stay in
          the square.
        </p>
        <div className={'town ' + (t === 6 ? 'darken' : '')}>
          {tiles.map((n, i) => (
            <button
              key={n}
              style={{ animationDelay: i * 60 + 'ms' }}
              aria-pressed={n === tile}
              onClick={() => choose(n)}
            >
              {n}
              <br />
              <span>{names(frames[t], i)}</span>
              {frames[t].map((x, j) =>
                x === i ? (
                  <i
                    aria-hidden
                    key={j}
                    style={{
                      color: ['#f9db8b', '#9ddaf1', '#e8999a'][
                        Math.floor(j / 4)
                      ],
                    }}
                  >
                    ♟
                  </i>
                ) : null,
              )}
              {past && <em>Ghost · {names(past, i)}</em>}
            </button>
          ))}
        </div>
        {previous?.frames && (
          <button aria-pressed={ghost} onClick={() => show(!ghost)}>
            Ghost overlay
          </button>
        )}
        {t < 6 &&
          ['Bell', 'Ferry', 'Camera ' + tile, 'Wait'].map((a) => (
            <div key={a}>
              <button onClick={() => act(a)}>{a}</button> ◌ Next at {tile} ·{' '}
              {names(dance([...moves, a]).frames[t + 1], tiles.indexOf(tile)) ||
                'empty'}
            </div>
          ))}
        <details>
          <summary>Walking schedules before summons</summary>
          {schedule.map((s, i) => (
            <p key={i}>
              {residents[i]} / {guild(i)} · {s.map((x) => tiles[x]).join(' → ')}
            </p>
          ))}
        </details>
      </section>
      <Ledger
        steps={steps}
        hint="Photograph the bakery first. Use the bell twice and ferry once before a second portrait in the square."
        result={
          chosen
            ? {
                fact: chosen.tile + ' · ' + endings(chosen.people).join(' / '),
                memory: chosen.people.map((i) => residents[i]).join(', '),
                loss: 'The other streets at shutdown',
                question: 'Who stayed beyond the frame?',
                frames,
              }
            : undefined
        }
      >
        <p>
          Collect six dancers, all three guilds or one private farewell. Keep
          one photo after beat six.
        </p>
        {photos.map((p) => (
          <button
            key={p.beat}
            className="paper"
            disabled={t < 6 || !endings(p.people).length}
            onClick={() => act('Keep ' + p.beat)}
          >
            #{p.beat} {p.tile} · {p.people.length} ·{' '}
            {endings(p.people).join(' / ') || 'No ending'}
          </button>
        ))}
      </Ledger>
    </>
  )
}
