import { NextRequest, NextResponse } from 'next/server'
import { isSameOrigin } from '@/lib/auth'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'

export type ImageResult = { title: string; url: string; thumb: string; page: string; width: number; height: number }

export async function GET(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  const owner = request.headers.get('x-forwarded-for') || 'local'
  if (!rateLimit(`image-search:${owner}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many image searches.' }, { status: 429 })
  }
  const key = process.env.GOOGLE_API_KEY
  const cx = process.env.GOOGLE_CSE_ID
  if (!key || !cx) return NextResponse.json({ error: 'Google image search is not configured.' }, { status: 503 })

  const query = (request.nextUrl.searchParams.get('q') ?? '').trim().slice(0, 200)
  if (query.length < 3) return NextResponse.json({ results: [] })
  const url = new URL('https://www.googleapis.com/customsearch/v1')
  url.searchParams.set('key', key)
  url.searchParams.set('cx', cx)
  url.searchParams.set('q', `${query} educational diagram`)
  url.searchParams.set('searchType', 'image')
  url.searchParams.set('safe', 'high')
  url.searchParams.set('num', '6')

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15_000) })
    if (!response.ok) {
      console.error('[google images] upstream error', response.status, (await response.text()).slice(0, 200))
      return NextResponse.json({ error: 'Google image search failed.' }, { status: 502 })
    }
    const data = (await response.json()) as { items?: {
      title?: string; link?: string; image?: { thumbnailLink?: string; contextLink?: string; width?: number; height?: number }
    }[] }
    const results: ImageResult[] = (data.items ?? []).filter((item) => /^https:\/\//.test(item.link ?? ''))
      .map((item) => ({
        title: (item.title ?? 'Image').slice(0, 160),
        url: item.link!,
        thumb: /^https:\/\//.test(item.image?.thumbnailLink ?? '') ? item.image!.thumbnailLink! : '',
        page: /^https:\/\//.test(item.image?.contextLink ?? '') ? item.image!.contextLink! : '',
        width: item.image?.width ?? 0,
        height: item.image?.height ?? 0,
      }))
    return NextResponse.json({ results })
  } catch {
    return NextResponse.json({ error: 'Google image search is unavailable.' }, { status: 502 })
  }
}
