'use client'

import { useEffect, useState } from 'react'
import { addEvent, getEvents, removeEvent, toggleEvent, type StudyEvent } from '@/lib/calendar-notes'

export function StudyCalendar({ limit }: { limit?: number }) {
  const [events, setEvents] = useState<StudyEvent[]>([])
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [kind, setKind] = useState<StudyEvent['kind']>('assignment')

  function refresh() { setEvents(getEvents()) }
  useEffect(refresh, [])

  const upcoming = events.filter((event) => !event.done).sort((a, b) => a.date.localeCompare(b.date))
  const shown = limit ? upcoming.slice(0, limit) : upcoming

  return (
    <section className="study-calendar">
      <div className="notes-actions">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Assignment or exam" aria-label="Event title" />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Event date" />
        <select value={kind} onChange={(e) => setKind(e.target.value as StudyEvent['kind'])} aria-label="Event kind">
          <option value="assignment">Assignment</option>
          <option value="exam">Exam</option>
          <option value="review">Review</option>
        </select>
        <button type="button" onClick={() => { addEvent(title, date, kind); setTitle(''); setDate(''); refresh() }}>Add</button>
      </div>
      {shown.length === 0 && <p className="hint">Nothing scheduled yet.</p>}
      <ul className="calendar-list">
        {shown.map((event) => (
          <li key={event.id}>
            <button type="button" onClick={() => { toggleEvent(event.id); refresh() }} aria-label="Mark done">{event.done ? '✓' : '○'}</button>
            <strong>{event.title}</strong>
            <span className="hint">{new Date(event.date).toLocaleDateString()} · {event.kind}</span>
            <button type="button" onClick={() => { removeEvent(event.id); refresh() }} aria-label="Remove event">×</button>
          </li>
        ))}
      </ul>
    </section>
  )
}
