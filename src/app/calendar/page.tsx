import type { Metadata } from 'next'
import Link from 'next/link'
import { StudyCalendar } from '@/components/study-calendar'

export const metadata: Metadata = { title: 'Study calendar · Sketchloop' }

export default function CalendarPage() {
  return (
    <main className="container page-block">
      <Link href="/" className="link-btn">← Home</Link>
      <h1 className="hand" style={{ fontSize: 34 }}>Study calendar</h1>
      <p className="page-sub">Deadlines and reviews are saved in this browser.</p>
      <StudyCalendar />
    </main>
  )
}
