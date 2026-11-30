export type Tutor = {
  id: string
  name: string
  tagline: string
  voiceId: string
  style: string
  skin: string
  hair: string
  shirt: string
  accent: string
}

export const TUTORS: Tutor[] = [
  {
    id: 'mira',
    name: 'Mira',
    tagline: 'Warm and patient, draws it out slowly',
    voiceId: 'EXAVITQu4vr4xnSDxMaL', // Sarah
    style: 'Be warm and patient. Use short sentences, wait for the student, and draw each idea before naming it.',
    skin: '#F2B68C',
    hair: '#2B1D16',
    shirt: '#4F46E5',
    accent: '#7C6CF5',
  },
  {
    id: 'nico',
    name: 'Nico',
    tagline: 'Calm, step-by-step, great for exams',
    voiceId: 'CwhRBWXzGAHq8TQ4Fs17', // Roger
    style: 'Be calm and methodical. Number the steps, state the rule before the example, and flag exam traps explicitly.',
    skin: '#C98F63',
    hair: '#1F2A44',
    shirt: '#0E9F8A',
    accent: '#0E9F8A',
  },
  {
    id: 'zara',
    name: 'Zara',
    tagline: 'Energetic, quick examples, lots of checks',
    voiceId: 'FGY2WhTYpPnrIDTdsKH5', // Laura
    style: 'Be upbeat and brisk. Use small examples, quick checks, and short encouraging prompts. Keep the pace lively.',
    skin: '#8D5524',
    hair: '#31130B',
    shirt: '#C73C3C',
    accent: '#C73C3C',
  },
]

export function getTutor(id?: string | null): Tutor {
  return TUTORS.find((tutor) => tutor.id === id) ?? TUTORS[0]!
}

export function isTutorId(value: unknown): value is string {
  return typeof value === 'string' && TUTORS.some((tutor) => tutor.id === value)
}
