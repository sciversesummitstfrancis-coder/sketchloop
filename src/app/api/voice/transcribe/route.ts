import { NextRequest, NextResponse } from 'next/server'
import { getOwnerId, isSameOrigin } from '@/lib/auth'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
const MAX_AUDIO_BYTES = 8 * 1024 * 1024

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  const owner = await getOwnerId()
  if (!rateLimit(`transcribe:${owner}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many voice requests.' }, { status: 429 })
  }
  const apiKey = process.env.ELEVENLABS_API_KEY
  if (!apiKey) return NextResponse.json({ error: 'Voice is not configured.' }, { status: 503 })

  const form = await request.formData().catch(() => null)
  const audio = form?.get('audio')
  if (!(audio instanceof File)) {
    return NextResponse.json({ error: 'Record some audio first.' }, { status: 400 })
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    return NextResponse.json({ error: 'Recording is too long.' }, { status: 413 })
  }

  try {
    const sttForm = new FormData()
    sttForm.append('file', audio, audio.name || 'speech.webm')
    sttForm.append('model_id', process.env.ELEVENLABS_STT_MODEL || 'scribe_v1')
    const response = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
      method: 'POST',
      headers: { 'xi-api-key': apiKey },
      body: sttForm,
      signal: AbortSignal.timeout(90_000),
    })
    if (!response.ok) {
      console.error('[elevenlabs stt] upstream error', response.status, (await response.text()).slice(0, 300))
      return NextResponse.json({ error: 'Could not transcribe that audio.' }, { status: 502 })
    }
    const data = (await response.json()) as { text?: string }
    if (!data.text?.trim()) return NextResponse.json({ error: 'No speech found.' }, { status: 400 })
    return NextResponse.json({ text: data.text.trim().slice(0, 2000) })
  } catch {
    return NextResponse.json({ error: 'Could not transcribe that audio.' }, { status: 502 })
  }
}
