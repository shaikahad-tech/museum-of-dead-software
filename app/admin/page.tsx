import { desc, eq, inArray } from 'drizzle-orm'
import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { logoutAdmin } from '@/app/actions/admin'
import { AdminExhibitRow } from '@/components/admin-exhibit-row'
import { AdminReportRow } from '@/components/admin-report-row'
import { isAdmin } from '@/lib/admin-auth'
import { artifactUrl } from '@/lib/blob'
import { db } from '@/lib/db'
import { exhibitAssets, exhibits, reports } from '@/lib/db/schema'

export const metadata: Metadata = {
  title: 'Registrar\u2019s Office — Museum of Dead Software',
}

export default async function AdminPage() {
  if (!(await isAdmin())) redirect('/admin/login')

  const [queue, openReports] = await Promise.all([
    db
      .select()
      .from(exhibits)
      .where(inArray(exhibits.status, ['pending', 'flagged']))
      .orderBy(desc(exhibits.createdAt))
      .limit(50),
    db
      .select({
        report: reports,
        exhibitTitle: exhibits.title,
        exhibitStatus: exhibits.status,
      })
      .from(reports)
      .leftJoin(exhibits, eq(exhibits.id, reports.exhibitId))
      .where(eq(reports.status, 'open'))
      .orderBy(desc(reports.createdAt))
      .limit(50),
  ])

  const queueIds = queue.map((q) => q.id)
  const assets =
    queueIds.length > 0
      ? await db
          .select()
          .from(exhibitAssets)
          .where(inArray(exhibitAssets.exhibitId, queueIds))
      : []

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-xs tracking-[0.25em] text-primary uppercase">Staff Only</p>
          <h1 className="font-serif text-4xl text-foreground">Registrar&apos;s Office</h1>
          <p className="text-sm text-muted-foreground">
            {queue.length} artifact{queue.length === 1 ? '' : 's'} awaiting review ·{' '}
            {openReports.length} open concern{openReports.length === 1 ? '' : 's'}
          </p>
        </div>
        <form action={logoutAdmin}>
          <button
            type="submit"
            className="border border-border px-4 py-2 text-xs tracking-widest text-muted-foreground uppercase hover:border-primary/60 hover:text-foreground"
          >
            Sign out
          </button>
        </form>
      </header>

      <section aria-labelledby="queue-heading" className="mt-10">
        <h2 id="queue-heading" className="font-serif text-2xl text-foreground">
          Accession Queue
        </h2>
        {queue.length === 0 ? (
          <p className="mt-4 border border-border bg-card p-6 text-sm text-muted-foreground italic">
            The queue is empty. The registrar may return to their tea.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-4">
            {queue.map((exhibit) => {
              const shot = assets.find(
                (a) => a.exhibitId === exhibit.id && a.kind === 'screenshot',
              )
              return (
                <AdminExhibitRow
                  key={exhibit.id}
                  exhibit={exhibit}
                  screenshotUrl={shot ? artifactUrl(shot.storageKey) : null}
                />
              )
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="reports-heading" className="mt-12">
        <h2 id="reports-heading" className="font-serif text-2xl text-foreground">
          Visitor Concerns
        </h2>
        {openReports.length === 0 ? (
          <p className="mt-4 border border-border bg-card p-6 text-sm text-muted-foreground italic">
            No open concerns. The visitors are content, or at least quiet.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {openReports.map(({ report, exhibitTitle, exhibitStatus }) => (
              <AdminReportRow
                key={report.id}
                report={report}
                exhibitTitle={exhibitTitle ?? 'Unknown exhibit'}
                exhibitStatus={exhibitStatus ?? 'unknown'}
              />
            ))}
          </div>
        )}
      </section>

      <p className="mt-12 text-xs text-muted-foreground">
        <Link href="/" className="underline underline-offset-4 hover:text-foreground">
          Return to the public galleries
        </Link>
      </p>
    </main>
  )
}
