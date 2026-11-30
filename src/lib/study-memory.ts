export type WeakSpot = { topic: string; note: string; at: string }

const KEY = 'sketchloop:weak-spots'

export function getWeakSpots(): WeakSpot[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as WeakSpot[]).slice(-12) : []
  } catch {
    return []
  }
}

export function recordWeakSpot(topic: string, note: string) {
  try {
    const spots = getWeakSpots().filter((spot) => spot.topic !== topic)
    spots.push({ topic: topic.slice(0, 160), note: note.slice(0, 200), at: new Date().toISOString() })
    localStorage.setItem(KEY, JSON.stringify(spots.slice(-12)))
  } catch {
    // Storage is optional; tutoring still works without it.
  }
}
