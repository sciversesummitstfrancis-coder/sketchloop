import { describe, expect, it } from 'vitest'
import { parseScene, parseSceneLenient } from '../src/lib/scene'
import { normalizeTurn } from '../src/lib/ai/normalize'

/**
 * The SCENE_SCHEMA handed to the model spells "no colour"/"no dash" as JSON
 * null (e.g. path fill/dash, curve dash, dot stroke). A generated diagram that
 * follows those examples must not be thrown away for using null optionals.
 */
const promptShapedScene = {
  title: 'Projectile path',
  steps: [
    {
      id: 's1',
      caption: 'Draw the arc',
      elements: [
        { type: 'path', d: 'M10 200 Q100 40 200 200', color: 'red', width: 3, fill: null, dash: null },
        { type: 'curve', points: [[10, 200], [100, 80], [200, 200]], color: 'blue', width: 3, dash: null },
        { type: 'dot', cx: 200, cy: 200, r: 6, fill: 'blue', stroke: null, width: 2.5 },
        { type: 'text', x: 100, y: 30, text: 'Trajectory' },
      ],
    },
  ],
}

describe('null optional fields in generated scenes', () => {
  it('keeps prompt-shaped geometry and treats null as absent, not as a colour', () => {
    const scene = parseScene(promptShapedScene)
    expect(scene).not.toBeNull()
    const elements = scene!.steps[0]!.elements
    expect(elements.map((element) => element.type)).toEqual(['path', 'curve', 'dot', 'text'])
    const path = elements.find((element) => element.type === 'path')
    const curve = elements.find((element) => element.type === 'curve')
    const dot = elements.find((element) => element.type === 'dot')
    if (path?.type !== 'path' || curve?.type !== 'curve' || dot?.type !== 'dot') throw new Error('geometry was dropped')
    expect(path).toMatchObject({ color: 'red', d: 'M10 200 Q100 40 200 200' })
    expect(path.fill).toBeUndefined()
    expect(path.dash).toBeUndefined()
    expect(curve.dash).toBeUndefined()
    expect(dot.stroke).toBeUndefined()
    expect(parseSceneLenient(promptShapedScene)).toEqual(scene)
  })

  it('keeps the drawn diagram instead of falling back to notes on a follow-up turn', () => {
    const turn = normalizeTurn(
      JSON.stringify({ scene: promptShapedScene, narration: 'The arc is a parabola.' }),
      'Projectiles',
      1,
    )
    expect(turn.usedFallback).toBe(false)
    expect(turn.scene?.title).toBe('Projectile path')
    expect(turn.scene?.steps[0]?.elements.map((element) => element.type)).toEqual(['path', 'curve', 'dot', 'text'])
  })

  it('still falls back when the model produces only text and a degenerate line', () => {
    const textOnly = {
      title: 'No diagram',
      steps: [{
        id: 's1',
        elements: [
          { type: 'text', x: 10, y: 20, text: 'Placeholder', fill: null },
          { type: 'line', x1: 10, y1: 20, x2: 10, y2: 20, color: null, dash: null },
        ],
      }],
    }
    const turn = normalizeTurn(JSON.stringify({ scene: textOnly, narration: 'Some words.' }), 'Projectiles', 1)
    expect(turn.usedFallback).toBe(true)
    expect(turn.scene?.title).toContain('no diagram')
    const elements = turn.scene!.steps.flatMap((step) => step.elements)
    expect(elements.every((element) => element.type === 'text')).toBe(true)
  })

  it('still rejects unsafe colours and malformed dash values', () => {
    const unsafe = {
      steps: [{
        id: 's1',
        elements: [
          { type: 'path', d: 'M0 0 L1 1', fill: 'javascript:alert(1)' },
          { type: 'line', x1: 0, y1: 0, x2: 1, y2: 1, dash: '6 5" onload="x' },
        ],
      }],
    }
    expect(parseScene(unsafe)).toBeNull()
    expect(parseSceneLenient(unsafe)).toBeNull()
  })
})
