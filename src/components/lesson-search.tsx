'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

type Result = { id: string; title: string; mode: string; snippet: string; score: number }

export function LessonSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Result[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (query.trim().length < 2) { setResults([]); return }
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal })
        if (!response.ok) throw new Error('Search failed')
        const data = (await response.json()) as { results: Result[] }
        setResults(data.results)
        setError('')
      } catch {
        if (!controller.signal.aborted) setError('Search is unavailable right now.')
      }
    }, 250)
    return () => { window.clearTimeout(timer); controller.abort() }
  }, [query])

  return (
    <div className="lesson-search">
      <input value={query} onChange={(e) => setQuery(e.target.value)}
        placeholder="Search your lessons, notes and board text" aria-label="Search lessons" />
      {error && <p className="hint" role="alert">{error}</p>}
      {results.length > 0 && (
        <ul className="lesson-search-results">
          {results.map((result) => (
            <li key={result.id}>
              <Link href={`/lesson/${result.id}`}>
                <strong>{result.title}</strong>
                <span className="hint">{result.snippet}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
