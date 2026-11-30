import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

const MAX_PROMPT = 400

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get('prompt') ?? ''
  const prompt = raw.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, MAX_PROMPT)
  if (!prompt) return NextResponse.json({ error: 'A prompt is required.' }, { status: 400 })

  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=640&height=400&nologo=true&seed=1`
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(25_000) })
    if (!response.ok) return NextResponse.json({ error: `Image service returned ${response.status}.` }, { status: 502 })
    const bytes = await response.arrayBuffer()
    return new NextResponse(bytes, {
      headers: {
        'Content-Type': response.headers.get('content-type') || 'image/jpeg',
        'Cache-Control': 'public, max-age=86400',
      },
    })
  } catch {
    return NextResponse.json({ error: 'The illustration is temporarily unavailable.' }, { status: 502 })
  }
}
