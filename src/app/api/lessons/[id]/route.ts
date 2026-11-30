import { NextRequest, NextResponse } from 'next/server'
import { deleteLesson, updateLesson } from '@/lib/db'
import { isTutorId } from '@/lib/tutors'
import { requireLesson, serializeLesson } from '@/lib/lesson-helpers'
import { isSameOrigin } from '@/lib/auth'

export const runtime = 'nodejs'

type Context = { params: Promise<{ id: string }> }

export async function GET(_request: NextRequest, context: Context) {
  const { id } = await context.params
  const lesson = await requireLesson(id)
  if (!lesson) return NextResponse.json({ error: 'Lesson not found.' }, { status: 404 })
  return NextResponse.json({ lesson: serializeLesson(lesson) })
}

export async function DELETE(request: NextRequest, context: Context) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  const { id } = await context.params
  const lesson = await requireLesson(id)
  if (!lesson) return NextResponse.json({ error: 'Lesson not found.' }, { status: 404 })
  deleteLesson(id)
  return NextResponse.json({ ok: true })
}

export async function PATCH(request: NextRequest, context: Context) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  const { id } = await context.params
  const lesson = await requireLesson(id)
  if (!lesson) return NextResponse.json({ error: 'Lesson not found.' }, { status: 404 })
  const body = (await request.json().catch(() => ({}))) as {
    notes?: string
    canvas?: string
    language?: string
    tutorId?: string
  }
  if (isTutorId(body.tutorId)) updateLesson(id, { tutor_id: body.tutorId })
  if (typeof body.language === 'string' && /^[a-zA-Z-]{2,10}$/.test(body.language)) {
    updateLesson(id, { language: body.language })
  }
  if (typeof body.notes === 'string') updateLesson(id, { notes: body.notes.slice(0, 20_000) })
  if (typeof body.canvas === 'string' && body.canvas.length <= 500_000) {
    updateLesson(id, { canvas: body.canvas })
  }
  return NextResponse.json({ ok: true })
}
