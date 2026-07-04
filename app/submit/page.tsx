import type { Metadata } from 'next'
import { SubmissionForm } from '@/components/submission-form'

export const metadata: Metadata = {
  title: 'Donate an Artifact',
  description:
    'Submit dead software to the museum. Screenshots, saved HTML, or a former address — our docent will examine the remains and prepare a placard.',
}

export default function SubmitPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 md:px-6 md:py-16">
      <div className="mb-10 flex flex-col gap-3">
        <p className="text-xs tracking-[0.3em] text-primary uppercase">Accessions Office</p>
        <h1 className="font-serif text-4xl text-foreground text-balance md:text-5xl">
          Donate an Artifact
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground text-pretty md:text-base">
          The museum accepts screenshots, saved HTML documents, and addresses that no longer
          resolve. Upon receipt, the accessions clerk will verify the donation and the docent will
          examine the remains, date them, and compose a placard before your eyes.
        </p>
      </div>
      <SubmissionForm />
    </main>
  )
}
