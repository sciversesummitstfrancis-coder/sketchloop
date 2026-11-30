import { z } from 'zod'

/**
 * A deliberately small, safe drawing language. The model never returns HTML or
 * JavaScript - only these constrained primitives, which the board renders as SVG.
 */
export const PALETTE: Record<string, string> = {
  ink: '#16223B',
  graphite: '#58647D',
  muted: '#97A2BA',
  blue: '#0085CF',
  red: '#C73C3C',
  green: '#2E8B57',
  yellow: '#FFD24D',
  paper: '#F7F9FC',
  white: '#FFFFFF',
}

const Color = z
  .string()
  .max(32)
  .regex(/^(#[0-9a-fA-F]{3,8}|ink|graphite|muted|blue|red|green|yellow|paper|white)$/)
  .default('ink')

/**
 * Scene examples given to the model spell "no colour"/"no dash" as JSON null.
 * Accept null as an omitted optional field so a drawn path or curve is not
 * discarded just because it followed that example verbatim. Null maps to
 * undefined (not the colour default), so an unfilled path stays unfilled.
 */
const dropNull = z.null().transform((): undefined => undefined)
const OptionalColor = z.union([Color.optional(), dropNull])
const OptionalDash = z.union([z.string().max(20).regex(/^[\d ]+$/).optional(), dropNull])

const N = z.number().finite().min(-1200).max(1200)

const TextEl = z.object({
  type: z.literal('text'),
  x: N,
  y: N,
  text: z.string().max(120),
  size: z.number().min(8).max(64).default(20),
  fill: OptionalColor,
  anchor: z
    .enum(['start', 'middle', 'end', 'center'])
    .default('start')
    .transform((value) => (value === 'center' ? 'middle' : value)),
  weight: z.enum(['normal', 'bold']).default('normal'),
  marks: z.array(z.enum(['highlight', 'underline', 'strike', 'circle'])).max(4).optional(),
  markColor: OptionalColor,
})

const LineEl = z.object({
  type: z.literal('line'),
  x1: N,
  y1: N,
  x2: N,
  y2: N,
  color: OptionalColor,
  width: z.number().min(0.5).max(12).default(2.5),
  dash: OptionalDash,
  marker: z.boolean().default(false),
})

const PathEl = z.object({
  type: z.literal('path'),
  d: z
    .string()
    .min(2)
    .max(600)
    .regex(/^[MLQCZmlqcz0-9 ,\-.+eE]+$/),
  color: OptionalColor,
  width: z.number().min(0.5).max(12).default(2.5),
  fill: OptionalColor,
  dash: OptionalDash,
})

const RectEl = z.object({
  type: z.literal('rect'),
  x: N,
  y: N,
  w: z.number().min(1).max(1200),
  h: z.number().min(1).max(1200),
  fill: OptionalColor,
  stroke: OptionalColor,
  r: z.number().min(0).max(80).default(0),
})

const CircleEl = z.object({
  type: z.literal('circle'),
  cx: N,
  cy: N,
  r: z.number().min(0.5).max(600),
  fill: OptionalColor,
  stroke: OptionalColor,
  width: z.number().min(0.5).max(12).default(2.5),
})

const DotEl = CircleEl.extend({ type: z.literal('dot') })

const AxesEl = z.object({
  type: z.literal('axes'),
  x: N,
  y: N,
  w: z.number().min(20).max(1000),
  h: z.number().min(20).max(1000),
  xLabel: z.string().max(30).optional(),
  yLabel: z.string().max(30).optional(),
})

const CurveEl = z.object({
  type: z.literal('curve'),
  points: z.array(z.tuple([N, N])).min(2).max(40),
  color: OptionalColor,
  width: z.number().min(0.5).max(12).default(2.5),
  dash: OptionalDash,
})

export const SceneElement = z.discriminatedUnion('type', [
  TextEl,
  LineEl,
  PathEl,
  RectEl,
  CircleEl,
  DotEl,
  AxesEl,
  CurveEl,
])

const Step = z.object({
  id: z.string().max(32).default('step'),
  caption: z.string().max(180).optional(),
  explanation: z.string().max(700).optional(),
  elements: z.array(SceneElement).max(40).default([]),
})

export const Scene = z.object({
  title: z.string().max(90).optional(),
  steps: z.array(Step).min(1).max(8),
})

export type Scene = z.infer<typeof Scene>
export type SceneElement = z.infer<typeof SceneElement>
export type SceneStep = z.infer<typeof Step>

export function parseScene(raw: unknown): Scene | null {
  const result = Scene.safeParse(raw)
  return result.success ? result.data : null
}

/**
 * Keep as much of a model-drawn scene as possible. A single invalid element
 * should not throw away the whole diagram and replace it with a placeholder.
 */
export function parseSceneLenient(raw: unknown): Scene | null {
  if (!raw || typeof raw !== 'object') return null
  const source = raw as Record<string, unknown>
  const rawSteps = Array.isArray(source.steps) ? source.steps.slice(0, 8) : []
  const steps: SceneStep[] = []

  for (const item of rawSteps) {
    if (!item || typeof item !== 'object') continue
    const step = item as Record<string, unknown>
    const rawElements = Array.isArray(step.elements) ? step.elements.slice(0, 40) : []
    const elements: SceneElement[] = []

    for (const item2 of rawElements) {
      if (!item2 || typeof item2 !== 'object') continue
      const element = { ...(item2 as Record<string, unknown>) }
      if (element.type === 'text') {
        if (element.anchor === 'center') element.anchor = 'middle'
        if (typeof element.text === 'string') element.text = element.text.slice(0, 120)
      }
      if (element.type === 'path' && typeof element.d === 'string') {
        element.d = element.d.replace(/[^MLQCZmlqcz0-9 ,\-.+eE]/g, '').slice(0, 600)
      }
      if (element.type === 'curve' && Array.isArray(element.points)) {
        element.points = (element.points as unknown[]).slice(0, 40)
      }
      const parsed = SceneElement.safeParse(element)
      if (parsed.success) elements.push(parsed.data)
    }

    if (elements.length === 0) continue
    steps.push({
      id: typeof step.id === 'string' ? step.id.slice(0, 32) : `s${steps.length + 1}`,
      caption: typeof step.caption === 'string' ? step.caption.slice(0, 180) : undefined,
      explanation: typeof step.explanation === 'string' ? step.explanation.slice(0, 700) : undefined,
      elements,
    })
  }

  if (steps.length === 0) return null
  return {
    title: typeof source.title === 'string' ? source.title.slice(0, 90) : undefined,
    steps,
  }
}

export function colorOf(value: string | undefined, fallback = 'ink'): string {
  if (!value) return PALETTE[fallback] ?? '#16223B'
  return PALETTE[value] ?? value
}
