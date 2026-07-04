const MAX_IMAGE_BYTES = 8 * 1024 * 1024 // 8 MB per screenshot
const MAX_HTML_BYTES = 2 * 1024 * 1024 // 2 MB saved HTML
export const MAX_SCREENSHOTS = 4

type ImageKind = 'png' | 'jpeg' | 'webp' | 'gif'

/** Magic-byte sniffing — the declared MIME type is never trusted. */
export function sniffImage(bytes: Uint8Array): ImageKind | null {
  if (bytes.length < 12) return null
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  )
    return 'png'
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpeg'
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  )
    return 'webp'
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38)
    return 'gif'
  return null
}

export function validateImage(bytes: Uint8Array): { ok: true; kind: ImageKind } | { ok: false; error: string } {
  if (bytes.length > MAX_IMAGE_BYTES) {
    return { ok: false, error: 'Screenshot exceeds the 8 MB accession limit.' }
  }
  const kind = sniffImage(bytes)
  if (!kind) {
    return { ok: false, error: 'File is not a recognized image (PNG, JPEG, WebP, or GIF).' }
  }
  return { ok: true, kind }
}

export function validateHtml(text: string): { ok: true } | { ok: false; error: string } {
  if (new TextEncoder().encode(text).length > MAX_HTML_BYTES) {
    return { ok: false, error: 'Saved HTML exceeds the 2 MB accession limit.' }
  }
  if (!/<\s*(html|head|body|title|div|p|table|a)\b/i.test(text)) {
    return { ok: false, error: 'File does not appear to be an HTML document.' }
  }
  return { ok: true }
}

export function validateUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return { ok: false, error: 'That is not a valid URL.' }
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { ok: false, error: 'Only http and https URLs are accepted.' }
  }
  // SSRF guard: refuse obvious private hosts (we never fetch the URL anyway,
  // but the record should not contain internal addresses).
  const host = url.hostname
  if (
    host === 'localhost' ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return { ok: false, error: 'Private or internal addresses cannot be accessioned.' }
  }
  return { ok: true, url: url.toString() }
}
