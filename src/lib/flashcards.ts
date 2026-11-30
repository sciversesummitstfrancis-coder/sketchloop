export type Flashcard = {
  id: string
  lessonId: string
  lessonTitle: string
  question: string
  hint: string
  dueAt: string
  intervalDays: number
  seen: number
}

const KEY = 'sketchloop:flashcards'
const DAY = 24 * 60 * 60 * 1000

export function getCards(): Flashcard[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed as Flashcard[] : []
  } catch {
    return []
  }
}

function save(cards: Flashcard[]) {
  try { localStorage.setItem(KEY, JSON.stringify(cards)) } catch { /* optional */ }
}

export function addCardsFromLesson(lessonId: string, lessonTitle: string, items: { question: string; hint: string }[]): number {
  const cards = getCards()
  let added = 0
  for (const item of items) {
    const question = item.question.trim().slice(0, 400)
    if (!question || cards.some((card) => card.lessonId === lessonId && card.question === question)) continue
    cards.push({
      id: `${lessonId}-${cards.length}-${Date.now()}`,
      lessonId, lessonTitle: lessonTitle.slice(0, 120), question,
      hint: item.hint.slice(0, 600),
      dueAt: new Date().toISOString(), intervalDays: 0, seen: 0,
    })
    added += 1
  }
  if (added) save(cards)
  return added
}

export function dueCards(): Flashcard[] {
  const now = Date.now()
  return getCards().filter((card) => new Date(card.dueAt).getTime() <= now)
}

export function gradeCard(id: string, grade: 'again' | 'good' | 'easy') {
  const factor = grade === 'again' ? 1 : grade === 'good' ? 2 : 4
  save(getCards().map((card) => {
    if (card.id !== id) return card
    const next = grade === 'again' ? 1 : card.intervalDays === 0 ? factor : card.intervalDays * factor
    const delay = grade === 'again' ? 0 : next * DAY
    return { ...card, intervalDays: next, seen: card.seen + 1, dueAt: new Date(Date.now() + delay).toISOString() }
  }))
}
