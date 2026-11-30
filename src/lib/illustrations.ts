import type { Scene } from './scene'

export type BoardIllustration = { prompt: string; x: number; y: number; w: number; h: number; afterStep: number }

const MICROWAVE: BoardIllustration = {
  prompt: 'Clean educational diagram of a microwave oven cutaway, blue waves reflecting from metal walls onto food, water molecules rotating, soft cream background, simple vector textbook illustration, no words',
  x: 60, y: 150, w: 330, h: 210, afterStep: 2,
}

export function illustrationForScene(scene: Scene | null | undefined): BoardIllustration | null {
  if (!scene) return null
  if (scene.title === 'How a Microwave Heats Food') return MICROWAVE
  return null
}

export function illustrationForTopic(topic: string): BoardIllustration | null {
  const text = topic.toLowerCase()
  if (/microwave|heating food/.test(text)) return MICROWAVE
  return null
}
