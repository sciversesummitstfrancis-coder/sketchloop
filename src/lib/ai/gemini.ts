import { buildUserMessage, systemPrompt } from './prompts'
import { normalizeTurn } from './normalize'
import type { AIProvider, TutorRequest } from './types'

export function geminiProvider(apiKey: string, model: string): AIProvider {
  return {
    name: `gemini:${model}`,
    async generate(request: TutorRequest) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemPrompt(request)}\n\n${buildUserMessage(request)}` }],
            },
          ],
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 2200,
            responseMimeType: 'application/json',
          },
        }),
        signal: AbortSignal.timeout(90_000),
      })
      if (!response.ok) {
        console.error('[gemini] upstream error', response.status, (await response.text()).slice(0, 500))
        throw new Error(`The AI provider returned HTTP ${response.status}.`)
      }
      const data = (await response.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[]
      }
      const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('')
      if (!text) throw new Error('Gemini returned an empty response')
      return normalizeTurn(text, request.topic, request.turnIndex, Boolean(request.boardToExplain))
    },
  }
}
