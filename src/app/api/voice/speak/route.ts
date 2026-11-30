import { NextRequest, NextResponse } from 'next/server'
import { getOwnerId, isSameOrigin } from '@/lib/auth'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  const owner = await getOwnerId()
  if (!rateLimit(`voice:${owner}`, 40, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many voice requests.' }, { status: 429 })
  }
  const apiKey = process.env.ELEVENLABS_API_KEY
  if (!apiKey) return NextResponse.json({ error: 'Voice is not configured.' }, { status: 503 })

  const body = (await request.json().catch(() => ({}))) as { text?: string; voiceId?: string }
  const text = (body.text ?? '').trim().slice(0, 2000)
  if (!text) return NextResponse.json({ error: 'Nothing to speak.' }, { status: 400 })

  const voiceId = /^[a-zA-Z0-9]{10,40}$/.test(body.voiceId ?? '')
    ? body.voiceId!
    : process.env.ELEVENLABS_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL'

  try {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': apiKey,
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: { stability: 0.5, similarity_boost: 0.75 },
        }),
        signal: AbortSignal.timeout(60_000),
      },
    )
    if (!response.ok) {
      console.error('[elevenlabs] upstream error', response.status, (await response.text()).slice(0, 300))
      return NextResponse.json({ error: 'Voice generation failed.' }, { status: 502 })
    }
    const audio = await response.arrayBuffer()
    return new NextResponse(audio, {
      status: 200,
      headers: {
        'Content-Type': response.headers.get('content-type') || 'audio/mpeg',
        'Cache-Control': 'no-store',
      },
    })
  } catch {
    return NextResponse.json({ error: 'Voice generation failed.' }, { status: 502 })
  }
}
