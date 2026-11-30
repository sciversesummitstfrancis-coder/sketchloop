import { NextRequest, NextResponse } from 'next/server'
import { getOwnerId, isSameOrigin } from '@/lib/auth'
import { searchLessons } from '@/lib/db'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  const query = (request.nextUrl.searchParams.get('q') ?? '').trim()
  if (query.length < 2) return NextResponse.json({ results: [] })
  return NextResponse.json({ results: searchLessons(await getOwnerId(), query) })
}
