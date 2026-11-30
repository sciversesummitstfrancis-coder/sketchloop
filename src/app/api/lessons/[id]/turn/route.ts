import { NextRequest, NextResponse } from 'next/server'
import { generateWithScene } from '@/lib/ai'
import { classifyDepth } from '@/lib/ai/routing'
import type { ChatMessage, TutorRequest } from '@/lib/ai/types'
import { isSameOrigin } from '@/lib/auth'
import { addMessage, db, getLesson, listMessages, listAttachments, updateLesson } from '@/lib/db'
import { requireLesson, serializeLesson, serializeMessage } from '@/lib/lesson-helpers'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'

type Context = { params: Promise<{ id: string }> }

export async function POST(request: NextRequest, context: Context) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  const { id } = await context.params
  const lesson = await requireLesson(id)
  if (!lesson) return NextResponse.json({ error: 'Lesson not found.' }, { status: 404 })
  if (!rateLimit(`turn:${lesson.id}`, 60, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many messages. Take a breather.' }, { status: 429 })
  }

  const body = (await request.json().catch(() => ({}))) as { text?: string; simplifyBoardId?: number; weakSpots?: string[] } | null
  const text = typeof body?.text === 'string' ? body.text.trim().slice(0, 4000) : ''
  if (!text) return NextResponse.json({ error: 'Write a message first.' }, { status: 400 })

  const rows = listMessages(id)
  const referenced = rows.find((row) => row.role === 'tutor' && row.id === body?.simplifyBoardId)
  const referencedScene = referenced ? serializeMessage(referenced).scene : null
  const boardToExplain = referencedScene && [
    referencedScene.title,
    ...referencedScene.steps.map((step) => [
      step.explanation || step.caption,
      ...step.elements.flatMap((mark) => mark.type === 'text' ? [mark.text] : []),
    ].filter(Boolean).join(' · ')),
  ].join('\n').slice(0, 3500)
  const partMatch = /^Explain this part(?: of the board)?: (.+)$/i.exec(text)
  const partToExplain = partMatch ? partMatch[1]!.slice(0, 200) : null
  const history: ChatMessage[] = rows.slice(-12).map((m) => {
    if (m.role === 'user') return { role: m.role, content: m.content }
    const { meta, scene } = serializeMessage(m)
    const question = meta?.question
    const taught = scene?.steps.map((step) => step.explanation || step.caption).filter(Boolean).join('\n')
    return {
      role: m.role,
      content: [m.content, taught && `Board taught:\n${taught}`, question && `Check: ${question}`].filter(Boolean).join('\n'),
    }
  })
  const turnIndex = rows.filter((m) => m.role === 'tutor').length
  const previous = rows.at(-1)
  const pendingCheck = previous?.role === 'tutor' ? serializeMessage(previous).meta?.question : undefined
  const attachments = listAttachments(id).map((a) => ({ name: a.name, kind: a.kind, text: a.text_content }))
  const tutorRequest: TutorRequest = {
    mode: lesson.mode,
    topic: lesson.topic,
    language: lesson.language,
    tutorId: lesson.tutor_id ?? undefined,
    history,
    userText: text,
    boardToExplain: partToExplain
      ? [`Part selected by learner: ${partToExplain}`, boardToExplain].filter(Boolean).join('\n')
      : boardToExplain || undefined,
    pendingCheck: typeof pendingCheck === 'string' ? pendingCheck : undefined,
    weakSpots: Array.isArray(body?.weakSpots) ? body.weakSpots.slice(-5).map((s) => String(s).slice(0, 160)) : undefined,
    attachments,
    turnIndex,
  }
  tutorRequest.depth = classifyDepth(tutorRequest)

  try {
    const turn = await generateWithScene(tutorRequest)
    if (request.signal.aborted) return new Response(null, { status: 499 })
    const reply = {
      lessonId: id,
      role: 'tutor' as const,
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
    }
    db.transaction(() => {
      addMessage({ lessonId: id, role: 'user', content: text })
      addMessage(reply)
      if (turn.finished) {
        updateLesson(id, {
          status: 'finished',
          quiz: turn.question ? JSON.stringify({ question: turn.question }) : null,
        })
      }
    })()
    return NextResponse.json({ lesson: serializeLesson(getLesson(id) ?? lesson) })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'The tutor could not reply.' },
      { status: 502 },
    )
  }
}
