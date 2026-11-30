import { describe, expect, it } from 'vitest'
import { mockProvider } from '../src/lib/ai/mock'
import type { TutorRequest } from '../src/lib/ai/types'

const base: TutorRequest = {
  mode: 'topic',
  topic: 'Why does a kicked ball curve?',
  language: 'en',
  history: [],
  userText: 'Why does a kicked ball curve?',
  attachments: [],
  turnIndex: 0,
}

describe('mock tutor', () => {
  it('reveals more of the drawing on later turns', async () => {
    const first = await mockProvider.generate(base)
    const later = await mockProvider.generate({ ...base, turnIndex: 2 })
    expect(first.scene?.steps.length).toBe(2)
    expect(later.scene?.steps.length).toBeGreaterThan(first.scene!.steps.length)
    expect(later.finished).toBe(true)
  })

  it('gives one homework hint at a time and never gives the answer early', async () => {
    const first = await mockProvider.generate({ ...base, mode: 'homework', topic: '2x + 5 = 17' })
    const second = await mockProvider.generate({ ...base, mode: 'homework', turnIndex: 1, topic: '2x + 5 = 17' })
    expect(first.hintNumber).toBe(1)
    expect(second.hintNumber).toBe(2)
    expect(first.finished).toBe(false)
    expect(first.narration.toLowerCase()).not.toContain('x = 6')
  })

  it('finishes exam prep with a quiz question', async () => {
    const turn = await mockProvider.generate({ ...base, mode: 'exam', turnIndex: 3, topic: 'genetics notes' })
    expect(turn.finished).toBe(true)
    expect(turn.question).toBeTruthy()
  })
})
