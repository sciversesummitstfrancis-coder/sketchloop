import { buildUserMessage, systemPrompt } from './prompts'
import { normalizeTurn } from './normalize'
import type { AIProvider, TutorRequest } from './types'

/** NVIDIA NIM / hosted API is OpenAI-compatible at /v1/chat/completions. */
export function nvidiaProvider(
  apiKey: string,
  model: string,
  baseUrl = 'https://integrate.api.nvidia.com/v1',
): AIProvider {
  const endpoint = `${baseUrl.replace(/\/$/, '')}/chat/completions`

  async function call(request: TutorRequest, maxTokens: number) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.6,
        max_tokens: maxTokens,
        ...(model === 'nvidia/nemotron-3.5-bolt-e4b' && request.depth !== 'deep'
          ? { chat_template_kwargs: { enable_thinking: false }, response_format: { type: 'json_object' } }
          : {}),
        messages: [
          { role: 'system', content: systemPrompt(request) },
          { role: 'user', content: buildUserMessage(request) },
        ],
      }),
      signal: AbortSignal.timeout(request.depth === 'deep' ? 90_000 : 30_000),
    })
    if (!response.ok) {
      console.error('[nvidia] upstream error', response.status, (await response.text()).slice(0, 500))
      throw new Error(`The AI provider returned HTTP ${response.status}.`)
    }
    return (await response.json()) as {
      choices?: { message?: { content?: string; reasoning_content?: string } }[]
    }
  }

  return {
    name: `nvidia:${model}`,
    async generate(request: TutorRequest) {
      const first = await call(request, 4800)
      let content = first.choices?.[0]?.message?.content
      if (!content && request.depth === 'deep') {
        // Reasoning models can spend the whole budget before emitting text.
        console.warn('[nvidia] empty content, retrying with a larger token budget')
        const retry = await call(request, 8000)
        content = retry.choices?.[0]?.message?.content
      }
      if (!content) throw new Error('The AI provider returned an empty response')
      return normalizeTurn(content, request.topic, request.turnIndex, Boolean(request.boardToExplain))
    },
  }
}
