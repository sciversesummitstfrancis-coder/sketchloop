'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { colorOf, type Scene, type SceneElement } from '@/lib/scene'

function elementLabel(element: SceneElement): string {
  if (element.type === 'text') return element.text
  if (element.type === 'axes') return `${element.xLabel || 'x'} versus ${element.yLabel || 'y'} axes`
  if (element.type === 'dot') return 'a marked point'
  if (element.type === 'circle') return 'a circled region'
  if (element.type === 'rect') return 'a highlighted region'
  return element.type
}

function WrittenText({ element, delay }: { element: Extract<SceneElement, { type: 'text' }>; delay: string }) {
  const textRef = useRef<SVGTextElement>(null)
  const [bounds, setBounds] = useState<{ x: number; width: number }>()
  useLayoutEffect(() => {
    let active = true
    const measure = () => {
      if (!active || !textRef.current) return
      const { x, width } = textRef.current.getBBox()
      if (width > 0) setBounds({ x, width })
    }
    measure()
    void document.fonts.ready.then(measure)
    return () => { active = false }
  }, [element])

  const color = colorOf(element.fill)
  return (
    <g style={{ '--delay': delay, '--pen-travel': `${bounds?.width ?? 0}px` } as CSSProperties}>
      <text ref={textRef} x={element.x} y={element.y} fontSize={element.size} fill={color}
        textAnchor={element.anchor} fontWeight={element.weight === 'bold' ? 700 : 400} className="hand scene-text">
        {element.text}
      </text>
      {bounds && (() => {
        const top = element.y - element.size * 0.82
        const lineY = element.y + 5
        const markColor = element.markColor ? colorOf(element.markColor) : color
        const pad = 4
        return (
          <>
            {element.marks?.includes('highlight') && (
              <rect className="scene-mark scene-highlight" x={bounds.x - pad} y={top} width={bounds.width + pad * 2}
                height={element.size * 1.05} rx="4" fill="#f6df7a" fillOpacity="0.65" style={{ '--delay': delay } as CSSProperties} />
            )}
            {element.marks?.includes('underline') && (
              <line className="scene-mark scene-underline" x1={bounds.x} y1={lineY + 3} x2={bounds.x + bounds.width} y2={lineY + 3}
                stroke={markColor} strokeWidth="2" strokeLinecap="round" style={{ '--delay': delay } as CSSProperties} />
            )}
            {element.marks?.includes('strike') && (
              <line className="scene-mark scene-underline" x1={bounds.x} y1={element.y - element.size * 0.3} x2={bounds.x + bounds.width}
                y2={element.y - element.size * 0.3} stroke={markColor} strokeWidth="2" strokeLinecap="round" style={{ '--delay': delay } as CSSProperties} />
            )}
            {element.marks?.includes('circle') && (
              <ellipse className="scene-mark scene-circle" cx={bounds.x + bounds.width / 2} cy={element.y - element.size * 0.25}
                rx={bounds.width / 2 + pad * 2} ry={element.size * 0.68} fill="none" stroke={markColor} strokeWidth="2.2"
                style={{ '--delay': delay } as CSSProperties} />
            )}
            <g className="scene-pen" aria-hidden="true">
              <path d="M0 0 L3 -8 L14 -19 L19 -14 L8 -3 Z M3 -8 L8 -3"
                transform={`translate(${bounds.x} ${element.y})`}
                fill="#fff" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
            </g>
          </>
        )
      })()}
    </g>
  )
}

