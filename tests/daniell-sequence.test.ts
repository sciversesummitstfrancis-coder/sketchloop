import { afterEach, describe, expect, it, vi } from 'vitest'
import { generateWithScene } from '../src/lib/ai'
import type { TutorRequest, TutorTurn } from '../src/lib/ai/types'
import { parseScene } from '../src/lib/scene'

const opening: TutorRequest = {
  mode: 'topic',
  language: 'en',
  topic: 'Explain this chapter starting with galvanic vs electrolytic cells and the Daniell cell',
  userText: '',
  turnIndex: 0,
  history: [],
  attachments: [{ name: 'chapter.pdf', kind: 'file', text: 'Electrochemistry · The Daniell cell' }],
}
const continueLecture = 'Continue the lecture with the next key point.'
const misconception = 'I think the salt bridge carries electrons between the two solutions.'

function replyTo(request: TutorRequest, turn: TutorTurn, userText: string): TutorRequest {
  const taught = turn.scene?.steps.map((step) => step.explanation || step.caption).join('\n')
  return {
    ...request,
    userText,
    turnIndex: request.turnIndex + 1,
    history: [...request.history, { role: 'user', content: request.userText }, {
      role: 'tutor',
      content: [turn.narration, taught && `Board taught:\n${taught}`, turn.question && `Check: ${turn.question}`]
        .filter(Boolean).join('\n'),
    }],
  }
}

function stubNvidia() {
  vi.stubEnv('AI_PROVIDER', 'nvidia')
  vi.stubEnv('NVIDIA_API_KEY', 'test-key')
  vi.stubEnv('NVIDIA_MODEL_FAST', 'test-daniell-routing')
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ choices: [{ message: { content: '{"narration":"Provider reply"}' } }] }),
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('curated Daniell sequence', () => {
  it('shows a complete circuit with correct carrier paths and then teaches concentration', async () => {
    const fetchMock = stubNvidia()
    const intro = await generateWithScene(opening)
    const correctionRequest = replyTo(opening, intro, misconception)
    const correction = await generateWithScene(correctionRequest)
    const board = parseScene(correction.scene)
    expect(board?.steps.map((step) => step.id)).toEqual(['circuit', 'salt-bridge', 'bridge-removed'])
    const [wire, bridge, imbalance] = board!.steps
    expect(wire!.elements.filter((mark) => mark.type === 'rect')).toHaveLength(2)
    expect(wire!.elements).toContainEqual(expect.objectContaining({ marker: true, x1: 173, x2: 253 }))
    expect(wire!.elements).toContainEqual(expect.objectContaining({ text: 'e⁻ in wire' }))
    expect(bridge!.elements).toContainEqual(expect.objectContaining({ text: 'Anions (−)' }))
    expect(bridge!.elements).toContainEqual(expect.objectContaining({ text: 'Cations (+)' }))
    for (const x of [164, 260]) {
      expect(bridge!.elements).toContainEqual(expect.objectContaining({ marker: true, x1: x, x2: x, y1: 354, y2: 390 }))
    }
    expect(imbalance!.explanation).toMatch(/Zn²⁺.*positive.*Cu²⁺.*negative/)
    expect(correction.narration).toMatch(/bridge carries ions.*electrons travel.*external wire/i)

    const next = await generateWithScene(replyTo(correctionRequest, correction, continueLecture))
    const concentration = parseScene(next.scene)
    expect(concentration?.steps.map((step) => step.id)).toEqual(['reaction-quotient', 'nernst-voltage'])
    expect(JSON.stringify(concentration)).toContain('[Zn²⁺] / [Cu²⁺]')
    expect(JSON.stringify(concentration)).toContain('≈ 1.07 V')
    expect(next.question).toMatch(/increase Cu²⁺/)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('leaves other lessons, other intents, and later continuations with NVIDIA', async () => {
    const fetchMock = stubNvidia()
    const intro = await generateWithScene(opening)
    const correctionRequest = replyTo(opening, intro, 'Do electrons flow through the salt bridge?')
    const correction = await generateWithScene(correctionRequest)
    const continueRequest = replyTo(correctionRequest, correction, continueLecture)
    const next = await generateWithScene(continueRequest)
    expect(fetchMock).not.toHaveBeenCalled()

    const providerRequests = [
      { ...correctionRequest, attachments: [] },
      { ...correctionRequest, topic: 'A different Daniell cell lesson' },
      { ...correctionRequest, history: [{ role: 'tutor' as const, content: 'A generated opening' }] },
      { ...correctionRequest, userText: 'The salt bridge carries ions, not electrons.' },
      { ...correctionRequest, userText: continueLecture },
      { ...continueRequest, userText: 'Could you explain the bridge again?' },
      { ...continueRequest, history: correctionRequest.history },
      { ...continueRequest, boardToExplain: 'A selected part of the board' },
      replyTo(continueRequest, next, continueLecture),
    ]
    for (const request of providerRequests) {
      expect((await generateWithScene(request)).narration).toBe('Provider reply')
    }
    expect(fetchMock).toHaveBeenCalledTimes(providerRequests.length)
  })
})
