import { put } from '@vercel/blob'

/**
 * Uploads an artifact file to Blob storage.
 *
 * Storage keys are stored in the DB in a form the frontend can resolve:
 * - private store → the blob pathname (served via /api/artifact?path=...)
 * - public store  → the full public URL (used directly)
 *
 * We try private first (the store was provisioned as private); if the
 * store is actually public, we fall back once and remember.
 */
let storeAccess: 'private' | 'public' | null = null

export async function uploadArtifact(
  pathname: string,
  data: Buffer | string,
  contentType: string,
): Promise<string> {
  if (storeAccess !== 'public') {
    try {
      const blob = await put(pathname, data, {
        access: 'private',
        contentType,
        addRandomSuffix: true,
      })
      storeAccess = 'private'
      return blob.pathname
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      if (storeAccess === 'private' || !/access|public/i.test(message)) throw error
      // Fall through: the store may be public.
    }
  }
  const blob = await put(pathname, data, {
    access: 'public',
    contentType,
    addRandomSuffix: true,
  })
  storeAccess = 'public'
  return blob.url
}

/** Resolve a stored storage key into a URL the browser can load. */
export function artifactUrl(storageKey: string): string {
  if (storageKey.startsWith('http') || storageKey.startsWith('/')) return storageKey
  return `/api/artifact?path=${encodeURIComponent(storageKey)}`
}