function Element({
  element,
  markerId,
  delay,
}: {
  element: SceneElement
  markerId: string
  delay: string
}) {
  const style = { '--delay': delay } as CSSProperties
  const markerEnd = element.type === 'line' && element.marker ? `url(#${markerId})` : undefined

  switch (element.type) {
    case 'text':
      return <WrittenText element={element} delay={delay} />
    case 'line':
      return (
        <line
          x1={element.x1}
          y1={element.y1}
          x2={element.x2}
          y2={element.y2}
          stroke={colorOf(element.color)}
          strokeWidth={element.width}
          strokeDasharray={element.dash}
          strokeLinecap="round"
          markerEnd={markerEnd}
          pathLength={1}
          className="scene-stroke"
          style={style}
        />
      )
    case 'path':
      return (
        <path
          d={element.d}
          fill={element.fill ? colorOf(element.fill) : 'none'}
          stroke={element.color ? colorOf(element.color) : 'none'}
          strokeWidth={element.width}
          strokeDasharray={element.dash}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          className="scene-stroke"
          style={style}
        />
      )
    case 'rect': {
      const highlight = element.fill === 'yellow' && !element.stroke
      return (
        <rect
          x={element.x}
          y={element.y}
          width={element.w}
          height={element.h}
          rx={highlight ? 4 : element.r}
          fill={element.fill ? colorOf(element.fill) : 'none'}
          fillOpacity={highlight ? 0.55 : 1}
          stroke={element.stroke ? colorOf(element.stroke) : 'none'}
          strokeWidth={2.5}
          className={highlight ? 'scene-highlight' : undefined}
          style={highlight ? style : undefined}
        />
      )
    }
    case 'circle':
    case 'dot':
      return (
        <circle
          cx={element.cx}
          cy={element.cy}
          r={element.r}
          fill={element.fill ? colorOf(element.fill) : 'none'}
          stroke={element.stroke ? colorOf(element.stroke) : 'none'}
          strokeWidth={element.width}
        />
      )
    case 'axes':
      return (
        <g>
          <line
            x1={element.x}
            y1={element.y + element.h}
            x2={element.x + element.w + 14}
            y2={element.y + element.h}
            stroke={colorOf('ink')}
            strokeWidth={2.5}
            markerEnd={`url(#${markerId})`}
          />
          <line
            x1={element.x}
            y1={element.y + element.h}
            x2={element.x}
            y2={element.y - 10}
            stroke={colorOf('ink')}
            strokeWidth={2.5}
            markerEnd={`url(#${markerId})`}
          />
          {element.xLabel && (
            <text x={element.x + element.w + 18} y={element.y + element.h + 6} fontSize={18} className="hand" fill={colorOf('ink')}>{element.xLabel}</text>
          )}
          {element.yLabel && (
            <text x={element.x - 8} y={element.y - 14} fontSize={18} className="hand" fill={colorOf('ink')}>{element.yLabel}</text>
          )}
        </g>
      )
    case 'curve':
      return (
        <polyline
          points={element.points.map(([x, y]) => `${x},${y}`).join(' ')}
          fill="none"
          stroke={colorOf(element.color)}
          strokeWidth={element.width}
          strokeDasharray={element.dash}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          className="scene-stroke"
          style={style}
        />
      )
  }
}

