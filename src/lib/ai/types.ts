import type { TutorMode } from '../db'
import type { Scene } from '../scene'

export type ChatMessage = { role: 'user' | 'tutor'; content: string }

export type LessonAttachment = {
  name: string
  kind: 'file' | 'url'
  text: string
}

export interface TutorRequest {
  mode: TutorMode
  topic: string
  language: string
  history: ChatMessage[]
  userText: string
  pendingCheck?: string
  boardToExplain?: string
  weakSpots?: string[]
  attachments: LessonAttachment[]
  turnIndex: number
  depth?: 'fast' | 'deep'
  sceneOnly?: boolean
  tutorId?: string
}

export interface TutorTurn {
  narration: string
  studyNotes?: string
  scene?: Scene | null
  question?: string | null
  choices?: string[]
  hintNumber?: number | null
  finished?: boolean
  usedFallback?: boolean
}

export interface AIProvider {
  readonly name: string
  generate(request: TutorRequest): Promise<TutorTurn>
}
