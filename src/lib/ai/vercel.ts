import { buildUserMessage, systemPrompt } from './prompts'
import { normalizeTurn } from './normalize'
import type { AIProvider, TutorRequest } from './types'

/** Vercel AI Gateway exposes an OpenAI-compatible chat endpoint. */
export function vercelProvider(
  apiKey: string,
  model: string,
  baseUrl = 'https://ai-gateway.vercel.sh/v1',
): AIProvider {
  return {
    name: `vercel:${model}`,
    async generate(request: TutorRequest) {
      const response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-vercel-ai-gateway-api-key': apiKey,
        },
        body: JSON.stringify({
          model,
          temperature: 0.5,
          max_tokens: request.depth === 'deep' ? 4000 : 2500,
          messages: [
            { role: 'system', content: systemPrompt(request) },
            { role: 'user', content: buildUserMessage(request) },
          ],
        }),
        signal: AbortSignal.timeout(120_000),
      })
      if (!response.ok) {
        console.error('[vercel] upstream error', response.status, (await response.text()).slice(0, 500))
        throw new Error(`The AI provider returned HTTP ${response.status}.`)
      }
      const data = (await response.json()) as {
        choices?: { message?: { content?: string } }[]
      }
      const content = data.choices?.[0]?.message?.content
      if (!content) throw new Error('The AI provider returned an empty response')
      return normalizeTurn(content, request.topic, request.turnIndex, Boolean(request.boardToExplain))
    },
  }
}
