import { buildUserMessage, systemPrompt } from './prompts'
import { normalizeTurn } from './normalize'
import type { AIProvider, TutorRequest } from './types'

export function anthropicProvider(apiKey: string, model: string): AIProvider {
  return {
    name: `anthropic:${model}`,
    async generate(request: TutorRequest) {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: 2000,
          temperature: 0.6,
          system: systemPrompt(request),
          messages: [{ role: 'user', content: buildUserMessage(request) }],
        }),
        signal: AbortSignal.timeout(90_000),
      })
      if (!response.ok) {
        console.error('[anthropic] upstream error', response.status, (await response.text()).slice(0, 500))
        throw new Error(`The AI provider returned HTTP ${response.status}.`)
      }
      const data = (await response.json()) as {
        content?: { type: string; text?: string }[]
      }
      const text = data.content?.filter((b) => b.type === 'text').map((b) => b.text ?? '').join('')
      if (!text) throw new Error('Anthropic returned an empty response')
      return normalizeTurn(text, request.topic, request.turnIndex, Boolean(request.boardToExplain))
    },
  }
}
