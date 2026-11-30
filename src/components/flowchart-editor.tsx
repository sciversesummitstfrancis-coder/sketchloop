'use client'

import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { buildFlowchart, type Flowchart } from '@/lib/flowchart'

const VIEW_W = 800
const VIEW_H = 520

export function FlowchartEditor({ lessonId, title, sections }: {
  lessonId: string
  title: string
  sections: { title: string; steps: { caption?: string }[] }[]
}) {
  const key = `sketchloop:flow:${lessonId}`
  const svgRef = useRef<SVGSVGElement>(null)
  const dragRef = useRef<{ id: string; startX: number; startY: number; originX: number; originY: number } | null>(null)
  const [flow, setFlow] = useState<Flowchart>({ nodes: [], edges: [] })
  const [selected, setSelected] = useState<string | null>(null)
  const [connectFrom, setConnectFrom] = useState<string | null>(null)
  const [connectMode, setConnectMode] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed && Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
          setFlow(parsed)
          return
        }
      }
    } catch {
      setStatus('The saved flowchart could not be loaded.')
    }
    setFlow(buildFlowchart(title, sections))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  function save(next: Flowchart) {
    setFlow(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      setStatus('Saved on this browser')
    } catch {
      setStatus('Local save unavailable.')
    }
  }

  function scale() {
    const rect = svgRef.current?.getBoundingClientRect()
    return rect && rect.width ? VIEW_W / rect.width : 1
  }

  function down(event: PointerEvent<SVGGElement>, id: string, x: number, y: number) {
    if (connectMode) {
      if (!connectFrom) { setConnectFrom(id); setStatus('Now click the node this connects to.') }
      else if (connectFrom !== id) {
        save({ ...flow, edges: [...flow.edges, { from: connectFrom, to: id }] })
        setConnectFrom(null)
        setConnectMode(false)
      }
      return
    }
    setSelected(id)
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { id, startX: event.clientX, startY: event.clientY, originX: x, originY: y }
  }

  function move(event: PointerEvent<SVGGElement>) {
    const drag = dragRef.current
    if (!drag) return
    const factor = scale()
    const x = Math.max(0, Math.min(VIEW_W - 180, drag.originX + (event.clientX - drag.startX) * factor))
    const y = Math.max(0, Math.min(VIEW_H - 60, drag.originY + (event.clientY - drag.startY) * factor))
    setFlow({
      ...flow,
      nodes: flow.nodes.map((node) => node.id === drag.id ? { ...node, x, y } : node),
    })
  }

  function up() {
    if (dragRef.current) save(flow)
    dragRef.current = null
  }

  const byId = new Map(flow.nodes.map((node) => [node.id, node]))

  return (
    <div className="panel-body">
      <div className="notes-actions" role="group" aria-label="Flowchart tools">
        <button type="button" onClick={() => setConnectMode((v) => !v)} aria-pressed={connectMode}>{connectMode ? 'Cancel connection' : 'Connect nodes'}</button>
        <button type="button" onClick={() => {
          const id = `n${Date.now()}`
          save({ ...flow, nodes: [...flow.nodes, { id, label: 'New step', x: 340, y: 320, w: 175, h: 50 }] })
        }}>Add step</button>
        <button type="button" disabled={!selected} onClick={() => {
          if (!selected) return
          save({ nodes: flow.nodes.filter((n) => n.id !== selected), edges: flow.edges.filter((e) => e.from !== selected && e.to !== selected) })
          setSelected(null)
        }}>Delete selected</button>
        <button type="button" onClick={() => save(buildFlowchart(title, sections))}>Make flowchart</button>
      </div>
      {status && <p className="hint" role="status">{status}</p>}
      <label className="hint">Selected step <input aria-label="Selected step label" disabled={!selected}
        value={flow.nodes.find((n) => n.id === selected)?.label ?? ''}
        onChange={(e) => selected && save({ ...flow, nodes: flow.nodes.map((n) => n.id === selected ? { ...n, label: e.target.value } : n) })} /></label>
      <svg ref={svgRef} className="flowchart-svg" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label="Lesson flowchart">
        <defs>
          <marker id="flow-arrow" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill="#5b6478" />
          </marker>
        </defs>
        {flow.edges.map((edge, i) => {
          const from = byId.get(edge.from), to = byId.get(edge.to)
          if (!from || !to) return null
          const x1 = from.x + from.w / 2, y1 = from.y + from.h
          const x2 = to.x + to.w / 2, y2 = to.y
          const mid = (y1 + y2) / 2
          return <path key={i} d={`M${x1} ${y1} C${x1} ${mid} ${x2} ${mid} ${x2} ${y2}`}
            fill="none" stroke="#5b6478" strokeWidth="2" markerEnd="url(#flow-arrow)" />
        })}
        {flow.nodes.map((node) => (
          <g key={node.id} onPointerDown={(e) => down(e, node.id, node.x, node.y)} onPointerMove={move}
            onPointerUp={up} onPointerCancel={up} className="flowchart-node"
            data-selected={selected === node.id} data-source={connectFrom === node.id}>
            <rect x={node.x} y={node.y} width={node.w} height={node.h} rx="10" />
            <text x={node.x + node.w / 2} y={node.y + node.h / 2 + 5} textAnchor="middle">{node.label.slice(0, 38)}</text>
          </g>
        ))}
      </svg>
      <p className="hint">Drag steps to rearrange. Use Connect nodes to draw arrows (click source, then target).</p>
    </div>
  )
}
