import { generateText, streamText } from 'ai'
import { and, eq, inArray } from 'drizzle-orm'
import { assignAccessionNumber } from '@/lib/accession'
import { uploadArtifact } from '@/lib/blob'
import { db } from '@/lib/db'
import { exhibitAssets, exhibitTags, exhibits, tags } from '@/lib/db/schema'
import {
  buildDocentUserMessage,
  DOCENT_MODEL,
  DOCENT_SYSTEM_PROMPT,
  GATE_MODEL,
  GATE_SYSTEM_PROMPT,
} from '@/lib/docent'
import { contentHash, getClientIp, hashIp } from '@/lib/hashing'
import { extractHtmlEvidence, type HtmlEvidence } from '@/lib/html-extract'
import { PlacardStreamParser } from '@/lib/placard-parser'
import { checkRateLimit } from '@/lib/rate-limit'
import { MAX_SCREENSHOTS, validateHtml, validateImage, validateUrl } from '@/lib/validate-upload'

export const maxDuration = 120

type SseEvent =
  | { type: 'status'; message: string }
  | { type: 'section_start'; section: string }
  | { type: 'section_delta'; section: string; text: string }
  | { type: 'section_end'; section: string; text: string }
  | { type: 'done'; exhibitId: string }
  | { type: 'rejected'; message: string }
  | { type: 'error'; message: string }

