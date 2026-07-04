import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

const COOKIE_NAME = 'mds_curator'
const SESSION_HOURS = 12

function secret(): string | null {
  return process.env.ADMIN_PASSWORD ?? null
}

function sign(payload: string): string {
  return createHmac('sha256', `mds:${secret()}`).update(payload).digest('hex')
}

export function verifyPassword(password: string): boolean {
  const expected = secret()
  if (!expected) return false
  const a = Buffer.from(password)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function createAdminSession(): Promise<void> {
  const expires = Date.now() + SESSION_HOURS * 3600 * 1000
  const payload = String(expires)
  const store = await cookies()
  store.set(COOKIE_NAME, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: 'none',
    secure: true,
    path: '/',
    maxAge: SESSION_HOURS * 3600,
  })
}

export async function isAdmin(): Promise<boolean> {
  if (!secret()) return false
  const store = await cookies()
  const value = store.get(COOKIE_NAME)?.value
  if (!value) return false
  const [payload, signature] = value.split('.')
  if (!payload || !signature) return false
  const expected = sign(payload)
  const a = Buffer.from(signature)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false
  return Number(payload) > Date.now()
}

export async function destroyAdminSession(): Promise<void> {
  const store = await cookies()
  store.delete(COOKIE_NAME)
}
