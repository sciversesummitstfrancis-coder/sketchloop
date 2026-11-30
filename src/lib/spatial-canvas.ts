export type CanvasCard = { id: string; label: string; x: number; y: number; kind: 'lesson' | 'note' }
export type CanvasEdge = { from: string; to: string }

export type CanvasState = { cards: CanvasCard[]; edges: CanvasEdge[] }

const KEY = 'sketchloop:canvas'

export function getCanvas(): CanvasState {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (parsed && Array.isArray(parsed.cards) && Array.isArray(parsed.edges)) return parsed
  } catch { /* optional */ }
  return { cards: [], edges: [] }
}

export function saveCanvas(state: CanvasState) {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* optional */ }
}

export function seedCanvas(lessons: { id: string; title: string }[]): CanvasState {
  const existing = getCanvas()
  if (existing.cards.length) return existing
  const cards = lessons.slice(0, 12).map((lesson, index) => ({
    id: lesson.id, label: lesson.title.slice(0, 80),
    x: 40 + (index % 4) * 210, y: 40 + Math.floor(index / 4) * 120, kind: 'lesson' as const,
  }))
  const state = { cards, edges: [] }
  saveCanvas(state)
  return state
}
