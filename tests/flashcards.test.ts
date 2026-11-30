import { beforeEach, describe, expect, it } from 'vitest'
import { addCardsFromLesson, dueCards, getCards, gradeCard } from '../src/lib/flashcards'

const store = new Map<string, string>()
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, value) },
  },
  configurable: true,
})

describe('flashcards', () => {
  beforeEach(() => store.clear())

  it('creates cards from a lesson without duplicates', () => {
    const items = [{ question: 'What is slope?', hint: 'rise over run' }, { question: '', hint: 'ignored' }]
    expect(addCardsFromLesson('l1', 'Lines', items)).toBe(1)
    expect(addCardsFromLesson('l1', 'Lines', items)).toBe(0)
    expect(getCards()).toHaveLength(1)
    expect(dueCards()).toHaveLength(1)
  })

  it('reschedules graded cards and keeps a failed card due soon', () => {
    addCardsFromLesson('l1', 'Lines', [{ question: 'Q', hint: '' }])
    const card = getCards()[0]!
    gradeCard(card.id, 'again')
    expect(dueCards()).toHaveLength(1)
    gradeCard(card.id, 'good')
    expect(dueCards()).toHaveLength(0)
    expect(getCards()[0]!.intervalDays).toBe(2)
  })
})
