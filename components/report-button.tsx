'use client'

import { useState } from 'react'

const REASONS = [
  { value: 'not_dead', label: 'This software is not dead' },
  { value: 'inappropriate', label: 'Inappropriate content' },
  { value: 'copyright', label: 'Copyright concern' },
  { value: 'inaccurate', label: 'Placard is materially inaccurate' },
  { value: 'other', label: 'Other' },
]

export function ReportButton({ exhibitId }: { exhibitId: string }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState(REASONS[0].value)
  const [details, setDetails] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setState('sending')
    setError('')
    try {
      const res = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exhibitId, reason, details }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => null)
        throw new Error(body?.error ?? 'The registrar could not record your concern.')
      }
      setState('sent')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
      setState('error')
    }
  }

  if (state === 'sent') {
    return (
      <p className="text-xs text-primary italic">
        Your concern has been recorded. The registrar will review it in due course.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="self-start text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        Raise a concern about this exhibit
      </button>
      {open && (
        <form onSubmit={submit} className="flex flex-col gap-3 border border-border bg-background p-4">
          <label className="flex flex-col gap-1 text-xs">
            <span className="tracking-widest text-muted-foreground uppercase">Nature of concern</span>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="border border-input bg-card px-2 py-2 text-sm text-foreground"
            >
              {REASONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="tracking-widest text-muted-foreground uppercase">
              Details (optional)
            </span>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              maxLength={1000}
              rows={3}
              className="border border-input bg-card px-2 py-2 text-sm text-foreground"
              placeholder="Anything the registrar should know."
            />
          </label>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={state === 'sending'}
            className="self-start border border-primary bg-primary px-4 py-2 text-xs tracking-widest text-primary-foreground uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {state === 'sending' ? 'Filing…' : 'File concern'}
          </button>
        </form>
      )}
    </div>
  )
}
