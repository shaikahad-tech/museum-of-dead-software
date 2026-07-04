import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { exhibits, reports } from '@/lib/db/schema'
import { getClientIp, hashIp } from '@/lib/hashing'
import { checkRateLimit } from '@/lib/rate-limit'

const VALID_REASONS = ['not_dead', 'inappropriate', 'copyright', 'inaccurate', 'other']

export async function POST(request: Request) {
  try {
    const ipHash = hashIp(getClientIp(request))
    const allowed = await checkRateLimit(ipHash, 'report', 10, 3600)
    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many reports from this address. Please try again later.' },
        { status: 429 },
      )
    }

    const body = await request.json().catch(() => null)
    const exhibitId = typeof body?.exhibitId === 'string' ? body.exhibitId : ''
    const reason = typeof body?.reason === 'string' ? body.reason : ''
    const details = typeof body?.details === 'string' ? body.details.slice(0, 1000) : null

    if (!exhibitId || !VALID_REASONS.includes(reason)) {
      return NextResponse.json({ error: 'Invalid report.' }, { status: 400 })
    }

    const exhibit = await db
      .select({ id: exhibits.id })
      .from(exhibits)
      .where(eq(exhibits.id, exhibitId))
      .limit(1)
    if (exhibit.length === 0) {
      return NextResponse.json({ error: 'Exhibit not found.' }, { status: 404 })
    }

    await db.insert(reports).values({
      exhibitId,
      reason,
      details,
      reporterIpHash: ipHash,
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Report error:', error)
    return NextResponse.json({ error: 'Failed to file report.' }, { status: 500 })
  }
}
