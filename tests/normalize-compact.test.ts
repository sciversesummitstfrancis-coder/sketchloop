import { describe, expect, it } from 'vitest'
import { normalizeTurn } from '../src/lib/ai/normalize'

describe('compact tutor boards', () => {
  it.each([1, 2])('keeps a valid %i-step simplification', (count) => {
    const steps = Array.from({ length: count }, (_, index) => ({
      id: `simple-${index}`,
      elements: [{ type: 'text', x: 80, y: 80 + index * 40, text: 'Blue light scatters more.' }],
    }))
    const turn = normalizeTurn(JSON.stringify({ scene: { title: 'Short version', steps } }), 'Why is the sky blue?', 0, true)

    expect(turn.usedFallback).toBe(false)
    expect(turn.scene?.title).toBe('Short version')
    expect(turn.scene?.steps.map((step) => step.id)).toEqual(steps.map((step) => step.id))
  })

  it('falls back on a compact response without visible content', () => {
    const raw = JSON.stringify({ steps: [{ elements: [{ type: 'text', x: 80, y: 80, text: ' ' }] }] })
    expect(normalizeTurn(raw, 'Why is the sky blue?', 1, true).usedFallback).toBe(true)
  })
})
