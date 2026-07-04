import { get } from '@vercel/blob'
import { type NextRequest, NextResponse } from 'next/server'

/**
 * Serves privately stored artifact images. Exhibit imagery is public
 * museum content, so no auth is required — this route exists because
 * the blob store itself is private.
 */
export async function GET(request: NextRequest) {
  const pathname = request.nextUrl.searchParams.get('path')
  if (!pathname) {
    return NextResponse.json({ error: 'Missing path' }, { status: 400 })
  }

  try {
    const result = await get(pathname, {
      access: 'private',
      ifNoneMatch: request.headers.get('if-none-match') ?? undefined,
    })

    if (!result) return new NextResponse('Not found', { status: 404 })

    if (result.statusCode === 304) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: result.blob.etag,
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      })
    }

    return new NextResponse(result.stream, {
      headers: {
        'Content-Type': result.blob.contentType,
        ETag: result.blob.etag,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch (error) {
    console.error('Artifact delivery error:', error)
    return NextResponse.json({ error: 'Failed to retrieve artifact' }, { status: 500 })
  }
}
