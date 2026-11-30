import type { TutorRequest } from './types'

const DEEP_CUES = [
  'why',
  'how does',
  'how do',
  'explain',
  'derive',
  'prove',
  'compare',
  'difference between',
  'mechanism',
  'in depth',
  'step by step',
  'what actually',
  'really',
  'concept',
  'analyse',
  'analyze',
]

/** Route conceptual questions to the deeper model; keep quick follow-ups fast. */
export function classifyDepth(request: Pick<TutorRequest, 'mode' | 'topic' | 'userText' | 'attachments' | 'history'>): 'fast' | 'deep' {
  const text = (request.userText.trim() || request.topic).toLowerCase()
  if (request.mode === 'exam' && request.attachments.length > 0) return 'deep'
  if (/^explain (?:this part|this board more simply)\b/.test(text)) return 'fast'
  if (text.length > 140) return 'deep'
  if (DEEP_CUES.some((cue) => text.includes(cue))) return 'deep'
  return 'fast'
}
