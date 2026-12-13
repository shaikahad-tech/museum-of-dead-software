'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
export function Year({ year }: { year: string }) {
  const [value, set] = useState(year || '2001'),
    router = useRouter()
  const valid = Number.isInteger(+value) && +value >= 1 && +value <= 9999
  function change(y: string) {
    const q = new URLSearchParams(location.search)
    q.delete('page')
    if (y) q.set('year', y)
    else q.delete('year')
    router.push('/gallery?' + q, { scroll: false })
  }
  return (
    <form
      className="year"
      onSubmit={(e) => {
        e.preventDefault()
        change(value)
      }}
    >
      <button
        type="button"
        disabled={!valid || +value === 1}
        onClick={() => change(String(+value - 1))}
      >
        − Year
      </button>
      <input
        aria-label="Year dial"
        type="range"
        min="1950"
        max={new Date().getFullYear()}
        value={value}
        onChange={(e) => set(e.target.value)}
      />
      <input
        aria-label="Year"
        className="w-24"
        type="number"
        min="1"
        max="9999"
        value={value}
        required
        onChange={(e) => set(e.target.value)}
      />
      <button>Apply</button>
      <button
        type="button"
        disabled={!valid || +value === 9999}
        onClick={() => change(String(+value + 1))}
      >
        + Year
      </button>
      <button type="button" onClick={() => change('')}>
        All dates
      </button>
      <span>
        {year || 'All dates'} · dashed borders indicate uncertain dates
      </span>
    </form>
  )
}
