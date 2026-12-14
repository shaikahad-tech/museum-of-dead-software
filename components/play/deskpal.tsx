const notes = [
  '8 July only → move to Monday 9th. Same time.',
  'We always meet at the station with the blue clock.',
  'Blue clock = North Station. Red clock = South.',
  'Bring your awful harmonica, kiddo. I’ll sing. — Dad',
  'Kiddo, look for me under the blue clock as usual. — Dad',
  'Every Sunday, four sharp. Don’t forget!',
]
import { Ledger, type SceneProps } from './game'
import { recover } from './evidence'
export default function Desk({ steps, act }: SceneProps) {
  const saved = steps
    .filter((x) => /^Note [1-6]$/.test(x))
    .reduce<string[]>(
      (a, s) => (a.includes(s) ? a.filter((x) => x !== s) : [...a, s]),
      [],
    )
  const [day, place, voice] = recover(saved)
  const win = day && place && voice && saved.length === 3
  return (
    <>
      <section>
        <small>DeskPal · Import assistant</small>
        <h2 aria-live="polite">
          {day ? 'Monday 9 July' : 'Sunday 8 July'} · 16:00 ·{' '}
          {place ? 'North Station' : 'Station'}
        </h2>
        <p>Repeating events copied. Exceptions skipped.</p>Restore three notes
        to find Dad and keep his voice.
        <div className="tiles">
          {notes.map((n, i) => {
            const id = 'Note ' + (i + 1)
            return (
              <button
                className="note"
                key={n}
                aria-pressed={saved.includes(id)}
                disabled={!saved.includes(id) && saved.length === 3}
                onClick={() => act(id)}
              >
                <small>{id}</small>
                {n}
              </button>
            )
          })}
        </div>
        {win && (
          <details className="paper">
            <summary>
              A seat saved at North Station · Turn over the discarded note
            </summary>
            {notes[3]}
          </details>
        )}
      </section>
      <Ledger
        steps={steps}
        hint="One note carries both a clock and a voice."
        result={
          win
            ? {
                fact: 'Monday 9 July, 16:00 at North Station.',
                loss: 'An invitation to sing',
                memory: 'Dad saved me a seat.',
                question: 'Which song did he choose?',
              }
            : undefined
        }
      >
        {[0, 1, 2].map((i) => (
          <p className="carbon" key={i + saved[i]}>
            0{i + 1} /{' '}
            {saved[i] ? notes[Number(saved[i].slice(-1)) - 1] : 'Empty'}
          </p>
        ))}
        {day ? 'Monday 9th' : 'Missing exception'} ·{' '}
        {place ? 'North Station' : 'Need clock and key'} ·{' '}
        {voice ? 'Dad’s voice' : 'No personal message'}
      </Ledger>
    </>
  )
}
