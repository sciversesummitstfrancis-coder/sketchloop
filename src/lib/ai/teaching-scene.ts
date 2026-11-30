import type { Scene, SceneStep } from '../scene'
import { findTopicScene } from './topic-scenes'

const clean = (value: string, max: number) => value.replace(/\s+/g, ' ').trim().slice(0, max)

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((part) => clean(part, 82))
    .filter((part) => part.length > 18)
}

/** A dependable teaching board: definition, circled key points, trap and takeaway. */
export function buildTeachingScene(topic: string, narration: string): Scene {
  const parts = sentences(narration)
  const title = clean(topic, 52)
  const definition = parts[0] ?? `${title} — the core idea we are learning.`
  const fallbackPoints = [
    `Start with the meaning of ${title}.`,
    'Work through one small example.',
    'Check your answer against the original question.',
  ]
  const keyPoints = [...parts.slice(1, 4), ...fallbackPoints].slice(0, 3).map((p) => clean(p, 64))

  const definitionStep: SceneStep = {
    id: 'def',
    caption: `Definition — ${title}`,
    elements: [
      { type: 'rect', x: 50, y: 58, w: 700, h: 96, fill: 'paper', stroke: 'blue', r: 12 },
      { type: 'text', x: 74, y: 88, text: 'DEFINITION', size: 17, fill: 'blue', anchor: 'start', weight: 'bold' },
      { type: 'text', x: 74, y: 125, text: definition, size: 22, fill: 'ink', anchor: 'start', weight: 'normal' },
      { type: 'rect', x: 70, y: 134, w: Math.min(definition.length * 8, 660), h: 7, fill: 'yellow', stroke: undefined, r: 3 },
    ],
  }

  const keyPointElements: SceneStep['elements'] = []
  keyPoints.forEach((point, index) => {
    const y = 180 + index * 62
    keyPointElements.push(
      { type: 'circle', cx: 100, cy: y, r: 16, fill: 'yellow', stroke: 'ink', width: 2.5 },
      { type: 'text', x: 100, y: y + 6, text: String(index + 1), size: 20, fill: 'ink', anchor: 'middle', weight: 'bold' },
      { type: 'text', x: 132, y: y + 6, text: point, size: 21, fill: 'ink', anchor: 'start', weight: 'normal' },
      { type: 'line', x1: 132, y1: y + 15, x2: 748, y2: y + 15, color: 'graphite', width: 1, dash: '4 4', marker: false },
    )
  })
  const keyPointStep: SceneStep = {
    id: 'keys',
    caption: 'Key points, one at a time',
    elements: keyPointElements,
  }

  const trapStep: SceneStep = {
    id: 'trap',
    caption: 'Watch out — the classic trap',
    elements: [
      { type: 'rect', x: 50, y: 362, w: 700, h: 74, fill: 'paper', stroke: 'red', r: 12 },
      { type: 'text', x: 76, y: 388, text: 'WATCH OUT', size: 17, fill: 'red', anchor: 'start', weight: 'bold' },
      { type: 'text', x: 76, y: 420, text: 'Check the condition before applying the rule.', size: 20, fill: 'ink', anchor: 'start', weight: 'normal' },
      { type: 'circle', cx: 718, cy: 400, r: 24, fill: undefined, stroke: 'red', width: 3 },
    ],
  }

  const takeawayStep: SceneStep = {
    id: 'takeaway',
    caption: 'The takeaway',
    elements: [
      { type: 'text', x: 70, y: 462, text: 'Takeaway', size: 22, fill: 'green', anchor: 'start', weight: 'bold' },
      { type: 'text', x: 190, y: 462, text: clean(parts.at(-1) ?? `Now try ${title} on your own.`, 68), size: 20, fill: 'ink', anchor: 'start', weight: 'normal' },
      { type: 'line', x1: 68, y1: 476, x2: 730, y2: 476, color: 'green', width: 3, marker: false },
    ],
  }

  return {
    title,
    steps: [definitionStep, keyPointStep, trapStep, takeawayStep],
  }
}

function buildTurnNotes(narration: string): Scene {
  const text = narration.replace(/\s+/g, ' ').trim()
  const lines = text.match(/.{1,60}(?:\s+|$)|.{1,60}/gu) ?? []
  const visibleLines = lines.slice(0, 10).map((line) => line.trim())
  if (lines.length > visibleLines.length) visibleLines[9] += '…'
  return {
    title: 'Tutor notes — no diagram',
    steps: [{
      id: 'turn-notes',
      caption: 'Tutor notes — no diagram',
      elements: [
        { type: 'text', x: 50, y: 65, text: 'Tutor notes — no diagram', size: 24, fill: 'blue', anchor: 'start', weight: 'bold' },
        ...(visibleLines.length ? visibleLines : ['No board was generated for this reply.']).map((line, index): SceneStep['elements'][number] => ({
          type: 'text', x: 50, y: 110 + index * 34, text: line, size: 18, fill: 'ink', anchor: 'start', weight: 'normal',
        })),
      ],
    }],
  }
}

/** Use curated boards for openings and turn-specific notes when a follow-up has no usable scene. */
export function mergeTeachingScene(model: Scene | null, topic: string, narration: string, turnIndex = 0): Scene {
  if (turnIndex === 0) {
    const curated = findTopicScene(topic)
    if (curated) return curated
  }
  if (model?.steps.some((step) => step.elements.length > 0)) return model
  return turnIndex > 0 ? buildTurnNotes(narration) : buildTeachingScene(topic, narration)
}
