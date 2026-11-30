import { NextRequest, NextResponse } from 'next/server'
import { endSession, isSameOrigin } from '@/lib/auth'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  await endSession()
  return NextResponse.json({ ok: true })
}
