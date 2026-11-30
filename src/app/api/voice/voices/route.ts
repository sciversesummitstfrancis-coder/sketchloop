import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function GET() {
  const apiKey = process.env.ELEVENLABS_API_KEY
  if (!apiKey) return NextResponse.json({ voices: [] })
  try {
    const response = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: { 'xi-api-key': apiKey },
      signal: AbortSignal.timeout(20_000),
    })
    if (!response.ok) return NextResponse.json({ voices: [] })
    const data = (await response.json()) as { voices?: { voice_id: string; name: string }[] }
    return NextResponse.json({
      voices: (data.voices ?? []).slice(0, 30).map((v) => ({ id: v.voice_id, name: v.name })),
    })
  } catch {
    return NextResponse.json({ voices: [] })
  }
}
