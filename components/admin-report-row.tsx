'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import { flagExhibit, resolveReport } from '@/app/actions/admin'
import type { Report } from '@/lib/db/schema'

const REASON_LABELS: Record<string, string> = {
  not_dead: 'Not actually dead',
  inappropriate: 'Inappropriate content',
  copyright: 'Copyright concern',
  inaccurate: 'Placard inaccurate',
  other: 'Other',
}

export function AdminReportRow({
  report,
  exhibitTitle,
  exhibitStatus,
}: {
  report: Report
  exhibitTitle: string
  exhibitStatus: string
}) {
  const [pending, startTransition] = useTransition()

  return (
    <div className="flex flex-col gap-2 border border-border bg-card p-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="border border-destructive/60 px-2 py-0.5 text-[10px] tracking-widest text-destructive uppercase">
          {REASON_LABELS[report.reason] ?? report.reason}
        </span>
        <span className="font-serif text-foreground">
          {report.exhibitId ? (
            <Link
              href={`/exhibit/${report.exhibitId}`}
              className="underline underline-offset-4 hover:text-primary"
            >
              {exhibitTitle || 'Untitled Artifact'}
            </Link>
          ) : (
            exhibitTitle
          )}
        </span>
        <span className="text-xs text-muted-foreground">
          (currently {exhibitStatus}) · filed {report.createdAt.toLocaleDateString()}
        </span>
      </div>
      {report.details && (
        <p className="text-sm leading-relaxed text-foreground/85">{report.details}</p>
      )}
      <div className="mt-1 flex flex-wrap gap-2">
        {report.exhibitId && (
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                if (report.exhibitId) await flagExhibit(report.exhibitId)
                await resolveReport(report.id, 'resolved')
              })
            }
            className="border border-destructive/60 px-4 py-1.5 text-xs tracking-widest text-destructive uppercase hover:bg-destructive/10 disabled:opacity-50"
          >
            Flag exhibit &amp; resolve
          </button>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(() => resolveReport(report.id, 'resolved'))}
          className="border border-primary/50 px-4 py-1.5 text-xs tracking-widest text-primary uppercase hover:bg-primary/10 disabled:opacity-50"
        >
          Resolve
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(() => resolveReport(report.id, 'dismissed'))}
          className="border border-border px-4 py-1.5 text-xs tracking-widest text-muted-foreground uppercase hover:text-foreground disabled:opacity-50"
        >
          Dismiss
        </button>
      </div>
    </div>
  )
}
