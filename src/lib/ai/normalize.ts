import { parseScene, parseSceneLenient } from '../scene'
import { extractJson } from './prompts'
import { mergeTeachingScene } from './teaching-scene'
import { hasPartialDiagram, isSparseScene } from './verify'
import type { TutorTurn } from './types'

export function normalizeTurn(raw: string, topic = 'Your lesson', turnIndex = 0, allowCompact = false): TutorTurn {
  const json = extractJson(raw) as Record<string, unknown>
  const sceneSource = Array.isArray(json.steps) ? json : json.scene
  const parsedScene = parseScene(sceneSource) ?? parseSceneLenient(sceneSource)
  const usedFallback = isSparseScene(parsedScene, allowCompact)
    && !(turnIndex > 0 && hasPartialDiagram(parsedScene))
  const narration = typeof json.narration === 'string' ? json.narration.slice(0, 2000) : ''
  const modelScene = usedFallback ? null : parsedScene
  const scene = allowCompact && modelScene
    ? modelScene
    : mergeTeachingScene(modelScene, topic, narration, turnIndex)
  const question = typeof json.question === 'string' && json.question.trim() ? json.question.slice(0, 400) : null
  const choices = question && Array.isArray(json.choices)
    ? [...new Set(json.choices.slice(0, 4).flatMap((choice) => typeof choice === 'string' && choice.trim() ? [choice.trim().slice(0, 120)] : []))]
    : []
  const hintNumber =
    typeof json.hintNumber === 'number' && Number.isInteger(json.hintNumber)
      ? Math.max(0, Math.min(json.hintNumber, 20))
      : null
  return {
    narration: narration || 'Let’s look at the board together.',
    studyNotes: typeof json.studyNotes === 'string' ? json.studyNotes.trim().slice(0, 3000) : undefined,
    scene,
    usedFallback,
    question,
    choices: choices.length >= 2 ? choices : undefined,
    hintNumber,
    finished: json.finished === true,
  }
}
