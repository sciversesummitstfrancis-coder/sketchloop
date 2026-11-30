import { describe, expect, it } from 'vitest'
import { parseScene, parseSceneLenient } from '../src/lib/scene'

describe('scene schema', () => {
  it('accepts a valid scene and applies defaults', () => {
    const scene = parseScene({
      title: 'Test',
      steps: [
        {
          id: 's1',
          caption: 'First',
          elements: [{ type: 'line', x1: 0, y1: 0, x2: 100, y2: 100 }],
        },
      ],
    })
    expect(scene).not.toBeNull()
    expect(scene?.steps[0]?.elements[0]).toMatchObject({
      type: 'line',
      width: 2.5,
      marker: false,
    })
    expect(
      parseScene({
        steps: [{ id: 's1', elements: [{ type: 'text', x: 0, y: 0, text: 'hi', anchor: 'center' }] }],
      })?.steps[0]?.elements[0],
    ).toMatchObject({ type: 'text', anchor: 'middle' })
  })

  it('rejects unknown element types and injected markup', () => {
    expect(
      parseScene({
        steps: [{ id: 'x', elements: [{ type: 'script', src: 'https://evil.example' }] }],
      }),
    ).toBeNull()
    expect(
      parseScene({
        steps: [
          {
            id: 'x',
            elements: [{ type: 'text', x: 0, y: 0, text: '<img src=x onerror=alert(1)>' }],
          },
        ],
      })?.steps[0]?.elements[0]?.type,
    ).toBe('text')
  })

  it('recovers valid elements from a partly malformed scene', () => {
    const scene = parseSceneLenient({
      title: 'Real diagram',
      steps: [
        {
          id: 's1',
          caption: 'Step one',
          elements: [
            { type: 'text', x: 10, y: 20, text: 'Sun', anchor: 'center' },
            { type: 'unknown', foo: 1 },
          ],
        },
      ],
    })
    expect(scene?.steps[0]?.elements).toHaveLength(1)
    expect(scene?.steps[0]?.elements[0]).toMatchObject({ type: 'text', anchor: 'middle' })
  })

  it('rejects unsafe path data and too many steps', () => {
    expect(
      parseScene({
        steps: [{ id: 'x', elements: [{ type: 'path', d: 'M0 0 L10 10" onload="evil' }] }],
      }),
    ).toBeNull()
    expect(
      parseScene({
        steps: Array.from({ length: 9 }, () => ({ id: 'x', elements: [] })),
      }),
    ).toBeNull()
  })
})