export function SceneBoard({
  scene,
  showCaptions = true,
  showReplay = true,
  compact = false,
  overlay,
  visibleSteps,
  paused = false,
  animationSpeed = 1,
  fillHeight = false,
  onElementClick,
  loading = false,
  illustration,
  boardImage,
}: {
  scene: Scene | null | undefined
  showCaptions?: boolean
  showReplay?: boolean
  compact?: boolean
  overlay?: ReactNode
  visibleSteps?: number
  paused?: boolean
  animationSpeed?: number
  fillHeight?: boolean
  onElementClick?: (label: string) => void
  loading?: boolean
  illustration?: import('@/lib/illustrations').BoardIllustration | null
  boardImage?: string | null
}) {
  const rawId = useId().replace(/:/g, '')
  const markerId = `arrow-${rawId}`
  const [round, setRound] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [inspect, setInspect] = useState(false)

  useEffect(() => {
    setZoom(1)
    setInspect(false)
  }, [scene?.title, scene?.steps.length])

  if (loading) {
    return (
      <div className="board">
        <div className="board-head"><span className="board-title hand">The tutor is drawing…</span></div>
        <div className="board-body"><div className="board-skeleton" aria-hidden="true">
          <span /><span /><span /><span /><span />
        </div></div>
      </div>
    )
  }

  if (!scene || scene.steps.length === 0) {
    return <div className="board"><div className="board-body" style={{ padding: 24, color: 'var(--ink-3)' }}>The tutor will draw here…</div></div>
  }

  const shownSteps = visibleSteps === undefined ? scene.steps : scene.steps.slice(0, Math.max(0, visibleSteps))
  let nextMark = 0

  return (
    <div className="board" data-inspect={inspect ? 'true' : 'false'}>
      <div className="board-head">
        <span className="board-title hand">{scene.title || 'The board'}</span>
        {onElementClick && (
          <button type="button" className="link-btn" data-on={inspect}
            onClick={() => setInspect((v) => !v)} aria-pressed={inspect} title="Tap a label to ask the tutor about it">
            {inspect ? '✓ Tap a part' : 'Tap to ask'}
          </button>
        )}
        <div className="board-zoom-controls" role="group" aria-label="Board zoom">
          <button type="button" onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))} aria-label="Zoom out" title="Zoom out">−</button>
          <button type="button" className="board-zoom-level" onClick={() => setZoom(1)} aria-label="Reset zoom to 100%" title="Reset zoom">{Math.round(zoom * 100)}%</button>
          <button type="button" onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))} aria-label="Zoom in" title="Zoom in">+</button>
        </div>
        {showReplay && (
          <button type="button" className="link-btn" onClick={() => setRound((n) => n + 1)} aria-label="Replay drawing">
            ↺ Replay
          </button>
        )}
      </div>
      <div className="board-body" style={{ position: 'relative' }}>
        <div className="board-zoom" style={{ width: `${zoom * 100}%`, ...(fillHeight ? { height: `${zoom * 100}%` } : {}) }}>
          {/* keep the drawing layer aligned with the magnified board */}
          <svg key={round} viewBox="0 0 800 500" role="img" aria-label={scene.title || 'Whiteboard drawing'}
            data-paused={paused ? 'true' : 'false'} style={{ '--anim-speed': animationSpeed } as CSSProperties}>
            <defs>
              <marker id={markerId} markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto" markerUnits="userSpaceOnUse">
                <path d="M0 0 L12 6 L0 12 z" fill="context-stroke" />
              </marker>
            </defs>
            {shownSteps.map((step, index) => {
              if (visibleSteps !== undefined) nextMark = 0
              const delay = `${nextMark / animationSpeed}s`
              return (
                <g key={`${step.id}-${index}`} className="scene-step" style={{ '--delay': delay } as CSSProperties}>
                  {step.elements.map((element, i) => {
                    const markDelay = `${nextMark / animationSpeed}s`
                    nextMark += element.type === 'text' ? 0.75 : 0.12
                    return (
                      <g key={i} role={inspect && onElementClick ? 'button' : undefined} tabIndex={inspect && onElementClick ? 0 : undefined}
                        aria-label={inspect && onElementClick ? `Ask about ${elementLabel(element)}` : undefined}
                        onClick={inspect ? () => onElementClick?.(elementLabel(element)) : undefined}
                        onKeyDown={inspect ? (event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            onElementClick?.(elementLabel(element))
                          }
                        } : undefined}
                        className={inspect ? 'scene-hit' : undefined}>
                        <Element element={element} markerId={markerId} delay={markDelay} />
                      </g>
                    )
                  })}
                </g>
              )
            })}
            {illustration && !boardImage && (visibleSteps === undefined || visibleSteps >= illustration.afterStep) && (
              <image x={illustration.x} y={illustration.y} width={illustration.w} height={illustration.h}
                preserveAspectRatio="xMidYMid slice" pointerEvents="none"
                href={`/api/illustration?prompt=${encodeURIComponent(illustration.prompt)}`} />
            )}
            {boardImage && (
              <image x={60} y={150} width={330} height={210} preserveAspectRatio="xMidYMid meet" pointerEvents="none"
                href={boardImage} />
            )}
          </svg>
          {overlay && <div className="board-overlay">{overlay}</div>}
        </div>
      </div>
      <div className="board-step-text" aria-label="Board explanation">
        {shownSteps.map((step, i) => (
          <p key={i}>{step.explanation || step.caption || `Step ${i + 1}`}</p>
        ))}
      </div>
      {showCaptions && !compact && (
        <ol className="board-captions">
          {shownSteps.map((step, i) => (
            <li key={i} style={{ '--delay': `${i * 0.35}s` } as CSSProperties}>{step.caption ?? `Step ${i + 1}`}</li>
          ))}
        </ol>
      )}
    </div>
  )
}
