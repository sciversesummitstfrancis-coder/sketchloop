'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'

export type Stroke = {
  color: string
  width: number
  eraser: boolean
  points: [number, number][]
}

const COLORS = ['#16223B', '#4f46e5', '#0085cf', '#c73c3c', '#0e9f8a']

export function DrawingLayer({
  lessonId,
  strokes,
  onChange,
}: {
  lessonId: string
  strokes: Stroke[]
  onChange: (strokes: Stroke[]) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const currentRef = useRef<Stroke | null>(null)
  const drawingRef = useRef(false)
  const firstRenderRef = useRef(true)
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen')
  const [color, setColor] = useState(COLORS[1]!)
  const [width, setWidth] = useState(3)
  const [saved, setSaved] = useState(false)

  const redraw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.max(1, Math.round(rect.width * dpr))
    canvas.height = Math.max(1, Math.round(rect.height * dpr))
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, rect.width, rect.height)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    for (const stroke of strokes) {
      if (stroke.points.length < 2) continue
      ctx.globalCompositeOperation = stroke.eraser ? 'destination-out' : 'source-over'
      ctx.strokeStyle = stroke.eraser ? 'rgba(0,0,0,1)' : stroke.color
      ctx.lineWidth = stroke.eraser ? stroke.width * 5 : stroke.width
      ctx.beginPath()
      stroke.points.forEach(([x, y], index) => {
        if (index === 0) ctx.moveTo(x * rect.width, y * rect.height)
        else ctx.lineTo(x * rect.width, y * rect.height)
      })
      ctx.stroke()
    }
    ctx.globalCompositeOperation = 'source-over'
  }, [strokes])

  useEffect(() => { redraw() }, [redraw])
  useEffect(() => {
    const observer = new ResizeObserver(() => redraw())
    if (wrapRef.current) observer.observe(wrapRef.current)
    return () => observer.disconnect()
  }, [redraw])

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false
      return
    }
    const timer = window.setTimeout(async () => {
      try {
        await fetch(`/api/lessons/${lessonId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ canvas: JSON.stringify(strokes) }),
        })
        setSaved(true)
        window.setTimeout(() => setSaved(false), 1500)
      } catch {
        setSaved(false)
      }
    }, 800)
    return () => window.clearTimeout(timer)
  }, [strokes, lessonId])

  function getPoint(event: PointerEvent<HTMLCanvasElement>): [number, number] {
    const rect = event.currentTarget.getBoundingClientRect()
    return [
      Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    ]
  }

  function down(event: PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    drawingRef.current = true
    const stroke: Stroke = {
      color,
      width,
      eraser: tool === 'eraser',
      points: [getPoint(event)],
    }
    currentRef.current = stroke
    onChange([...strokes, stroke])
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current || !currentRef.current) return
    const next: Stroke = {
      ...currentRef.current,
      points: [...currentRef.current.points, getPoint(event)],
    }
    currentRef.current = next
    onChange([...strokes.slice(0, -1), next])
  }

  function up() {
    drawingRef.current = false
    currentRef.current = null
  }

  return (
    <div ref={wrapRef} className="drawing-layer">
      <canvas
        ref={canvasRef}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerLeave={up}
        aria-label="Your drawing layer"
      />
      <div className="draw-toolbar">
        <button type="button" data-on={tool === 'pen'} onClick={() => setTool('pen')} aria-label="Pen" title="Pen">✎</button>
        <button type="button" data-on={tool === 'eraser'} onClick={() => setTool('eraser')} aria-label="Eraser" title="Eraser">⌫</button>
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            className="draw-swatch"
            style={{ background: c, outline: color === c ? '2px solid white' : 'none' }}
            onClick={() => { setColor(c); setTool('pen') }}
            aria-label={`Colour ${c}`}
          />
        ))}
        <select value={width} onChange={(e) => setWidth(Number(e.target.value))} aria-label="Pen width" title="Pen width">
          <option value={2}>2</option>
          <option value={3}>3</option>
          <option value={6}>6</option>
        </select>
        <button type="button" onClick={() => onChange(strokes.slice(0, -1))} aria-label="Undo" title="Undo">↶</button>
        <button type="button" onClick={() => onChange([])} aria-label="Clear drawing" title="Clear">Clear</button>
        <span className="draw-status">{saved ? 'Saved ✓' : 'Your layer'}</span>
      </div>
    </div>
  )
}
