import { Ledger, type SceneProps } from './game'
import {
  defrag,
  files,
  move,
  type Direction,
} from './disk'

const directions: Direction[] = ['left', 'right']

export default function Defrag({ steps, act }: SceneProps) {
  const { sectors, moves, complete } = defrag(steps)
  const locked = steps.length >= 12
  return (
    <>
      <section>
        <small>Defrag Deluxe · Recovery console</small>
        <h2>Pack the last files</h2>
        <p>
          Move each file one sector at a time. Keep A, B and C contiguous and
          in order before the recovery window closes.
        </p>
        <div className="sectors" aria-label="Disk sectors">
          {sectors.map((file, i) => (
            <div className="sector" key={i}>
              <small>Sector {i}</small>
              <b>{file || '·'}</b>
            </div>
          ))}
        </div>
        <p role="status">
          {complete
            ? 'Disk packed. The recovery window is stable.'
            : 'The files are still scattered. Choose a direction for each file.'}
        </p>
        <div className="tiles">
          {files.map((file) => (
            <div className="carbon" key={file}>
              <b>File {file}</b>
              {directions.map((direction) => (
                <button
                  key={direction}
                  disabled={complete || locked || !move(sectors, file, direction)}
                  onClick={() => act(`Move ${file} ${direction}`)}
                >
                  {direction === 'left' ? '← Left' : 'Right →'}
                </button>
              ))}
            </div>
          ))}
        </div>
      </section>
      <Ledger
        steps={steps}
        hint="Move B left, then C left twice. A already has two contiguous sectors."
        result={
          complete
            ? {
                fact: `Files packed in ${moves} moves.`,
                loss: 'The fragmented sectors',
                memory: sectors.map((file) => file || '·').join(' '),
                question: 'Where did the free space go?',
              }
            : undefined
        }
      >
        <p>Sectors · {sectors.map((file) => file || '·').join(' ')}</p>
        <p>Moves · {moves} / 12</p>
        <p>
          {complete
            ? 'A, B and C are contiguous.'
            : 'Pack A, B and C in order without gaps.'}
        </p>
      </Ledger>
    </>
  )
}
