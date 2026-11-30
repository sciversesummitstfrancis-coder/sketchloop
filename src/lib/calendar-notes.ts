export type StudyEvent = { id: string; title: string; date: string; kind: 'assignment' | 'exam' | 'review'; done: boolean }

const KEY = 'sketchloop:calendar'

export function getEvents(): StudyEvent[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed as StudyEvent[] : []
  } catch {
    return []
  }
}

export function saveEvents(events: StudyEvent[]) {
  try { localStorage.setItem(KEY, JSON.stringify(events)) } catch { /* optional */ }
}

export function addEvent(title: string, date: string, kind: StudyEvent['kind']) {
  if (!title.trim() || !date) return
  saveEvents([...getEvents(), {
    id: `event-${Date.now()}`, title: title.trim().slice(0, 160), date, kind, done: false,
  }].sort((a, b) => a.date.localeCompare(b.date)))
}

export function toggleEvent(id: string) {
  saveEvents(getEvents().map((event) => event.id === id ? { ...event, done: !event.done } : event))
}

export function removeEvent(id: string) {
  saveEvents(getEvents().filter((event) => event.id !== id))
}
