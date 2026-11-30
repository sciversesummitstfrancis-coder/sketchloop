import { describe, expect, it } from 'vitest'
import { buildUserMessage, systemPrompt } from '../src/lib/ai/prompts'
import type { TutorRequest } from '../src/lib/ai/types'

const base: TutorRequest = {
  mode: 'topic',
  topic: 'Nernst equation',
  language: 'en',
  history: [],
  userText: 'Explain this board more simply.',
  attachments: [],
  turnIndex: 1,
  boardToExplain: 'Nernst Equation\nE = E° - (0.05916/n) log Q',
}

describe('teaching prompts', () => {
  it('requests a short, non-testing redraw for simplification', () => {
    const message = buildUserMessage(base)
    expect(message).toContain('Board the learner wants explained')
    expect(message).toContain('set question=null')
    expect(message).toContain('1 to 2 steps')
    expect(systemPrompt(base)).toContain('1 to 2 steps when simplifying a board')
  })

  it('does not apply deep-mode overload to a simplification', () => {
    const prompt = systemPrompt({ ...base, depth: 'deep' })
    expect(prompt).not.toContain('DEPTH: this is a conceptual question')
  })

  it('still marks conceptual questions as deep when not simplifying', () => {
    const prompt = systemPrompt({ ...base, depth: 'deep', boardToExplain: undefined })
    expect(prompt).toContain('DEPTH: this is a conceptual question')
  })
})
