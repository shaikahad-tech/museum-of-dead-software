import assert from 'node:assert/strict'
import {
  recover,
  receipt,
  aligned,
  supported,
} from '../components/play/evidence.ts'
import { trace, broken, score, optimum } from '../components/play/ring.ts'
import { dance, endings } from '../components/play/town.ts'
import { readReports, put } from '../components/play/reports.ts'
import { defrag, initialSectors, move } from '../components/play/disk.ts'
const wins = []
let count = 0
for (let i = 0; i < 64; i++) {
  const notes = Array.from({ length: 6 }, (_, j) => j)
    .filter((j) => i & (1 << j))
    .map((j) => 'Note ' + (j + 1))
  if (notes.length === 3) {
    count++
    if (recover(notes).every(Boolean)) wins.push(i)
  }
}
assert.equal(count, 20)
assert.deepEqual(wins, [21])
assert.deepEqual(trace(broken), [0, 1, 2, 3, 4, 0])
assert.equal(optimum(), 5)
const ringSolution = [1, 2, 3, 4, 6, 0, 5]
assert.deepEqual(trace(ringSolution), [0, 1, 2, 3, 4, 6, 5, 0])
assert.equal(score(ringSolution), 5)
assert.equal(receipt(['Feed', 'Request receipt', 'Wait', 'Wait']), 4)
assert.equal(receipt(['Request receipt', 'Feed']), 0)
assert(!aligned([2, 3, 7]))
assert(aligned([1, 4, 7]))
assert(supported(['Contradicted / 2001', 'Supported / 1999', 'Unknown / 2003']))
const run = dance([
  'Camera Bakery',
  'Bell',
  'Bell',
  'Ferry',
  'Wait',
  'Camera Square',
])
assert.deepEqual(endings(run.photos[0].people), ['Private farewell'])
assert.deepEqual(endings(run.photos[1].people), [
  'Crowded photograph',
  'All guilds',
])
assert.equal(run.frames[4].slice(8).filter((x) => x === 4).length, 4)
assert(!defrag([]).complete)
const recovered = defrag(['Move B left', 'Move C left', 'Move C left'])
assert(recovered.complete)
assert.equal(recovered.moves, 3)
assert.deepEqual(recovered.sectors, ['A', 'A', 'B', 'C', '', '', '', ''])
assert(!defrag(['Move B left', 'Move C left']).complete)
assert.equal(move(initialSectors, 'A', 'left'), null)
assert.equal(
  move(move(initialSectors, 'B', 'left'), 'A', 'right'),
  null,
)
put('mds-conservation-v1', '{')
assert.deepEqual(readReports(), [])
console.log('All seven playable case checks passed')
