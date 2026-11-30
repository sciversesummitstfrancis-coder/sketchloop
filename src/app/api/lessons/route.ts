import { randomUUID } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { generateWithScene } from '@/lib/ai'
import { classifyDepth } from '@/lib/ai/routing'
import { LANGUAGES } from '@/lib/ai/prompts'
import type { LessonAttachment, TutorRequest } from '@/lib/ai/types'
import { getOrCreateOwnerId, getCurrentUser, isSameOrigin } from '@/lib/auth'
import {
  addAttachment,
  addMessage,
  createLesson,
  listLessons,
  type TutorMode,
} from '@/lib/db'
import { serializeLesson } from '@/lib/lesson-helpers'
import { isTutorId } from '@/lib/tutors'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'

export async function GET() {
  const owner = await getOrCreateOwnerId()
  return NextResponse.json({ lessons: listLessons(owner).map((l) => ({
    id: l.id, title: l.title, mode: l.mode, language: l.language,
    status: l.status, updatedAt: l.updated_at,
  })) })
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  const owner = await getOrCreateOwnerId()
  if (!rateLimit(`lesson:${owner}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many lessons. Try again later.' }, { status: 429 })
  }

  const body = (await request.json().catch(() => ({}))) as {
    mode?: string
    topic?: string
    language?: string
    tutorId?: string
    attachments?: { kind?: string; name?: string; text?: string; url?: string }[]
    weakSpots?: string[]
  }
  const mode = body.mode as TutorMode
  if (!['topic', 'homework', 'exam'].includes(mode)) {
    return NextResponse.json({ error: 'Choose a lesson mode.' }, { status: 400 })
  }
  const topic = (body.topic ?? '').trim()
  if (topic.length < 2 || topic.length > 2000) {
    return NextResponse.json({ error: 'Tell your tutor what you want to learn.' }, { status: 400 })
  }
  const language = LANGUAGES.some((l) => l.code === body.language) ? body.language! : 'en'
  const rawAttachments = Array.isArray(body.attachments) ? body.attachments.slice(0, 5) : []
  const attachments: LessonAttachment[] = rawAttachments.map((a) => ({
    kind: a.kind === 'url' ? 'url' : 'file',
    name: (a.name ?? 'attachment').slice(0, 200),
    text: (a.text ?? '').slice(0, a.kind === 'file' && /\.pdf$/i.test(a.name ?? '') ? MAX_PDF_TEXT_CHARS : 30_000),
  }))

  const user = await getCurrentUser()
  const lesson = createLesson({
    id: randomUUID(),
    ownerId: owner,
    userId: user?.id ?? null,
    mode,
    topic,
    title: topic.length > 60 ? `${topic.slice(0, 58)}…` : topic,
    language,
    tutorId: isTutorId(body.tutorId) ? body.tutorId : null,
  })

  for (const a of rawAttachments) {
    addAttachment({
      id: randomUUID(),
      lessonId: lesson.id,
      kind: a.kind === 'url' ? 'url' : 'file',
      name: (a.name ?? 'attachment').slice(0, 200),
      mime: null,
      url: a.kind === 'url' ? (a.url ?? '').slice(0, 2000) : null,
      textContent: (a.text ?? '').slice(0, a.kind === 'file' && /\.pdf$/i.test(a.name ?? '') ? MAX_PDF_TEXT_CHARS : 30_000),
    })
  }

  const tutorRequest: TutorRequest = {
    mode,
    topic,
    language,
    tutorId: isTutorId(body.tutorId) ? body.tutorId : undefined,
    history: [],
    userText: topic,
    weakSpots: Array.isArray(body.weakSpots) ? body.weakSpots.slice(-5).map((s) => String(s).slice(0, 160)) : undefined,
    attachments,
    turnIndex: 0,
  }
  tutorRequest.depth = classifyDepth(tutorRequest)
  addMessage({ lessonId: lesson.id, role: 'user', content: topic })
  try {
    const turn = await generateWithScene(tutorRequest)
    addMessage({
      lessonId: lesson.id,
      role: 'tutor',
      content: turn.narration,
      scene: turn.scene ? JSON.stringify(turn.scene) : null,
      meta: JSON.stringify({
        question: turn.question,
        choices: turn.choices,
        studyNotes: turn.studyNotes,
        hintNumber: turn.hintNumber,
        finished: turn.finished,
        depth: tutorRequest.depth,
        sceneFallback: turn.usedFallback,
      }),
    })
    return NextResponse.json({ id: lesson.id, lesson: serializeLesson(lesson) }, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'The tutor could not start this lesson.' },
      { status: 502 },
    )
  }
}
import { MAX_PDF_TEXT_CHARS } from '@/lib/files'
