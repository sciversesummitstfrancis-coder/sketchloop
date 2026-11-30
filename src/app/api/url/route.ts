import { NextRequest, NextResponse } from 'next/server'
import { getOrCreateOwnerId, isSameOrigin } from '@/lib/auth'
import { rateLimit } from '@/lib/rate-limit'
import { fetchUrlContext } from '@/lib/url-context'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  const owner = await getOrCreateOwnerId()
  if (!rateLimit(`url:${owner}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many requests. Try again later.' }, { status: 429 })
  }
  const body = (await request.json().catch(() => ({}))) as { url?: string }
  try {
    const result = await fetchUrlContext(body.url ?? '')
    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Could not read that page.' },
      { status: 400 },
    )
  }
}
