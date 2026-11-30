import { NextRequest, NextResponse } from 'next/server'
import { hashPassword, isSameOrigin, startSession } from '@/lib/auth'
import { claimLessons, createUser, findUserByEmail } from '@/lib/db'
import { getGuestId } from '@/lib/auth'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  const body = (await request.json().catch(() => ({}))) as {
    email?: string
    password?: string
    name?: string
  }
  const email = body.email?.trim().toLowerCase() ?? ''
  const password = body.password ?? ''
  const name = body.name?.trim() ?? ''

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  }
  if (password.length < 8 || password.length > 200) {
    return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 })
  }
  if (!name || name.length > 80) {
    return NextResponse.json({ error: 'Enter your name.' }, { status: 400 })
  }
  if (!rateLimit(`signup:${email}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 })
  }
  if (findUserByEmail(email)) {
    return NextResponse.json({ error: 'That email is already registered.' }, { status: 409 })
  }

  const user = createUser(email, name, hashPassword(password))
  const guestId = await getGuestId()
  claimLessons(guestId, user.id)
  await startSession(user.id)
  return NextResponse.json({ ok: true, user: { id: user.id, email: user.email, name: user.name } })
}
