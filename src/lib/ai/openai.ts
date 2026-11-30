import { buildUserMessage, systemPrompt } from './prompts'
import { normalizeTurn } from './normalize'
import type { AIProvider, TutorRequest } from './types'

export function openAIProvider(apiKey: string, model: string): AIProvider {
  return {
    name: `openai:${model}`,
    async generate(request: TutorRequest) {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.6,
          max_completion_tokens: 1800,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt(request) },
            { role: 'user', content: buildUserMessage(request) },
          ],
        }),
        signal: AbortSignal.timeout(90_000),
      })
      if (!response.ok) {
        console.error('[openai] upstream error', response.status, (await response.text()).slice(0, 500))
        throw new Error(`The AI provider returned HTTP ${response.status}.`)
      }
      const data = (await response.json()) as {
        choices?: { message?: { content?: string } }[]
      }
      const content = data.choices?.[0]?.message?.content
      if (!content) throw new Error('OpenAI returned an empty response')
      return normalizeTurn(content, request.topic, request.turnIndex, Boolean(request.boardToExplain))
    },
  }
}
