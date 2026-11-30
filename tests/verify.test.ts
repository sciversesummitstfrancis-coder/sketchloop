import { describe, expect, it } from 'vitest'
import { verifyBoard } from '../src/lib/ai/verify'
import type { Scene } from '../src/lib/scene'

const board = (text: string): Scene => ({
  title: 'Example',
  steps: [{ id: 's1', caption: 'Step', elements: [{ type: 'text', x: 0, y: 0, text, size: 20, anchor: 'start', weight: 'normal' }] }],
})

describe('board verification', () => {
  it('accepts correct arithmetic', () => {
    expect(verifyBoard(board('4 + 3 = 7'))).toEqual([])
  })

  it('flags a mismatched result', () => {
    expect(verifyBoard(board('4 + 3 = 8'))).toHaveLength(1)
  })

  it('handles division and non-numeric boards', () => {
    expect(verifyBoard(board('10 / 2 = 5'))).toEqual([])
    expect(verifyBoard(board('E = E° − (0.05916/n) log Q'))).toEqual([])
    expect(verifyBoard(null)).toEqual([])
  })
})
