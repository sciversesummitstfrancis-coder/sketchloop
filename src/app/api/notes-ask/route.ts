import { NextRequest, NextResponse } from 'next/server'
import { getProvider } from '@/lib/ai'
import { classifyDepth } from '@/lib/ai/routing'
import type { TutorRequest } from '@/lib/ai/types'
import { isSameOrigin } from '@/lib/auth'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  const owner = request.headers.get('x-forwarded-for') || 'local'
  if (!rateLimit(`notes:${owner}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many questions. Try again later.' }, { status: 429 })
  }
  const body = (await request.json().catch(() => ({}))) as { notes?: string; question?: string; language?: string }
  const notes = (body.notes ?? '').trim().slice(0, 12000)
  const question = (body.question ?? '').trim().slice(0, 1000)
  if (!notes || !question) return NextResponse.json({ error: 'Notes and a question are required.' }, { status: 400 })

  const tutorRequest: TutorRequest = {
    mode: 'exam',
    topic: 'Study notes question',
    language: (body.language ?? 'en').slice(0, 10),
    history: [],
    userText: question,
    attachments: [{ name: 'Study notes', kind: 'file', text: notes }],
    turnIndex: 0,
  }
  tutorRequest.depth = classifyDepth(tutorRequest)

  try {
    const turn = await getProvider(tutorRequest).generate(tutorRequest)
    return NextResponse.json({ answer: turn.narration })
  } catch {
    return NextResponse.json({ error: 'The notes assistant could not answer.' }, { status: 502 })
  }
}
