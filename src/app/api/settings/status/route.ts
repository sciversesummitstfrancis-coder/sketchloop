import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

function configured(name: string): boolean {
  const value = process.env[name]
  return Boolean(value && value.trim() && !/^(your|replace|changeme|none)/i.test(value.trim()))
}

export async function GET() {
  return NextResponse.json({
    tutor: configured('NVIDIA_API_KEY') || configured('OPENAI_API_KEY') || configured('ANTHROPIC_API_KEY')
      || configured('GEMINI_API_KEY') || configured('VERCEL_API_KEY'),
    elevenlabs: configured('ELEVENLABS_API_KEY'),
    googleImages: configured('GOOGLE_API_KEY') && configured('GOOGLE_CSE_ID'),
  })
}
