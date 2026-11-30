import { getOwnerId } from './auth'
import {
  getLesson,
  listAttachments,
  listMessages,
  type AttachmentRow,
  type LessonRow,
  type MessageRow,
} from './db'
import { parseScene } from './scene'

export async function requireLesson(id: string): Promise<LessonRow | null> {
  const lesson = getLesson(id)
  if (!lesson) return null
  const owner = await getOwnerId()
  return lesson.owner_id === owner ? lesson : null
}

export function serializeMessage(row: MessageRow) {
  return {
    id: row.id,
    role: row.role,
    content: row.content,
    scene: row.scene ? parseScene(JSON.parse(row.scene)) : null,
    meta: row.meta ? JSON.parse(row.meta) : null,
    createdAt: row.created_at,
  }
}

export function serializeLesson(lesson: LessonRow) {
  const messages = listMessages(lesson.id).map(serializeMessage)
  const attachments = listAttachments(lesson.id).map((a: AttachmentRow) => ({
    id: a.id,
    kind: a.kind,
    name: a.name,
    url: a.url,
    text: a.text_content,
  }))
  return {
    id: lesson.id,
    mode: lesson.mode,
    topic: lesson.topic,
    title: lesson.title,
    language: lesson.language,
    tutorId: lesson.tutor_id,
    status: lesson.status,
    notes: lesson.notes ?? '',
    quiz: lesson.quiz ?? '',
    canvas: lesson.canvas ?? '',
    createdAt: lesson.created_at,
    updatedAt: lesson.updated_at,
    messages,
    attachments,
  }
}
