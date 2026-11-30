import type { Scene, SceneStep } from '../scene'
import type { AIProvider, TutorRequest, TutorTurn } from './types'

const PHRASES: Record<string, Record<string, string>> = {
  en: { look: 'Look at the board:', hint: 'Hint', question: 'What do you think?', nice: 'Good thinking!', wrap: 'Here is the takeaway.', quiz: 'Quick check:' },
  zh: { look: '看黑板：', hint: '提示', question: '你怎么想？', nice: '很好！', wrap: '记住这个结论。', quiz: '小测验：' },
  'zh-TW': { look: '看黑板：', hint: '提示', question: '你覺得呢？', nice: '很好！', wrap: '記住這個結論。', quiz: '小測驗：' },
  es: { look: 'Mira la pizarra:', hint: 'Pista', question: '¿Qué opinas?', nice: '¡Bien pensado!', wrap: 'Esta es la idea clave.', quiz: 'Comprobación rápida:' },
  fr: { look: 'Regarde le tableau :', hint: 'Indice', question: 'Qu’en penses-tu ?', nice: 'Bonne idée !', wrap: 'Voici l’idée essentielle.', quiz: 'Vérification rapide :' },
  de: { look: 'Schau an die Tafel:', hint: 'Hinweis', question: 'Was denkst du?', nice: 'Gut gedacht!', wrap: 'Das ist die Kernidee.', quiz: 'Schnellcheck:' },
  it: { look: 'Guarda la lavagna:', hint: 'Suggerimento', question: 'Cosa ne pensi?', nice: 'Ben fatto!', wrap: 'Ecco il punto chiave.', quiz: 'Verifica rapida:' },
  pt: { look: 'Olhe o quadro:', hint: 'Dica', question: 'O que você acha?', nice: 'Bom raciocínio!', wrap: 'Esta é a ideia principal.', quiz: 'Verificação rápida:' },
  ja: { look: 'ボードを見て：', hint: 'ヒント', question: 'どう思う？', nice: 'いい考え！', wrap: 'ここがポイントです。', quiz: 'クイズ：' },
  ko: { look: '보드를 보세요:', hint: '힌트', question: '어떻게 생각해?', nice: '좋은 생각이에요!', wrap: '핵심은 이것입니다.', quiz: '빠른 확인:' },
  ms: { look: 'Tengok papan:', hint: 'Petunjuk', question: 'Apa pendapat anda?', nice: 'Bagus!', wrap: 'Ini idea utamanya.', quiz: 'Ujian pantas:' },
}

function phrases(lang: string) {
  return PHRASES[lang] ?? PHRASES.en!
}

const text = (x: number, y: number, value: string, extra: Record<string, unknown> = {}) => ({
  type: 'text' as const,
  x,
  y,
  text: value,
  size: 22,
  anchor: 'start' as const,
  weight: 'normal' as const,
  ...extra,
})
const line = (x1: number, y1: number, x2: number, y2: number, extra: Record<string, unknown> = {}) => ({
  type: 'line' as const,
  x1,
  y1,
  x2,
  y2,
  width: 2.5,
  marker: false,
  ...extra,
})
const dot = (cx: number, cy: number, extra: Record<string, unknown> = {}) => ({
  type: 'dot' as const,
  cx,
  cy,
  r: 7,
  width: 2.5,
  ...extra,
})

function step(id: string, caption: string, elements: SceneStep['elements']): SceneStep {
  return { id, caption, elements }
}

function genericScene(topic: string, p: Record<string, string>): Scene {
  const title = topic.length > 46 ? `${topic.slice(0, 44)}…` : topic
  return {
    title,
    steps: [
      step('s1', `${p.look} ${title}`, [
        text(60, 80, title, { size: 30, weight: 'bold', fill: 'ink' }),
        line(58, 96, 58 + Math.min(title.length * 8, 500), 96, { color: 'yellow', width: 8 }),
      ]),
      step('s2', 'Break it into three small ideas', [
        { type: 'rect', x: 60, y: 150, w: 200, h: 80, fill: 'paper', stroke: 'blue', r: 10 },
        text(78, 190, '1. What is it?', { fill: 'blue' }),
        { type: 'rect', x: 300, y: 150, w: 200, h: 80, fill: 'paper', stroke: 'blue', r: 10 },
        text(318, 190, '2. Why does it work?', { fill: 'blue' }),
        { type: 'rect', x: 540, y: 150, w: 200, h: 80, fill: 'paper', stroke: 'blue', r: 10 },
        text(558, 190, '3. Where is it used?', { fill: 'blue' }),
      ]),
      step('s3', p.wrap, [
        text(180, 330, 'one idea → one picture → one check', { size: 26, fill: 'green' }),
        line(150, 350, 650, 350, { color: 'green', width: 3 }),
      ]),
    ],
  }
}

