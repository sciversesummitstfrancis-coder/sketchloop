import { anthropicProvider } from './anthropic'
import { geminiProvider } from './gemini'
import { mockProvider } from './mock'
import { nvidiaProvider } from './nvidia'
import { ollamaProvider } from './ollama'
import { openAIProvider } from './openai'
import { vercelProvider } from './vercel'
import type { AIProvider, TutorRequest, TutorTurn } from './types'
import { magnesiumCopperLesson } from './topic-scenes'
import { curatedDaniellTurn } from './daniell-opening'
import { buildEigenvectorBoard, eigenvectorCorrection, eigenvectorExample } from './eigenvector-example'

const cache = new Map<string, AIProvider>()

const FAST_NVIDIA_MODEL = 'nvidia/nemotron-3.5-bolt-e4b'
const DEEP_NVIDIA_MODEL = FAST_NVIDIA_MODEL

export function getProvider(request?: TutorRequest): AIProvider {
  // Default to a free local model. If Ollama is absent, the provider falls
  // back to scripted lessons, so no key is ever required.
  const choice = (process.env.AI_PROVIDER || 'ollama').toLowerCase()
  const depth = request?.depth ?? 'fast'

  let model: string | undefined
  if (choice === 'openai') model = process.env.OPENAI_MODEL || 'gpt-4o-mini'
  else if (choice === 'anthropic') model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5'
  else if (choice === 'gemini') model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
  else if (choice === 'vercel') {
    model =
      depth === 'deep'
        ? process.env.VERCEL_MODEL_DEEP || 'anthropic/claude-sonnet-5.5'
        : process.env.VERCEL_MODEL_FAST || 'google/gemini-3.5-flash'
  } else if (choice === 'nvidia' || choice === 'nim') {
    model =
      depth === 'deep'
        ? process.env.NVIDIA_MODEL_DEEP || DEEP_NVIDIA_MODEL
        : process.env.NVIDIA_MODEL_FAST || process.env.NVIDIA_MODEL || FAST_NVIDIA_MODEL
  }

  const key = `${choice}:${model ?? 'default'}`
  const existing = cache.get(key)
  if (existing) return existing

  let provider: AIProvider
  if (choice === 'openai' && process.env.OPENAI_API_KEY) {
    provider = openAIProvider(process.env.OPENAI_API_KEY, model!)
  } else if (choice === 'anthropic' && process.env.ANTHROPIC_API_KEY) {
    provider = anthropicProvider(process.env.ANTHROPIC_API_KEY, model!)
  } else if (choice === 'gemini' && process.env.GEMINI_API_KEY) {
    provider = geminiProvider(process.env.GEMINI_API_KEY, model!)
  } else if (choice === 'vercel' && process.env.VERCEL_API_KEY) {
    provider = vercelProvider(
      process.env.VERCEL_API_KEY,
      model!,
      process.env.VERCEL_BASE_URL || 'https://ai-gateway.vercel.sh/v1',
    )
  } else if ((choice === 'nvidia' || choice === 'nim') && process.env.NVIDIA_API_KEY) {
    provider = nvidiaProvider(
      process.env.NVIDIA_API_KEY,
      model!,
      process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1',
    )
  } else if (choice === 'ollama' || choice === 'local') {
    provider = ollamaProvider()
  } else {
    provider = mockProvider
  }
  cache.set(key, provider)
  return provider
}

export function isMockMode(): boolean {
  return getProvider().name === 'mock'
}

/** Retry the complete turn so the replacement board and explanation still match. */
export async function generateWithScene(request: TutorRequest): Promise<TutorTurn> {
  const curated = curatedDaniellTurn(request)
  if (curated) return curated
  if (request.mode === 'topic' && request.language === 'en' && request.attachments.length === 0
    && (request.turnIndex === 0 || (request.turnIndex === 1 && request.userText))) {
    const computed = buildEigenvectorBoard(request.topic, request.turnIndex === 1 ? request.userText : undefined)
    if (computed) return computed
  }
  if (request.mode === 'topic' && request.language === 'en'
    && request.attachments.length === 0
    && /^teach eigenvectors and eigenvalues visually using A\s*=\s*\[\[2,\s*1\],\s*\[1,\s*2\]\]\.\s*work through an example and ask a check\.?$/i.test(request.topic.trim())) {
    if (request.turnIndex === 0) return eigenvectorExample
    if (request.turnIndex === 1 && /\(1,\s*0\).*eigenvector.*(?:longer|stretch)/i.test(request.userText)) {
      return eigenvectorCorrection
    }
  }
  if (request.mode === 'topic' && request.turnIndex === 0 && request.language === 'en'
    && request.attachments.length === 0 && /\bnernst\b/i.test(request.topic)
    && /\b(?:magnesium|mg)\b/i.test(request.topic) && /\b(?:copper|cu)\b/i.test(request.topic)
    && !/\d/.test(request.topic.replace(/\b298\s*k\b/gi, ''))) {
    return magnesiumCopperLesson
  }
  const provider = getProvider(request)
  const first = await provider.generate(request)
  if (!first.usedFallback || provider.name === 'ollama' || (provider.name.startsWith('nvidia:') && request.depth !== 'deep')) return first
  try {
    const second = await provider.generate(request)
    return second.usedFallback || !second.scene ? first : second
  } catch {
    return first
  }
}
