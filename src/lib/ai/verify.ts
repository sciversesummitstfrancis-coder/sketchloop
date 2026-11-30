import type { Scene } from '../scene'

/** A short diagram can still teach the turn, even below the opening-board quota. */
export function hasPartialDiagram(scene: Scene | null): boolean {
  if (!scene) return false
  const elements = scene.steps.flatMap((step) => step.elements)
  const hasGeometry = elements.some((element) => {
    switch (element.type) {
      case 'text': return false
      case 'line': return element.x1 !== element.x2 || element.y1 !== element.y2
      case 'curve': return element.points.some(([x, y]) => x !== element.points[0]?.[0] || y !== element.points[0]?.[1])
      case 'path': return Boolean(element.color || element.fill) && /^\s*m/i.test(element.d) && /[lqc]/i.test(element.d)
      case 'rect':
      case 'circle':
      case 'dot': return Boolean(element.fill || element.stroke)
      case 'axes': return true
    }
  })
  const hasLabels = elements.some((element) =>
    (element.type === 'text' && element.text.trim().length > 0)
    || (element.type === 'axes' && Boolean(element.xLabel?.trim() || element.yLabel?.trim())),
  )
  return hasGeometry && (hasLabels || scene.steps.some((step) => Boolean(step.caption?.trim() || step.explanation?.trim())))
}

export function isSparseScene(scene: Scene | null, allowCompact = false): boolean {
  if (!scene) return true
  if (allowCompact && scene.steps.length <= 2) {
    return !scene.steps.some((step) =>
      step.elements.some((element) => element.type !== 'text' || element.text.trim().length > 0),
    )
  }
  const steps = scene.steps.filter((step) => step.elements.length > 0)
  return steps.length < 3 || steps.reduce((total, step) => total + step.elements.length, 0) < 9
}

export function verifyBoard(scene: Scene | null): string[] {
  if (!scene) return []
  const text = scene.steps.flatMap((step) => step.elements.flatMap((el) => el.type === 'text' ? [el.text] : [])).join(' ')
  const issues: string[] = []
  const equation = /(-?\d+(?:\.\d+)?)\s*([+\-*/×÷])\s*(-?\d+(?:\.\d+)?)\s*=\s*(-?\d+(?:\.\d+)?)/g
  for (const match of text.matchAll(equation)) {
    const a = Number(match[1]), b = Number(match[3]), shown = Number(match[4])
    const op = match[2] === '×' ? '*' : match[2] === '÷' ? '/' : match[2]
    const expected = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : b === 0 ? NaN : a / b
    if (!Number.isFinite(expected) || Math.abs(expected - shown) > Math.max(0.01, Math.abs(expected) * 0.005)) {
      issues.push(`${match[0]}: expected about ${Number.isFinite(expected) ? expected.toFixed(3) : 'an undefined value'}`)
    }
  }
  return issues.slice(0, 3)
}
