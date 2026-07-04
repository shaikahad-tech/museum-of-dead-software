'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'

type Phase = 'form' | 'streaming' | 'done' | 'rejected' | 'error'

type PlacardDraft = {
  TITLE: string
  ERA: string
  ORIGIN: string
  MEDIUM: string
  PLACARD: string
  CAUSE_OF_DEATH: string
  TAGS: string
}

const emptyDraft: PlacardDraft = {
  TITLE: '',
  ERA: '',
  ORIGIN: '',
  MEDIUM: '',
  PLACARD: '',
  CAUSE_OF_DEATH: '',
  TAGS: '',
}

export function SubmissionForm() {
  const [phase, setPhase] = useState<Phase>('form')
  const [status, setStatus] = useState('')
  const [draft, setDraft] = useState<PlacardDraft>(emptyDraft)
  const [exhibitId, setExhibitId] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [fileNames, setFileNames] = useState<string[]>([])
  const formRef = useRef<HTMLFormElement>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    setPhase('streaming')
    setStatus('Delivering your donation to the accessions office\u2026')
    setDraft(emptyDraft)
    setMessage('')

    try {
      const res = await fetch('/api/submit', { method: 'POST', body: formData })

      if (!res.ok) {
        const body = await res.json().catch(() => null)
        setMessage(body?.error ?? 'The accessions office could not process your donation.')
        setPhase('error')
        return
      }
      if (!res.body) throw new Error('No response stream')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split('\n\n')
        buffer = parts.pop() ?? ''
        for (const part of parts) {
          if (!part.startsWith('data: ')) continue
          let event: {
            type: string
            message?: string
            section?: string
            text?: string
            exhibitId?: string
          }
          try {
            event = JSON.parse(part.slice(6))
          } catch {
            continue
          }
          if (event.type === 'status' && event.message) {
            setStatus(event.message)
          } else if (event.type === 'section_delta' && event.section && event.text) {
            const section = event.section as keyof PlacardDraft
            setDraft((d) => ({ ...d, [section]: d[section] + event.text }))
          } else if (event.type === 'section_end' && event.section) {
            const section = event.section as keyof PlacardDraft
            setDraft((d) => ({ ...d, [section]: event.text ?? d[section] }))
          } else if (event.type === 'done' && event.exhibitId) {
            setExhibitId(event.exhibitId)
            setPhase('done')
          } else if (event.type === 'rejected') {
            setMessage(event.message ?? 'Donation declined.')
            setPhase('rejected')
          } else if (event.type === 'error') {
            setMessage(event.message ?? 'Something went wrong.')
            setPhase('error')
          }
        }
      }
    } catch {
      setMessage('The connection to the accessions office was lost. Please try again.')
      setPhase('error')
    }
  }

  if (phase === 'form') {
    return (
      <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Honeypot — hidden from humans */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="museum_wing_code">Leave this field empty</label>
          <input id="museum_wing_code" name="museum_wing_code" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-xs tracking-widest text-muted-foreground uppercase">
            Wing of interment
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { value: 'website', label: 'Website' },
              { value: 'desktop_app', label: 'Desktop Software' },
              { value: 'game', label: 'Game' },
            ].map((opt, i) => (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-3 border border-border bg-card px-4 py-3 transition-colors has-checked:border-primary has-checked:text-primary"
              >
                <input
                  type="radio"
                  name="category"
                  value={opt.value}
                  defaultChecked={i === 0}
                  required
                  className="accent-[var(--brass)]"
                />
                <span className="text-sm">{opt.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <label htmlFor="screenshots" className="text-xs tracking-widest text-muted-foreground uppercase">
            Screenshots of the deceased (up to 4)
          </label>
          <input
            id="screenshots"
            name="screenshots"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            onChange={(e) =>
              setFileNames(Array.from(e.currentTarget.files ?? []).map((f) => f.name))
            }
            className="border border-border bg-card px-4 py-3 text-sm text-muted-foreground file:mr-4 file:border file:border-primary file:bg-transparent file:px-3 file:py-1.5 file:text-xs file:tracking-widest file:text-primary file:uppercase"
          />
          {fileNames.length > 0 && (
            <p className="text-xs text-muted-foreground">
              {fileNames.length > 4
                ? `${fileNames.length} files selected — only the first 4 will be examined.`
                : fileNames.join(', ')}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="html_file" className="text-xs tracking-widest text-muted-foreground uppercase">
            Saved HTML document (optional)
          </label>
          <input
            id="html_file"
            name="html_file"
            type="file"
            accept=".html,.htm,text/html"
            className="border border-border bg-card px-4 py-3 text-sm text-muted-foreground file:mr-4 file:border file:border-primary file:bg-transparent file:px-3 file:py-1.5 file:text-xs file:tracking-widest file:text-primary file:uppercase"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="url" className="text-xs tracking-widest text-muted-foreground uppercase">
            Former address (optional)
          </label>
          <input
            id="url"
            name="url"
            type="url"
            placeholder="http://www.example.com/~dave/homepage.html"
            className="border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="notes" className="text-xs tracking-widest text-muted-foreground uppercase">
            Donor&apos;s testimony (optional)
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={4}
            maxLength={2000}
            placeholder="What was it? When did you last see it alive? How did it die?"
            className="border border-border bg-card px-4 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="self-start border border-primary bg-primary px-8 py-3 text-xs tracking-widest text-primary-foreground uppercase transition-opacity hover:opacity-90"
        >
          Submit for Accession
        </button>
      </form>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {phase === 'streaming' && (
        <p className="animate-pulse font-serif text-sm text-primary italic" role="status">
          {status}
        </p>
      )}

      {(phase === 'streaming' || phase === 'done') && (
        <LivePlacard draft={draft} streaming={phase === 'streaming'} />
      )}

      {phase === 'done' && exhibitId && (
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm leading-relaxed text-muted-foreground">
            The artifact has been accessioned into the permanent collection.
          </p>
          <Link
            href={`/exhibit/${exhibitId}`}
            className="border border-primary bg-primary px-6 py-3 text-xs tracking-widest text-primary-foreground uppercase transition-opacity hover:opacity-90"
          >
            View the Exhibit
          </Link>
        </div>
      )}

      {(phase === 'rejected' || phase === 'error') && (
        <div className="flex flex-col items-start gap-4 border border-border bg-card p-6">
          <p className="font-serif text-lg text-foreground italic text-pretty">{message}</p>
          <button
            type="button"
            onClick={() => {
              setPhase('form')
              setFileNames([])
            }}
            className="border border-border px-5 py-2.5 text-xs tracking-widest text-foreground uppercase transition-colors hover:border-primary hover:text-primary"
          >
            Return to the Office
          </button>
        </div>
      )}
    </div>
  )
}

function LivePlacard({ draft, streaming }: { draft: PlacardDraft; streaming: boolean }) {
  const hasContent = Object.values(draft).some(Boolean)
  if (!hasContent) return null
  return (
    <div className="border-8 border-primary/40 bg-placard p-6 text-placard-foreground shadow-2xl md:p-10">
      <p className="mb-4 text-[10px] tracking-[0.3em] uppercase opacity-60">
        The Museum of Dead Software {'\u00b7'} Accession in progress
      </p>
      {draft.TITLE && (
        <h2 className="font-serif text-3xl leading-tight text-balance md:text-4xl">{draft.TITLE}</h2>
      )}
      {draft.ERA && <p className="mt-1 font-serif text-lg italic opacity-80">{draft.ERA}</p>}
      <dl className="mt-4 flex flex-col gap-1 text-sm">
        {draft.ORIGIN && (
          <div className="flex gap-2">
            <dt className="shrink-0 font-semibold uppercase tracking-wider text-xs pt-0.5">Origin</dt>
            <dd className="opacity-90">{draft.ORIGIN}</dd>
          </div>
        )}
        {draft.MEDIUM && (
          <div className="flex gap-2">
            <dt className="shrink-0 font-semibold uppercase tracking-wider text-xs pt-0.5">Medium</dt>
            <dd className="opacity-90">{draft.MEDIUM}</dd>
          </div>
        )}
      </dl>
      {draft.PLACARD && (
        <div className="mt-5 border-t border-placard-foreground/20 pt-5">
          {draft.PLACARD.split(/\n\n+/).map((para, i) => (
            <p key={i} className="mb-3 font-serif text-base leading-relaxed text-pretty last:mb-0">
              {para}
              {streaming && i === draft.PLACARD.split(/\n\n+/).length - 1 && (
                <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-placard-foreground/60 align-middle" />
              )}
            </p>
          ))}
        </div>
      )}
      {draft.CAUSE_OF_DEATH && (
        <p className="mt-5 border-t border-placard-foreground/20 pt-4 text-sm italic">
          Cause of death: {draft.CAUSE_OF_DEATH}
        </p>
      )}
      {draft.TAGS && (
        <p className="mt-3 text-xs tracking-wide uppercase opacity-60">{draft.TAGS}</p>
      )}
    </div>
  )
}
