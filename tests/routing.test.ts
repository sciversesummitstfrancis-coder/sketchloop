import { describe, expect, it } from 'vitest'
import { classifyDepth } from '../src/lib/ai/routing'

const base = { mode: 'topic' as const, topic: '', userText: '', attachments: [], history: [] }

describe('model routing', () => {
  it('sends conceptual "why / explain" questions to the deep model', () => {
    expect(classifyDepth({ ...base, topic: 'Why is the sky blue?' })).toBe('deep')
    expect(classifyDepth({ ...base, topic: 'Photosynthesis', userText: 'Explain the mechanism' })).toBe('deep')
  })

  it('keeps short factual follow-ups on the fast model', () => {
    expect(classifyDepth({ ...base, topic: 'Derivatives', userText: 'one more example' })).toBe('fast')
    expect(classifyDepth({ ...base, topic: 'Why is the sky blue?', userText: 'one more example' })).toBe('fast')
    expect(classifyDepth({ ...base, userText: 'Explain this board more simply.' })).toBe('fast')
  })

  it('uses the deep model for exam prep with notes', () => {
    expect(
      classifyDepth({
        ...base,
        mode: 'exam',
        topic: 'Genetics',
        attachments: [{ name: 'notes.txt', kind: 'file', text: 'alleles' }],
      }),
    ).toBe('deep')
  })
})
