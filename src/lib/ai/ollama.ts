import { buildUserMessage, systemPrompt } from './prompts'
import { normalizeTurn } from './normalize'
import { mockProvider } from './mock'
import type { AIProvider, TutorRequest } from './types'

/** Free local inference through Ollama's native chat API. No API key is needed. */
const PREFERRED_MODELS = ['qwen2.5:3b', 'llama3.2:3b', 'gemma3:4b', 'qwen2.5:7b', 'qwen2.5-coder:3b']

export function ollamaBaseUrl(): string {
  return (process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/$/, '')
}

export async function ollamaModel(baseUrl = ollamaBaseUrl(), explicitModel = process.env.OLLAMA_MODEL?.trim()): Promise<string | null> {
  try {
    const response = await fetch(`${baseUrl}/api/tags`, {
      signal: AbortSignal.timeout(3000),
    })
    if (!response.ok) return null
    const data = (await response.json()) as { models?: { name: string }[] }
    const installed = data.models?.map((model) => model.name) ?? []
    if (explicitModel) return installed.find((name) => name === explicitModel || name === `${explicitModel}:latest`) ?? null
    return PREFERRED_MODELS.find((preferred) => installed.includes(preferred))
      ?? installed.find((name) => /^(qwen|llama|gemma|mistral|phi|deepseek)/i.test(name)) ?? null
  } catch {
    return null
  }
}

export function ollamaProvider(baseUrl = ollamaBaseUrl(), explicitModel?: string): AIProvider {
  return {
    name: explicitModel ? `ollama:${explicitModel}` : 'ollama',
    async generate(request: TutorRequest) {
      const model = await ollamaModel(baseUrl, explicitModel)
      if (!model) {
        // Ollama is not installed or has no model. Keep the app useful with
        // scripted lessons instead of showing an error.
        return mockProvider.generate(request)
      }
      const response = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          stream: false,
          format: 'json',
          messages: [
            { role: 'system', content: systemPrompt(request) },
            { role: 'user', content: buildUserMessage(request) },
          ],
          options: {
            temperature: 0.6,
            num_predict: request.depth === 'deep' ? 4096 : 2400,
          },
        }),
        signal: AbortSignal.timeout(request.depth === 'deep' ? 180_000 : 120_000),
      })
      if (!response.ok) {
        console.error('[ollama] upstream error', response.status, (await response.text()).slice(0, 300))
        throw new Error(`Local model returned HTTP ${response.status}.`)
      }
      const data = (await response.json()) as { message?: { content?: string } }
      const content = data.message?.content
      if (!content) throw new Error('Local model returned an empty response')
      return normalizeTurn(content, request.topic, request.turnIndex, Boolean(request.boardToExplain))
    },
  }
}
