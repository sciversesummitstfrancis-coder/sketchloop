'use client'

import { useState } from 'react'

type ImageResult = { title: string; url: string; thumb: string; page: string; width: number; height: number }

export function BoardImagePicker({ onPick, onClose }: { onPick: (url: string) => void; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<ImageResult[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function search() {
    if (query.trim().length < 3 || busy) return
    setBusy(true)
    setError('')
    try {
      const response = await fetch(`/api/image-search?q=${encodeURIComponent(query.trim())}`)
      const data = (await response.json()) as { results?: ImageResult[]; error?: string }
      if (!response.ok) throw new Error(data.error ?? 'Search failed')
      setResults(data.results ?? [])
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Search failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="board-image-picker" role="dialog" aria-label="Find an image">
      <div className="board-head">
        <strong>Find an image</strong>
        <button type="button" onClick={onClose} aria-label="Close">×</button>
      </div>
      <div className="notes-actions">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for a diagram"
          aria-label="Image search query" onKeyDown={(e) => { if (e.key === 'Enter') void search() }} />
        <button type="button" onClick={() => void search()} disabled={busy || query.trim().length < 3}>{busy ? '…' : 'Search'}</button>
      </div>
      {error && <p className="hint" role="alert">{error}</p>}
      <div className="board-image-results">
        {results.map((result, index) => (
          <button type="button" key={`${result.url}-${index}`} onClick={() => onPick(result.url)} title={result.title}>
            {result.thumb ? <img src={result.thumb} alt={result.title} /> : <span>{result.title}</span>}
            <small>{result.title.slice(0, 60)}</small>
          </button>
        ))}
      </div>
      {results.length > 0 && <p className="hint">Images come from Google results and are credited to their source pages. Check licensing before reuse.</p>}
    </div>
  )
}
