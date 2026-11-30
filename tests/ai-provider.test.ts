import { afterEach, describe, expect, it, vi } from 'vitest'
import { nvidiaProvider } from '../src/lib/ai/nvidia'
import { vercelProvider } from '../src/lib/ai/vercel'
import type { TutorRequest } from '../src/lib/ai/types'

const originalFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = originalFetch
})

const request: TutorRequest = {
  mode: 'topic',
  topic: 'Photosynthesis',
  language: 'en',
  history: [],
  userText: 'Photosynthesis',
  attachments: [],
  turnIndex: 0,
}

describe('NVIDIA NIM provider', () => {
  it('uses the OpenAI-compatible chat endpoint and parses the JSON turn', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                narration: 'Let’s draw it.',
                scene: null,
                question: 'Ready?',
              }),
            },
          },
        ],
      }),
    })
    globalThis.fetch = fetchMock as typeof fetch

    const provider = nvidiaProvider('test-key', 'test-model')
    const turn = await provider.generate(request)

    expect(provider.name).toBe('nvidia:test-model')
    expect(fetchMock).toHaveBeenCalledWith(
      'https://integrate.api.nvidia.com/v1/chat/completions',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer test-key' }),
      }),
    )
    expect(turn.narration).toBe('Let’s draw it.')
    expect(turn.question).toBe('Ready?')
  })

  it('authenticates to Vercel AI Gateway with the header it requires', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [{ message: { content: '{"narration":"ok"}' } }] }),
    })
    globalThis.fetch = fetchMock as typeof fetch
    const provider = vercelProvider('gateway-key', 'google/gemini-3.5-flash')
    const turn = await provider.generate(request)
    expect(provider.name).toBe('vercel:google/gemini-3.5-flash')
    expect(fetchMock.mock.calls[0]?.[1]).toEqual(
      expect.objectContaining({
        headers: expect.objectContaining({ 'x-vercel-ai-gateway-api-key': 'gateway-key' }),
      }),
    )
    expect(turn.narration).toBe('ok')
  })

  it('supports a self-hosted NIM base URL', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [{ message: { content: '{"narration":"ok"}' } }] }),
    })
    globalThis.fetch = fetchMock as typeof fetch
    await nvidiaProvider('key', 'local-model', 'http://localhost:8000/v1/').generate(request)
    expect(fetchMock.mock.calls[0]?.[0]).toBe('http://localhost:8000/v1/chat/completions')
  })
})
