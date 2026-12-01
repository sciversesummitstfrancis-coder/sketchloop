import { NextResponse } from 'next/server'
import { getProvider } from '@/lib/ai'
import { ollamaModel } from '@/lib/ai/ollama'

export const runtime = 'nodejs'

function configured(name: string): boolean {
  const value = process.env[name]
  return Boolean(value && value.trim() && !/^(your|replace|changeme|none)/i.test(value.trim()))
}

export async function GET() {
  const provider = getProvider().name
  return NextResponse.json({
    tutor: provider !== 'mock' && provider !== 'ollama',
    localModel: provider === 'ollama' && Boolean(await ollamaModel()),
    elevenlabs: configured('ELEVENLABS_API_KEY'),
    googleImages: configured('GOOGLE_API_KEY') && configured('GOOGLE_CSE_ID'),
  })
}
