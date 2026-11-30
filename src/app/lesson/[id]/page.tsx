import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isMockMode } from '@/lib/ai'
import { requireLesson, serializeLesson } from '@/lib/lesson-helpers'
import { getTutor } from '@/lib/tutors'
import { getLocale } from '@/lib/locale'
import { LessonWorkspace } from '@/components/lesson-workspace'

export const metadata: Metadata = { title: 'Lesson · Sketchloop' }

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const lesson = await requireLesson(id)
  if (!lesson) notFound()
  const data = serializeLesson(lesson)
  return (
    <LessonWorkspace
      initialLesson={data}
      locale={await getLocale()}
      mock={isMockMode()}
      initialVoiceId={getTutor(data.tutorId).voiceId}
    />
  )
}