function sse(event: SseEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`
}

export async function POST(request: Request) {
  const ipHash = hashIp(getClientIp(request))

  // --- Rate limits: 5 submissions/hour, 20/day per IP ---
  const [hourOk, dayOk] = await Promise.all([
    checkRateLimit(ipHash, 'submit-hour', 5, 3600),
    checkRateLimit(ipHash, 'submit-day', 20, 86400),
  ])
  if (!hourOk || !dayOk) {
    return Response.json(
      { error: 'The accessions office is at capacity. Please return later.' },
      { status: 429 },
    )
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return Response.json({ error: 'Malformed submission.' }, { status: 400 })
  }

  // --- Honeypot: real visitors never fill this field ---
  if (typeof formData.get('museum_wing_code') === 'string' && formData.get('museum_wing_code')) {
    // Pretend success; do nothing.
    return Response.json({ ok: true })
  }

  const category = String(formData.get('category') ?? '')
  if (!['website', 'desktop_app', 'game'].includes(category)) {
    return Response.json({ error: 'Please select a wing for the artifact.' }, { status: 400 })
  }
  const notes = String(formData.get('notes') ?? '').slice(0, 2000)
  const rawUrl = String(formData.get('url') ?? '').trim()

  // --- Validate URL if provided ---
  let sourceUrl: string | null = null
  if (rawUrl) {
    const check = validateUrl(rawUrl)
    if (!check.ok) return Response.json({ error: check.error }, { status: 400 })
    sourceUrl = check.url
  }

  // --- Validate screenshots ---
  const screenshotFiles = formData
    .getAll('screenshots')
    .filter((f): f is File => f instanceof File && f.size > 0)
    .slice(0, MAX_SCREENSHOTS)

  const screenshots: { bytes: Buffer; mediaType: string }[] = []
  for (const file of screenshotFiles) {
    const bytes = Buffer.from(await file.arrayBuffer())
    const check = validateImage(bytes)
    if (!check.ok) return Response.json({ error: check.error }, { status: 400 })
    screenshots.push({ bytes, mediaType: `image/${check.kind}` })
  }

  // --- Validate saved HTML ---
  let htmlText: string | null = null
  let htmlEvidence: HtmlEvidence | null = null
  const htmlFile = formData.get('html_file')
  if (htmlFile instanceof File && htmlFile.size > 0) {
    htmlText = await htmlFile.text()
    const check = validateHtml(htmlText)
    if (!check.ok) return Response.json({ error: check.error }, { status: 400 })
    htmlEvidence = extractHtmlEvidence(htmlText)
  }

  if (screenshots.length === 0 && !htmlText && !sourceUrl) {
    return Response.json(
      { error: 'A donation requires evidence: screenshots, saved HTML, or a former address.' },
      { status: 400 },
    )
  }

  // --- Content hash + dedupe ---
  const hash = contentHash([
    ...screenshots.map((s) => s.bytes),
    htmlText ?? '',
    sourceUrl ?? '',
    category,
  ])
  const existing = await db
    .select({ id: exhibits.id, status: exhibits.status })
    .from(exhibits)
    .where(
      and(eq(exhibits.contentHash, hash), inArray(exhibits.status, ['pending', 'published'])),
    )
    .limit(1)
  if (existing.length > 0) {
    return Response.json(
      {
        error: 'This artifact is already in the collection or awaiting curation.',
        exhibitId: existing[0].status === 'published' ? existing[0].id : undefined,
      },
      { status: 409 },
    )
  }

  // --- The streamed accession ceremony ---
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: SseEvent) => controller.enqueue(encoder.encode(sse(event)))
      try {
        // 1. Pre-examination gate (cheap model)
        send({ type: 'status', message: 'The accessions clerk is examining your donation\u2026' })
        const gateContent: (
          | { type: 'text'; text: string }
          | { type: 'image'; image: Buffer; mediaType: string }
        )[] = [
          {
            type: 'text',
            text: `Category: ${category}. URL: ${sourceUrl ?? 'none'}. Notes: ${notes || 'none'}. HTML title: ${htmlEvidence?.title ?? 'none'}. HTML text sample: ${htmlEvidence?.visibleText.slice(0, 500) ?? 'none'}.`,
          },
          ...screenshots
            .slice(0, 2)
            .map((s) => ({ type: 'image' as const, image: s.bytes, mediaType: s.mediaType })),
        ]
        const gate = await generateText({
          model: GATE_MODEL,
          system: GATE_SYSTEM_PROMPT,
          messages: [{ role: 'user', content: gateContent }],
        })
        if (!/ACCEPT/i.test(gate.text)) {
          send({
            type: 'rejected',
            message:
              'The accessions clerk has determined this donation does not depict software. The museum thanks you for your interest.',
          })
          controller.close()
          return
        }

        // 2. Upload screenshots to storage
        send({ type: 'status', message: 'Placing the artifact in climate-controlled storage\u2026' })
        const storedKeys: string[] = []
        for (const s of screenshots) {
          const ext = s.mediaType.split('/')[1]
          const key = await uploadArtifact(`artifacts/screenshot.${ext}`, s.bytes, s.mediaType)
          storedKeys.push(key)
        }
        let htmlKey: string | null = null
        if (htmlText) {
          htmlKey = await uploadArtifact('artifacts/source.html', htmlText, 'text/html')
        }

        // 3. Create the exhibit record (pending curation)
        const inserted = await db
          .insert(exhibits)
          .values({
            category: category as 'website' | 'desktop_app' | 'game',
            contentHash: hash,
            status: 'pending',
            submittedByIpHash: ipHash,
            sourceUrl,
            notes: notes || null,
          })
          .returning({ id: exhibits.id })
        const exhibitId = inserted[0].id

        await Promise.all([
          ...storedKeys.map((key) =>
            db.insert(exhibitAssets).values({ exhibitId, kind: 'screenshot', storageKey: key }),
          ),
          htmlKey
            ? db
                .insert(exhibitAssets)
                .values({ exhibitId, kind: 'source_snapshot', storageKey: htmlKey })
            : Promise.resolve(),
        ])

        // 4. The docent writes the placard, streamed
        send({ type: 'status', message: 'The docent approaches. Please remain quiet\u2026' })
        const docentContent: (
          | { type: 'text'; text: string }
          | { type: 'image'; image: Buffer; mediaType: string }
        )[] = [
          {
            type: 'text',
            text: buildDocentUserMessage({
              category,
              sourceUrl,
              notes,
              htmlEvidence,
              screenshotCount: screenshots.length,
            }),
          },
          ...screenshots.map((s) => ({
            type: 'image' as const,
            image: s.bytes,
            mediaType: s.mediaType,
          })),
        ]

        const parser = new PlacardStreamParser()
        const result = streamText({
          model: DOCENT_MODEL,
          system: DOCENT_SYSTEM_PROMPT,
          messages: [{ role: 'user', content: docentContent }],
          temperature: 0.7,
        })

        for await (const chunk of result.textStream) {
          for (const event of parser.push(chunk)) {
            send(event)
          }
        }

        // 5. Persist the placard
        const { placard, eraStart, eraEnd, eraConfidence } = parser.finalize()
        if (!placard.placard) {
          throw new Error('The docent produced no placard text.')
        }

        await db
          .update(exhibits)
          .set({
            title: placard.title,
            placard,
            eraStart,
            eraEnd,
            eraConfidence,
          })
          .where(eq(exhibits.id, exhibitId))

        // 6. Tags
        for (const tagName of placard.tags) {
          const tagRow = await db
            .insert(tags)
            .values({ name: tagName })
            .onConflictDoUpdate({ target: tags.name, set: { name: tagName } })
            .returning({ id: tags.id })
          await db
            .insert(exhibitTags)
            .values({ exhibitId, tagId: tagRow[0].id })
            .onConflictDoNothing()
        }

        // 7. Auto-publish policy: submissions with evidence go live immediately
        //    but remain in the curators' review queue via the flag workflow.
        await db.update(exhibits).set({ status: 'published' }).where(eq(exhibits.id, exhibitId))
        await assignAccessionNumber(exhibitId)

        send({ type: 'done', exhibitId })
        controller.close()
      } catch (error) {
        console.error('Accession pipeline error:', error)
        send({
          type: 'error',
          message:
            'The docent has been called away unexpectedly. Your donation was not accessioned. Please try again.',
        })
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  })
}