function derivativeScene(p: Record<string, string>): Scene {
  const parabola = Array.from({ length: 17 }, (_, i) => {
    const x = 120 + i * 30
    return [x, 330 - (x - 390) ** 2 / 320] as [number, number]
  })
  return {
    title: 'The derivative, drawn',
    steps: [
      step('s1', 'A curve is made of many tiny straight bits', [
        { type: 'axes', x: 80, y: 380, w: 620, h: 270, xLabel: 'x', yLabel: 'y' },
        { type: 'curve', points: parabola, color: 'blue', width: 3 },
        text(150, 70, 'y = f(x)', { fill: 'blue', size: 26 }),
      ]),
      step('s2', 'Pick one point. Ask: how steep is it right here?', [
        { type: 'dot', cx: 420, cy: 330 - 30 ** 2 / 320, r: 7, width: 2.5, fill: 'red' },
        text(440, 250, 'this point', { fill: 'red' }),
      ]),
      step('s3', 'Zoom in until the curve looks straight', [
        line(330, 290, 510, 268, { color: 'red', width: 4, marker: true }),
        text(300, 420, 'slope of the tangent = derivative', { size: 24, fill: 'ink' }),
      ]),
    ],
  }
}

function projectileScene(p: Record<string, string>): Scene {
  return {
    title: 'Projectile motion',
    steps: [
      step('s1', 'Two ways to drop a ball', [
        line(80, 190, 360, 190, { color: 'ink', width: 4 }),
        line(120, 190, 120, 400, { color: 'ink', width: 3 }),
        line(320, 190, 320, 400, { color: 'ink', width: 3 }),
        line(60, 400, 600, 400, { color: 'ink', width: 4 }),
        text(160, 130, 'A: dropped', { fill: 'blue' }),
        text(360, 130, 'B: thrown sideways', { fill: 'red' }),
      ]),
      step('s2', 'Both fall with the same gravity', [
        dot(120, 250, { fill: 'blue' }),
        dot(320, 250, { fill: 'red' }),
        line(360, 230, 500, 230, { color: 'graphite', width: 2, dash: '6 5', marker: true }),
        line(120, 270, 120, 350, { color: 'blue', width: 3, marker: true }),
        line(320, 270, 320, 350, { color: 'red', width: 3, marker: true }),
        text(500, 220, 'steady', { fill: 'graphite' }),
      ]),
      step('s3', 'They land together, but B lands farther', [
        { type: 'dot', cx: 120, cy: 390, r: 9, width: 2.5, fill: 'blue' },
        { type: 'dot', cx: 520, cy: 390, r: 9, width: 2.5, fill: 'red' },
        text(230, 455, 'same time  ✓   different distance', { size: 26, fill: 'green' }),
      ]),
    ],
  }
}

function phasesScene(): Scene {
  const positions = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2
    return [400 + Math.cos(angle) * 230, 250 + Math.sin(angle) * 170] as [number, number]
  })
  return {
    title: 'Why the Moon has phases',
    steps: [
      step('s1', 'Sunlight always lights half the Moon', [
        { type: 'circle', cx: 400, cy: 250, r: 55, fill: 'yellow', stroke: 'yellow', width: 2.5 },
        text(370, 255, 'Sun', { fill: 'ink' }),
        line(70, 90, 70, 410, { color: 'yellow', width: 8 }),
        text(75, 75, 'sunlight', { fill: 'yellow' }),
      ]),
      step('s2', 'We see different slices as the Moon orbits', [
        ...positions.map(([cx, cy], i) => ({
          type: 'circle' as const,
          cx,
          cy,
          r: 22,
          fill: i === 0 || i === 4 ? ('ink' as const) : ('white' as const),
          stroke: 'ink' as const,
          width: 2,
        })),
        text(360, 450, 'new → crescent → half → full → half → crescent', { size: 20 }),
      ]),
      step('s3', 'It is never the Earth’s shadow (except an eclipse)', [
        text(180, 60, 'phases = viewing angle, not shadow', { size: 26, fill: 'green' }),
      ]),
    ],
  }
}

function photosynthesisScene(): Scene {
  return {
    title: 'Photosynthesis',
    steps: [
      step('s1', 'A leaf is a tiny factory', [
        { type: 'rect', x: 300, y: 170, w: 220, h: 150, fill: 'paper', stroke: 'green', r: 40 },
        text(350, 250, 'LEAF', { fill: 'green', size: 30 }),
      ]),
      step('s2', 'It takes in light, water and CO₂', [
        line(180, 120, 300, 200, { color: 'yellow', width: 4, marker: true }),
        text(110, 105, 'sunlight', { fill: 'yellow' }),
        line(180, 330, 300, 270, { color: 'blue', width: 4, marker: true }),
        text(90, 350, 'water', { fill: 'blue' }),
        line(580, 200, 520, 220, { color: 'graphite', width: 4, marker: true }),
        text(590, 190, 'CO₂', { fill: 'graphite' }),
      ]),
      step('s3', 'It makes sugar and releases oxygen', [
        line(520, 300, 660, 340, { color: 'green', width: 4, marker: true }),
        text(640, 360, 'O₂ + sugar', { fill: 'green' }),
      ]),
    ],
  }
}

