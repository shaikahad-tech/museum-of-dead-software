import { Transport } from './transport'
import { Ledger, type SceneProps } from './game'
import { aligned } from './evidence'
const labels = ['Play', 'Stop', 'Seek']
export default function Tune({ steps, act, sound }: SceneProps) {
  const tests = steps.filter((s) => s.startsWith('Test')),
    ready = labels.every((label) =>
      tests.some((s) => s.endsWith(' → ' + label)),
    )
  const a = labels.map((l, i) =>
    Number(
      steps.findLast((s) => s.startsWith(l + ' at '))?.split(' ')[2] ??
        [4, 7, 1][i],
    ),
  )
  const match = a.filter((x, i) => x === 1 + 3 * i).length
  return (
    <>
      <section>
        <small>TT / skin editor 4.5</small>
        <h2>Diagnose three clicks</h2>Test the painted keys. Move each two-unit
        region within one unit of its target without overlap.
        {ready && aligned(a) && <Transport sound={sound} />}
        <div className="metal">
          {labels.map((l, i) => (
            <button
              key={l}
              disabled={ready}
              onClick={() =>
                act(
                  'Test ' + (1 + i * 3) + ' → ' + labels[a.indexOf(1 + i * 3)],
                )
              }
            >
              {['▶ Play 1', '■ Stop 4', '⇥ 7'][i]}
            </button>
          ))}
        </div>
        <details className="paper">
          <summary>Auxiliary window</summary>⇥ Seek · slot 7
        </details>
        {ready &&
          labels.map((l, i) => (
            <label className="block" key={l}>
              {l} · {a[i]}{' '}
              {a.some((x, j) => j !== i && Math.abs(x - a[i]) < 2) && 'Overlap'}
              <input
                className="w-full"
                type="range"
                min="0"
                max="8"
                value={a[i]}
                onChange={(e) => act(l + ' at ' + e.target.value)}
              />
              {[-1, 1].map((d) => (
                <button
                  key={d}
                  disabled={a[i] + d < 0 || a[i] + d > 8}
                  onClick={() => act(l + ' at ' + (a[i] + d))}
                >
                  {l} {d > 0 ? '+' : '−'}
                </button>
              ))}
            </label>
          ))}
      </section>
      <Ledger
        steps={steps}
        hint="Match the printed numbers exactly for full fidelity."
        result={
          ready && aligned(a)
            ? {
                fact: 'Three controls respond. ' + match + ' exact matches.',
                memory: 'The slider clicked into place.',
                loss: 'The original mapping',
                question: 'Which skin did listeners prefer?',
              }
            : undefined
        }
      >
        <div className="scope" key={steps.length}>
          ▁▃▅▇▅▃▂▆█▅▂ · {sound ? 'Tone' : 'Muted'}
        </div>
        {tests.map((s, i) => (
          <p key={i}>{s}</p>
        ))}
        <p>
          Function · {aligned(a) ? 'ready' : 'misaligned'} / Fidelity · {match}
          /3
        </p>
        {a.map((x, i) => (
          <div
            key={i}
            className={
              a.some((y, j) => i !== j && Math.abs(x - y) < 2)
                ? 'hatch'
                : 'carbon'
            }
            style={{ marginLeft: x * 9 + '%', width: '18%' }}
          >
            {labels[i]}
          </div>
        ))}
      </Ledger>
    </>
  )
}
