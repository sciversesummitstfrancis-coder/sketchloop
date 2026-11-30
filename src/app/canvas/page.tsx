import type { Metadata } from 'next'
import Link from 'next/link'
import { getOwnerId } from '@/lib/auth'
import { listLessons } from '@/lib/db'
import { SpatialCanvas } from '@/components/spatial-canvas'

export const metadata: Metadata = { title: 'Spatial canvas · Sketchloop' }

export default async function CanvasPage() {
  const lessons = listLessons(await getOwnerId()).map((lesson) => ({ id: lesson.id, title: lesson.title }))
  return (
    <main className="container page-block">
      <Link href="/" className="link-btn">← Home</Link>
      <h1 className="hand" style={{ fontSize: 34 }}>Spatial canvas</h1>
      <p className="page-sub">Your lessons and notes, laid out and connected. Saved in this browser.</p>
      <SpatialCanvas lessons={lessons} />
    </main>
  )
}
