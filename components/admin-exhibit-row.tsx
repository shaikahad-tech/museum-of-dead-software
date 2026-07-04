'use client'

import { useState, useTransition } from 'react'
import { flagExhibit, publishExhibit, rejectExhibit } from '@/app/actions/admin'
import type { Exhibit } from '@/lib/db/schema'
import { formatEra, wingLabel } from '@/lib/format'

export function AdminExhibitRow({
  exhibit,
  screenshotUrl,
}: {
  exhibit: Exhibit
  screenshotUrl: string | null
}) {
  const [pending, startTransition] = useTransition()
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="flex flex-col gap-4 border border-border bg-card p-4 md:flex-row">
      <div className="w-full shrink-0 md:w-48">
        {screenshotUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={screenshotUrl || '/placeholder.svg'}
            alt={`Screenshot of ${exhibit.title}`}
            className="aspect-[4/3] w-full border border-border object-cover"
          />
        ) : (
          <div className="flex aspect-[4/3] w-full items-center justify-center border border-border bg-secondary text-xs text-muted-foreground italic">
            No image
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`border px-2 py-0.5 text-[10px] tracking-widest uppercase ${
              exhibit.status === 'flagged'
                ? 'border-destructive text-destructive'
                : 'border-primary/50 text-primary'
            }`}
          >
            {exhibit.status}
          </span>
          <h3 className="font-serif text-xl text-foreground">
            {exhibit.title || 'Untitled Artifact'}
          </h3>
        </div>
        <p className="text-xs text-muted-foreground">
          {wingLabel(exhibit.category)} ·{' '}
          {formatEra(exhibit.eraStart, exhibit.eraEnd, exhibit.eraConfidence)} · submitted{' '}
          {exhibit.createdAt.toLocaleDateString()}
          {exhibit.sourceUrl ? ` · ${exhibit.sourceUrl}` : ''}
        </p>
        {exhibit.placard && (
          <div className="text-sm leading-relaxed text-foreground/85">
            {expanded ? (
              <p className="whitespace-pre-line">{exhibit.placard.placard}</p>
            ) : (
              <p>{exhibit.placard.placard.slice(0, 220)}…</p>
            )}
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              className="mt-1 text-xs text-primary underline underline-offset-4"
            >
              {expanded ? 'Collapse placard' : 'Read full placard'}
            </button>
          </div>
        )}
        {exhibit.placard?.cause_of_death && (
          <p className="text-xs text-muted-foreground italic">
            Cause of death: {exhibit.placard.cause_of_death}
          </p>
        )}
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => startTransition(() => publishExhibit(exhibit.id))}
            className="border border-primary bg-primary px-4 py-1.5 text-xs tracking-widest text-primary-foreground uppercase hover:opacity-90 disabled:opacity-50"
          >
            Publish
          </button>
          {exhibit.status !== 'flagged' && (
            <button
              type="button"
              disabled={pending}
              onClick={() => startTransition(() => flagExhibit(exhibit.id))}
              className="border border-border px-4 py-1.5 text-xs tracking-widest text-muted-foreground uppercase hover:border-primary/60 hover:text-foreground disabled:opacity-50"
            >
              Flag
            </button>
          )}
          <button
            type="button"
            disabled={pending}
            onClick={() => startTransition(() => rejectExhibit(exhibit.id))}
            className="border border-destructive/60 px-4 py-1.5 text-xs tracking-widest text-destructive uppercase hover:bg-destructive/10 disabled:opacity-50"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  )
}
