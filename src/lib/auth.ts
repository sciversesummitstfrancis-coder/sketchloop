import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'
import { createHash, randomBytes } from 'node:crypto'
import {
  createSession,
  deleteExpiredSessions,
  deleteSession,
  findSessionUser,
  type UserRow,
} from './db'

const SESSION_COOKIE = 'sketch_session'
const GUEST_COOKIE = 'sketch_guest'
const SESSION_MAX_AGE = 60 * 60 * 24 * 30

export { hashPassword, verifyPassword } from './password'

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export async function startSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString('base64url')
  deleteExpiredSessions()
  createSession(userId, hashToken(token), Date.now() + SESSION_MAX_AGE * 1000)
  const store = await cookies()
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  })
}

export async function endSession(): Promise<void> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (token) deleteSession(hashToken(token))
  store.delete(SESSION_COOKIE)
}

export async function getCurrentUser(): Promise<UserRow | null> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (!token) return null
  return findSessionUser(hashToken(token)) ?? null
}

export async function getGuestId(): Promise<string> {
  const store = await cookies()
  const existing = store.get(GUEST_COOKIE)?.value
  if (existing && /^[a-zA-Z0-9_-]{16,64}$/.test(existing)) return existing
  const guest = randomBytes(24).toString('base64url')
  store.set(GUEST_COOKIE, guest, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  })
  return guest
}

/** Read-only owner lookup, safe from Server Components (no cookie writes). */
export async function getOwnerId(): Promise<string> {
  const user = await getCurrentUser()
  if (user) return user.id
  const store = await cookies()
  const guest = store.get(GUEST_COOKIE)?.value
  return guest && /^[a-zA-Z0-9_-]{16,64}$/.test(guest) ? guest : ''
}

/** Route-handler only: returns the owner id and creates the guest cookie if needed. */
export async function getOrCreateOwnerId(): Promise<string> {
  const user = await getCurrentUser()
  return user?.id ?? (await getGuestId())
}

/**
 * Basic CSRF defence for JSON POST routes. SameSite=Lax cookies handle most cases;
 * this rejects cross-site form posts that a browser would still send.
 */
export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return true // non-browser clients (curl, server-to-server)
  try {
    const from = new URL(origin)
    const to = new URL(request.url)
    if (from.protocol !== to.protocol) return false
    if (from.port !== to.port) return false
    if (from.host === to.host) return true
    // The packaged app is opened as 127.0.0.1 while Next may normalise the
    // request host to localhost (or vice versa). Both are the same machine.
    const loopback = (hostname: string) =>
      ['localhost', '127.0.0.1', '::1'].includes(hostname.replace(/^\[|\]$/g, ''))
    return loopback(from.hostname) && loopback(to.hostname)
  } catch {
    return false
  }
}

export function clientIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  )
}
