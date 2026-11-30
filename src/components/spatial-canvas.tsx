'use client'

import { useEffect, useRef, useState, type PointerEvent } from 'react'
import Link from 'next/link'
import { getCanvas, saveCanvas, seedCanvas, type CanvasState } from '@/lib/spatial-canvas'

const W = 900, H = 560

export function SpatialCanvas({ lessons }: { lessons: { id: string; title: string }[] }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef<{ id: string; x: number; y: number; cx: number; cy: number } | null>(null)
  const [state, setState] = useState<CanvasState>({ cards: [], edges: [] })
  const [selected, setSelected] = useState<string | null>(null)
  const [connect, setConnect] = useState(false)
  const [from, setFrom] = useState<string | null>(null)

  useEffect(() => { setState(seedCanvas(lessons)) }, [lessons])

  function save(next: CanvasState) {
    setState(next)
    saveCanvas(next)
  }

  function scale() {
    const rect = svgRef.current?.getBoundingClientRect()
    return rect?.width ? W / rect.width : 1
  }

  function down(event: PointerEvent<SVGGElement>, id: string, x: number, y: number) {
    if (connect) {
      if (!from) { setFrom(id); return }
      if (from !== id) { save({ ...state, edges: [...state.edges, { from, to: id }] }); setFrom(null); setConnect(false) }
      return
    }
    setSelected(id)
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { id, x: event.clientX, y: event.clientY, cx: x, cy: y }
  }

  function move(event: PointerEvent<SVGGElement>) {
    const d = drag.current
    if (!d) return
    const f = scale()
    const x = Math.max(0, Math.min(W - 180, d.cx + (event.clientX - d.x) * f))
    const y = Math.max(0, Math.min(H - 60, d.cy + (event.clientY - d.y) * f))
    setState({ ...state, cards: state.cards.map((card) => card.id === d.id ? { ...card, x, y } : card) })
  }

  const byId = new Map(state.cards.map((card) => [card.id, card]))

  return (
    <div className="panel-body">
      <div className="notes-actions">
        <button type="button" onClick={() => setConnect((v) => !v)} aria-pressed={connect}>{connect ? 'Cancel link' : 'Connect cards'}</button>
        <button type="button" onClick={() => save({
          ...state,
          cards: [...state.cards, { id: `note-${Date.now()}`, label: 'New note', x: 360, y: 300, kind: 'note' }],
        })}>Add note</button>
        <button type="button" disabled={!selected} onClick={() => {
          if (!selected) return
          save({ cards: state.cards.filter((card) => card.id !== selected), edges: state.edges.filter((e) => e.from !== selected && e.to !== selected) })
          setSelected(null)
        }}>Delete selected</button>
      </div>
      <label className="hint">Selected card <input disabled={!selected} aria-label="Canvas card label"
        value={state.cards.find((card) => card.id === selected)?.label ?? ''}
        onChange={(e) => selected && save({ ...state, cards: state.cards.map((card) => card.id === selected ? { ...card, label: e.target.value } : card) })} /></label>
      {selected && state.cards.find((card) => card.id === selected)?.kind === 'lesson' && (
        <Link className="link-btn" href={`/lesson/${selected}`}>Open lesson →</Link>
      )}
      <svg ref={svgRef} className="spatial-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Spatial canvas">
        <defs><marker id="canvas-arrow" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#5b6478" /></marker></defs>
        {state.edges.map((edge, i) => {
          const a = byId.get(edge.from), b = byId.get(edge.to)
          if (!a || !b) return null
          return <path key={i} d={`M${a.x + 80} ${a.y + 45} L${b.x + 80} ${b.y + 45}`} stroke="#5b6478" strokeWidth="2" markerEnd="url(#canvas-arrow)" />
        })}
        {state.cards.map((card) => (
          <g key={card.id} className="spatial-node" data-selected={selected === card.id} data-source={from === card.id}
            onPointerDown={(e) => down(e, card.id, card.x, card.y)} onPointerMove={move}
            onPointerUp={() => { if (drag.current) save(state); drag.current = null }} onPointerCancel={() => { drag.current = null }}>
            <rect x={card.x} y={card.y} width="170" height="48" rx="10" />
            <text x={card.x + 12} y={card.y + 29}>{card.label.slice(0, 28)}</text>
          </g>
        ))}
      </svg>
      <p className="hint">Drag cards, connect them with arrows, or add your own notes.</p>
    </div>
  )
}
