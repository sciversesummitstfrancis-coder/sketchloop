import { describe, expect, it } from 'vitest'
import { normalizeTurn } from '../src/lib/ai/normalize'
import { parseScene } from '../src/lib/scene'

const topic = 'Explain the Nernst equation for a magnesium-copper cell'
const correction = 'The salt bridge carries ions, not electrons. Electrons move through the external wire.'
const continuation = 'Increasing the copper ion concentration lowers Q and raises the cell voltage.'

describe('generated follow-up boards', () => {
  it('keeps a labeled salt-bridge diagram after dropping an unsupported primitive', () => {
    const turn = normalizeTurn(JSON.stringify({
      narration: correction,
      scene: {
        title: 'Ion flow through the salt bridge',
        steps: [{
          id: 'ion-flow',
          elements: [
            { type: 'arrow', from: [150, 150], to: [300, 150] },
            { type: 'line', x1: 150, y1: 150, x2: 300, y2: 150, marker: true },
            { type: 'text', x: 150, y: 120, text: 'Anions toward the anode' },
          ],
        }],
      },
    }), topic, 1)

    expect(turn.usedFallback).toBe(false)
    expect(turn.narration).toBe(correction)
    expect(turn.scene?.title).toBe('Ion flow through the salt bridge')
    expect(turn.scene?.steps[0]?.elements.map((element) => element.type)).toEqual(['line', 'text'])
  })

  it('shows different notes for the correction and continuation when their diagrams are unusable', () => {
    const turns = [correction, continuation].map((narration, index) => normalizeTurn(JSON.stringify({
      narration,
      scene: index === 0 ? { steps: [{ elements: [
        { type: 'text', x: 100, y: 100, text: 'Placeholder' },
        { type: 'line', x1: 100, y1: 150, x2: 100, y2: 150 },
      ] }] } : undefined,
    }), topic, index + 1))

    turns.forEach((turn, index) => {
      expect(turn.usedFallback).toBe(true)
      expect(parseScene(turn.scene)).not.toBeNull()
      expect(turn.scene?.title).toContain('no diagram')
      const elements = turn.scene!.steps.flatMap((step) => step.elements)
      expect(elements.every((element) => element.type === 'text')).toBe(true)
      expect(elements.flatMap((element) => element.type === 'text' ? [element.text] : []).slice(1).join(' '))
        .toBe([correction, continuation][index])
    })
  })
})