function slopeScene(): Scene {
  return {
    title: 'Forces on a slope',
    steps: [
      step('s1', 'Draw the slope first', [
        { type: 'path', d: 'M100 400 L650 170', color: 'ink', width: 4 },
        { type: 'rect', x: 330, y: 220, w: 70, h: 50, fill: 'blue', stroke: 'ink', r: 4 },
        text(340, 250, '5 kg', { fill: 'white' }),
      ]),
      step('s2', 'Then add one arrow at a time', [
        line(365, 245, 365, 350, { color: 'red', width: 4, marker: true }),
        text(375, 330, 'gravity 49 N', { fill: 'red' }),
        line(365, 245, 290, 160, { color: 'green', width: 4, marker: true }),
        text(200, 140, 'normal', { fill: 'green' }),
        line(365, 245, 480, 285, { color: 'blue', width: 4, marker: true }),
        text(480, 300, 'friction', { fill: 'blue' }),
      ]),
    ],
  }
}

function sceneFor(topic: string, p: Record<string, string>): Scene {
  const t = topic.toLowerCase()
  if (/derivat|slope of a curve|tangent/.test(t)) return derivativeScene(p)
  if (/moon|phase/.test(t)) return phasesScene()
  if (/projectile|kicked|throw|ball|arc/.test(t)) return projectileScene(p)
  if (/photosynth|leaf|plant/.test(t)) return photosynthesisScene()
  if (/slope|incline|force|friction|newton/.test(t)) return slopeScene()
  return genericScene(topic, p)
}

function homeworkScene(topic: string, hint: number): Scene {
  return {
    title: 'Work it out together',
    steps: [
      step('s1', `Problem: ${topic.slice(0, 120)}`, [
        text(60, 90, topic.slice(0, 58), { size: 26, weight: 'bold' }),
      ]),
      step('s2', `Hint ${hint}`, [
        { type: 'rect', x: 60, y: 160, w: 680, h: 120, fill: 'paper', stroke: 'yellow', r: 12 },
        text(
          90,
          230,
          hint === 1 ? 'What would you undo first?' : hint === 2 ? 'Now do the same to both sides.' : 'Check by putting your answer back in.',
          { size: 26, fill: 'ink' },
        ),
      ]),
    ],
  }
}

function examScene(topic: string, p: Record<string, string>): Scene {
  return {
    title: 'Exam run-through',
    steps: [
      step('s1', `Key points from your notes: ${topic.slice(0, 80)}`, [
        text(60, 90, topic.slice(0, 55), { size: 28, weight: 'bold' }),
        text(90, 160, '• definition   • how it works   • example', { fill: 'blue' }),
      ]),
      step('s2', 'Classic trap', [
        { type: 'rect', x: 60, y: 230, w: 680, h: 90, fill: 'paper', stroke: 'red', r: 12 },
        text(90, 285, 'Watch out for the common mix-up here.', { fill: 'red', size: 24 }),
      ]),
      step('s3', p.quiz, [
        text(180, 410, 'Which idea explains the trap?', { size: 26, fill: 'green' }),
      ]),
    ],
  }
}

export const mockProvider: AIProvider = {
  name: 'mock',
  async generate(request: TutorRequest): Promise<TutorTurn> {
    const p = phrases(request.language)
    const turn = Math.min(request.turnIndex, 3)

    if (request.mode === 'homework') {
      const hint = Math.min(turn + 1, 3)
      const finished = hint >= 3
      return {
        narration:
          hint === 1
            ? `${p.look} Before we touch the numbers, what would you undo first to get the unknown on its own?`
            : hint === 2
              ? `${p.nice} ${p.hint} ${hint}: whatever you do to one side, do to the other. Try the right-hand side yourself.`
              : `${p.wrap} Substitute your answer back into the original problem to check it.`,
        scene: homeworkScene(request.topic, hint),
        question: hint === 3 ? `${p.quiz} Can you explain why the check works?` : `${p.question}`,
        hintNumber: hint,
        finished,
      }
    }

    if (request.mode === 'exam') {
      const scene = examScene(request.topic, p)
      return {
        narration:
          turn === 0
            ? `${p.look} Here are the big ideas from your notes, in the order I would revise them.`
            : turn === 1
              ? `${p.wrap} Here is the trap that catches most people in this topic.`
              : `${p.quiz} Try this one before you move on.`,
        scene: { ...scene, steps: scene.steps.slice(0, Math.min(turn + 2, 3)) },
        question: turn >= 2 ? `${p.quiz} Which idea explains the trap above?` : null,
        finished: turn >= 2,
      }
    }

    const scene = sceneFor(request.topic, p)
    const shown = scene.steps.slice(0, Math.min(turn + 2, scene.steps.length))
    return {
      narration:
        turn === 0
          ? `${p.look} Let's build this one picture at a time. I'll stop and check with you as we go.`
          : turn === 1
            ? `${p.nice} Notice how each new mark answers one specific question. ${p.question}`
            : `${p.wrap} You can now use this picture to answer a new question on your own.`,
      scene: { ...scene, steps: shown },
      question: turn === 0 ? `${p.question}` : turn >= 2 ? `${p.quiz} Could you draw the next step without me?` : null,
      finished: turn >= 2,
    }
  },
}
