import { createHash } from 'node:crypto'

/** Content hash for dedupe: sha256 over the submitted artifact bytes/text. */
export function contentHash(parts: (Buffer | string)[]): string {
  const h = createHash('sha256')
  for (const part of parts) h.update(part)
  return h.digest('hex')
}

/** One-way hash of the visitor IP; raw IPs are never stored. */
export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT ?? 'mds-static-salt'
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 32)
}

export function getClientIp(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0].trim()
  return request.headers.get('x-real-ip') ?? '0.0.0.0'
}
