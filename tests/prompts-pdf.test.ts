import { describe, expect, it } from 'vitest'
import { buildUserMessage } from '../src/lib/ai/prompts'
import type { TutorRequest } from '../src/lib/ai/types'

const base: TutorRequest = {
  mode: 'homework',
  topic: 'Fractions',
  language: 'en',
  userText: 'Help with exercise 7(b) on PDF page 2.',
  history: [],
  turnIndex: 0,
  attachments: [{
    name: 'worksheet.pdf',
    kind: 'file',
    text: `[PDF page 1]\nPrinted page 2\nExercise 7 (b): Wrong exercise.

[PDF page 2]
Printed page 14
${'Unrelated review material. '.repeat(150)}
Exercise 7: Use the fraction bar.
(a) ${'Earlier subpart material. '.repeat(150)}
(b) Compare the shaded portions.
Exercise 8: Do not include this exercise.`,
  }],
}

describe('PDF homework excerpts', () => {
  it('selects the explicit PDF page and includes a late exercise and subpart', () => {
    const message = buildUserMessage(base)
    expect(message).toContain('[PDF page 2]\nExercise 7: Use the fraction bar.')
    expect(message).toContain('(b) Compare the shaded portions.')
    expect(message).not.toContain('Wrong exercise')
    expect(message).not.toContain('Do not include this exercise')
    expect(message.length).toBeLessThan(3600)
  })

  it('does not substitute another page when the requested page is absent', () => {
    const message = buildUserMessage({ ...base, userText: 'Help with exercise 7(b) on PDF page 9.' })
    expect(message).toContain('[PDF page 9] is not available')
    expect(message).toContain('not the printed page number')
    expect(message).toContain('ask the learner to paste it or upload the relevant page')
    expect(message).not.toContain('Wrong exercise')
  })
})
