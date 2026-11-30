import { describe, expect, it } from 'vitest'
import { buildTeachingScene, mergeTeachingScene } from '../src/lib/ai/teaching-scene'
import { parseScene } from '../src/lib/scene'
import { findTopicScene } from '../src/lib/ai/topic-scenes'

const narration =
  'Rayleigh scattering is the scattering of light by particles smaller than its wavelength. Blue light has a shorter wavelength and scatters more strongly. At sunset, light travels through more air, so red remains. Check the path length before applying the rule.'

describe('teaching board', () => {
  it('always includes a definition, key points, a trap and a takeaway', () => {
    const scene = buildTeachingScene('Why is the sky blue?', narration)
    expect(parseScene(scene)).not.toBeNull()
    const captions = scene.steps.map((step) => step.caption ?? '')
    expect(captions.join(' ')).toMatch(/Definition/)
    expect(captions.join(' ')).toMatch(/Key points/)
    expect(captions.join(' ')).toMatch(/Watch out/)
    expect(captions.join(' ')).toMatch(/takeaway/i)
    const circles = scene.steps.flatMap((step) => step.elements).filter((element) => element.type === 'circle')
    expect(circles.length).toBeGreaterThanOrEqual(4)
  })

  it('uses real subject diagrams for known topics', () => {
    const sky = findTopicScene('Why is the sky blue?')
    expect(sky).not.toBeNull()
    expect(parseScene(sky)).not.toBeNull()
    const text = sky!.steps.flatMap((step) => step.elements).filter((e) => e.type === 'text')
    expect(text.some((e) => 'text' in e && /650 nm/.test(e.text))).toBe(true)
    expect(text.some((e) => 'text' in e && /450 nm/.test(e.text))).toBe(true)
    expect(findTopicScene('Nernst equation')).not.toBeNull()
  })

  it('merges a model diagram with the teaching steps and caps at eight steps', () => {
    const model = buildTeachingScene('Topic', narration)
    const merged = mergeTeachingScene(model, 'Topic', narration)
    expect(merged.steps.length).toBeLessThanOrEqual(8)
    expect(parseScene(merged)).not.toBeNull()
  })
})
