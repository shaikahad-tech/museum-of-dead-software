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
          Select a location, then use Camera to keep a photograph. The bell
          pulls adjacent streets into the square. The ferry brings Salt from the
          pier. Dancers stay in the square.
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
              <span className="sr-only">{names(frames[t], i)}</span>
              {past && <em className="sr-only">Ghost · {names(past, i)}</em>}
            </button>
          ))}
          {[past, frames[t]].map((frame, layer) =>
            frame?.map((cell, j) => {
              const group = frame.filter((c) => c === cell).length,
                rank = frame.slice(0, j).filter((c) => c === cell).length
              const cols = Math.min(group, 4)
              return (
                <svg
                  key={layer + '-' + j}
                  className={'dancer ' + (!layer ? 'ghost' : '')}
                  viewBox="0 0 12 18"
                  aria-hidden
                  style={{
                    left:
                      (((cell % 3) + ((rank % cols) + 1) / (cols + 1)) / 3) *
                        100 +
                      '%',
                    top:
                      ((Math.floor(cell / 3) +
                        0.25 +
                        ((Math.floor(rank / cols) + 0.5) * 0.69) /
                          Math.ceil(group / cols)) /
                        3) *
                        100 +
                      '%',
                    color: ['#ffc450', '#6ee3fa', '#ff8188'][Math.floor(j / 4)],
                  }}
                >
                  <ellipse cx="6" cy="16" rx="6" ry="1.6" fill="#1117" />
                  <path fill="#171831" d="M3 12h6v4H7v-2H5v2H3Z" />
                  <path
                    fill="currentColor"
                    d="M3 7h6l3 4-2 1-1-1 1 3H2l1-3-1 1-2-1Z"
                  />
                  <path fill="#ffdaae" d="M3 3h6v5H3Z" />
                  <path
                    fill="#372131"
                    d="M2 5V2h2V1h5v2h1v2H8V4H4v1Zm2 0h1v2H4Zm3 0h1v2H7Z"
                  />
                  <path fill="currentColor" d="M2 2h8v1H2Z" />
                </svg>
              )
            }),
          )}
          {moves.at(-1)?.startsWith('Camera') && (
            <div key={t} className="shutter" aria-hidden />
          )}
        </div>
        <p aria-live="polite">
          Viewfinder · {tile} ·{' '}
          {names(frames[t], tiles.indexOf(tile)) || 'Empty'}{' '}
          {past &&
            ' / Ghosts · ' + (names(past, tiles.indexOf(tile)) || 'None')}
        </p>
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
        {t === 6 && (
          <p role="status">
            {photos.some((p) => endings(p.people).length)
              ? 'Choose a print in the ledger.'
              : 'No qualifying portrait. Undo a beat to try another location.'}
          </p>
        )}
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
