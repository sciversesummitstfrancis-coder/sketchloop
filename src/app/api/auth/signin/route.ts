import { NextRequest, NextResponse } from 'next/server'
import { getGuestId, isSameOrigin, startSession, verifyPassword } from '@/lib/auth'
import { claimLessons, findUserByEmail } from '@/lib/db'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  const body = (await request.json().catch(() => ({}))) as { email?: string; password?: string }
  const email = body.email?.trim().toLowerCase() ?? ''
  const password = body.password ?? ''
  // Key on the account being attacked, not a spoofable forwarding header.
  const key = `signin:${email}`
  if (!rateLimit(key, 10, 15 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 })
  }
  const user = findUserByEmail(email)
  if (!user || !verifyPassword(password, user.password_hash)) {
    return NextResponse.json({ error: 'Email or password is incorrect.' }, { status: 401 })
  }
  const guestId = await getGuestId()
  claimLessons(guestId, user.id)
  await startSession(user.id)
  return NextResponse.json({ ok: true, user: { id: user.id, email: user.email, name: user.name } })
}
