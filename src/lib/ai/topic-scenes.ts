import type { Scene } from '../scene'

const wave = (startX: number, y: number, wavelength: number, amplitude: number, cycles: number) =>
  Array.from({ length: cycles * 3 + 1 }, (_, i) => {
    const x = startX + (i / 3) * wavelength
    return [x, y - Math.sin((i / 3) * Math.PI * 2) * amplitude] as [number, number]
  })

const skyScene: Scene = {
  title: 'Why Is the Sky Blue?',
  steps: [
    {
      id: 'path',
      caption: 'Today’s path: waves, scattering, then why not violet.',
      elements: [
        { type: 'text', x: 40, y: 60, text: 'Why Is the Sky Blue?', size: 30, fill: 'ink', anchor: 'start', weight: 'bold' },
        { type: 'rect', x: 36, y: 68, w: 300, h: 10, fill: 'yellow', stroke: undefined, r: 3 },
        { type: 'text', x: 580, y: 60, text: 'Today’s path', size: 21, fill: 'ink', anchor: 'start', weight: 'bold' },
        { type: 'text', x: 580, y: 92, text: '1. Light as waves', size: 19, fill: 'ink', anchor: 'start', weight: 'normal' },
        { type: 'text', x: 580, y: 118, text: '2. Scattering in the air', size: 19, fill: 'ink', anchor: 'start', weight: 'normal' },
        { type: 'text', x: 580, y: 144, text: '3. Why not violet?', size: 19, fill: 'ink', anchor: 'start', weight: 'normal' },
        { type: 'line', x1: 40, y1: 160, x2: 760, y2: 160, color: 'graphite', width: 1, dash: '5 5', marker: false },
      ],
    },
    {
      id: 'waves',
      caption: 'Red travels in long waves; blue in short, tight waves.',
      elements: [
        { type: 'text', x: 40, y: 205, text: 'Visible Light Spectrum', size: 23, fill: 'ink', anchor: 'start', weight: 'bold' },
        { type: 'text', x: 40, y: 238, text: 'Red: ≈ 650 nm (long, lazy waves)', size: 19, fill: 'red', anchor: 'start', weight: 'normal' },
        { type: 'text', x: 40, y: 266, text: 'Blue: ≈ 450 nm (short, choppy waves)', size: 19, fill: 'blue', anchor: 'start', weight: 'normal' },
        { type: 'curve', points: wave(360, 225, 70, 16, 4), color: 'red', width: 3 },
        { type: 'curve', points: wave(360, 300, 24, 16, 11), color: 'blue', width: 3 },
        { type: 'text', x: 690, y: 225, text: '650 nm', size: 16, fill: 'red', anchor: 'start', weight: 'normal' },
        { type: 'text', x: 690, y: 300, text: '450 nm', size: 16, fill: 'blue', anchor: 'start', weight: 'normal' },
      ],
    },
    {
      id: 'scatter',
      caption: 'Air molecules scatter the short blue waves across the sky.',
      elements: [
        { type: 'circle', cx: 80, cy: 372, r: 22, fill: 'yellow', stroke: 'yellow', width: 2.5 },
        { type: 'text', x: 50, y: 410, text: 'Sun', size: 17, fill: 'ink', anchor: 'start', weight: 'normal' },
        { type: 'line', x1: 105, y1: 372, x2: 690, y2: 420, color: 'yellow', width: 5, marker: true },
        { type: 'path', d: 'M120 470 Q400 330 680 470', color: 'blue', width: 3 },
        { type: 'path', d: 'M180 480 Q400 400 620 480', color: 'graphite', width: 2 },
        { type: 'line', x1: 400, y1: 400, x2: 330, y2: 350, color: 'blue', width: 2, marker: true },
        { type: 'line', x1: 420, y1: 400, x2: 480, y2: 340, color: 'blue', width: 2, marker: true },
        { type: 'line', x1: 440, y1: 405, x2: 550, y2: 375, color: 'blue', width: 2, marker: true },
        { type: 'text', x: 330, y: 340, text: 'blue scattered', size: 16, fill: 'blue', anchor: 'end', weight: 'normal' },
        { type: 'text', x: 560, y: 440, text: 'red passes through', size: 16, fill: 'red', anchor: 'start', weight: 'normal' },
      ],
    },
    {
      id: 'takeaway',
      caption: 'Blue scatters most. At sunset, the long path leaves red.',
      elements: [
        { type: 'text', x: 70, y: 482, text: 'Short blue waves scatter most → blue sky; at sunset red survives.', size: 19, fill: 'green', anchor: 'start', weight: 'bold' },
      ],
    },
  ],
}

const derivativeScene: Scene = {
  title: 'What Is a Derivative?',
  steps: [
    {
      id: 'def',
      caption: 'A derivative is the slope of a curve at one instant.',
      elements: [
        { type: 'text', x: 40, y: 60, text: 'What Is a Derivative?', size: 30, fill: 'ink', anchor: 'start', weight: 'bold' },
        { type: 'rect', x: 36, y: 70, w: 420, h: 10, fill: 'yellow', stroke: undefined, r: 3 },
        { type: 'text', x: 40, y: 105, text: 'Derivative = instantaneous slope = limit of secant slopes.', size: 21, fill: 'ink', anchor: 'start', weight: 'normal' },
      ],
    },
    {
      id: 'curve',
      caption: 'Draw the curve and pick one point.',
      elements: [
        { type: 'axes', x: 80, y: 390, w: 620, h: 260, xLabel: 'x', yLabel: 'y' },
        { type: 'curve', points: Array.from({ length: 17 }, (_, i) => [120 + i * 34, 330 - ((120 + i * 34 - 390) ** 2) / 330] as [number, number]), color: 'blue', width: 3 },
        { type: 'dot', cx: 420, cy: 330 - (30 ** 2) / 320, r: 8, width: 2.5, fill: 'red' },
        { type: 'text', x: 440, y: 250, text: 'this point', size: 19, fill: 'red', anchor: 'start', weight: 'normal' },
      ],
    },
    {
      id: 'tangent',
      caption: 'Zoom in: the secant becomes the tangent.',
      elements: [
        { type: 'line', x1: 330, y1: 290, x2: 510, y2: 268, color: 'red', width: 4, marker: true },
        { type: 'text', x: 300, y: 420, text: 'slope of tangent = derivative', size: 22, fill: 'ink', anchor: 'start', weight: 'bold' },
      ],
    },
    {
      id: 'trap',
      caption: 'Watch out: average slope is not the instant slope.',
      elements: [
        { type: 'rect', x: 60, y: 460, w: 700, h: 34, fill: 'paper', stroke: 'red', r: 10 },
        { type: 'text', x: 80, y: 483, text: 'Trap: average slope over an interval ≠ derivative at a point.', size: 17, fill: 'red', anchor: 'start', weight: 'normal' },
      ],
    },
  ],
}

const electrochemScene: Scene = {
  title: 'Nernst Equation (at 298 K)',
  steps: [
    {
      id: 'equation',
      caption: 'Cell potential changes as the reaction quotient Q changes.',
      explanation: 'At 298 kelvin, start with the standard cell potential and subtract a correction for the current reaction quotient. The highlighted fraction is 0.05916 volts divided by the number of electrons transferred in the balanced reaction.',
      elements: [
        { type: 'text', x: 40, y: 60, text: 'Nernst Equation (at 298 K)', size: 29, fill: 'ink', anchor: 'start', weight: 'bold' },
        { type: 'text', x: 40, y: 125, text: 'E(cell) = E°(cell) −', size: 26, fill: 'blue', anchor: 'start', weight: 'bold' },
        { type: 'rect', x: 261, y: 89, w: 102, h: 60, fill: 'yellow', r: 9 },
        { type: 'text', x: 312, y: 111, text: '0.05916 V', size: 18, fill: 'blue', anchor: 'middle', weight: 'normal' },
        { type: 'line', x1: 272, y1: 117, x2: 352, y2: 117, color: 'blue', width: 2, marker: false },
        { type: 'text', x: 312, y: 139, text: 'n', size: 19, fill: 'blue', anchor: 'middle', weight: 'normal' },
        { type: 'text', x: 374, y: 125, text: 'log₁₀ Q', size: 26, fill: 'blue', anchor: 'start', weight: 'normal' },
        { type: 'text', x: 40, y: 175, text: 'n = electrons moved, Q = reaction quotient', size: 20, fill: 'ink', anchor: 'start', weight: 'normal' },
      ],
    },
    {
      id: 'cells',
      caption: 'Two half-cells: magnesium and copper.',
      elements: [
        { type: 'rect', x: 90, y: 240, w: 200, h: 150, fill: 'paper', stroke: 'ink', r: 8 },
        { type: 'rect', x: 510, y: 240, w: 200, h: 150, fill: 'paper', stroke: 'ink', r: 8 },
        { type: 'text', x: 190, y: 300, text: 'Mg → Mg²⁺ + 2e⁻', size: 18, fill: 'ink', anchor: 'middle', weight: 'normal' },
        { type: 'text', x: 610, y: 300, text: 'Cu²⁺ + 2e⁻ → Cu', size: 18, fill: 'ink', anchor: 'middle', weight: 'normal' },
        { type: 'line', x1: 290, y1: 315, x2: 510, y2: 315, color: 'blue', width: 3, marker: true },
        { type: 'text', x: 400, y: 300, text: 'e⁻ flow', size: 17, fill: 'blue', anchor: 'middle', weight: 'normal' },
      ],
    },
    {
      id: 'check',
      caption: 'Check E° first, then use Q.',
      elements: [
        { type: 'text', x: 60, y: 440, text: 'n = 2; Q ≈ [Mg²⁺]/[Cu²⁺] in dilute solution', size: 21, fill: 'green', anchor: 'start', weight: 'bold' },
        { type: 'text', x: 60, y: 480, text: 'Trap: flip the sign when the reaction is reversed.', size: 18, fill: 'red', anchor: 'start', weight: 'normal' },
      ],
    },
  ],
}

export const magnesiumCopperLesson = {
  narration: 'Magnesium is oxidized and copper ions are reduced: Mg + Cu²⁺ → Mg²⁺ + Cu. For this reaction, Q is the activity of Mg²⁺ divided by the activity of Cu²⁺. In dilute solution, the example concentrations give Q ≈ 0.010/0.100 = 0.10. Since log₁₀(0.10) = −1, the cell potential at 298 K is 0.02958 V above its standard value.',
  studyNotes: 'Definition\nAt 298 K, E = E° − (0.05916 V/n) log₁₀ Q.\n\nWorked example\nMg(s) + Cu²⁺(aq) → Mg²⁺(aq) + Cu(s) transfers two electrons. Pure solids have unit activity. Q = a(Mg²⁺)/a(Cu²⁺) ≈ 0.010/0.100 = 0.10 in dilute solution. So E − E° = −(0.05916 V/2)(−1) = +0.02958 V. With E° ≈ 2.71 V, E ≈ 2.74 V.\n\nCommon mistake\nPutting Cu²⁺ on top gives Q ≈ 10 and incorrectly predicts E ≈ 2.68 V for the same reaction. Read the balanced equation in the direction shown: Mg²⁺ is produced, so its activity belongs in the numerator.',
  question: 'If the two ion concentrations are equal in a dilute solution, what is Q and how does E compare with E°?',
  finished: false,
  scene: {
    title: electrochemScene.title,
    steps: [
      electrochemScene.steps[0]!,
      {
        ...electrochemScene.steps[1]!,
        explanation: 'Magnesium metal loses two electrons, and copper ions gain them, so n = 2. Read the net reaction from left to right: Mg²⁺ is produced and Cu²⁺ is consumed. Both pure metals have unit activity, so they drop out of Q.',
        elements: [
          ...electrochemScene.steps[1]!.elements,
          { type: 'text', x: 40, y: 214, text: 'Mg(s) + Cu²⁺(aq) → Mg²⁺(aq) + Cu(s)', size: 22, fill: 'ink', anchor: 'start', weight: 'bold' },
        ],
      },
      {
        id: 'quotient-mistake',
        caption: 'Cross out the inverted quotient.',
        explanation: 'Putting Cu²⁺ over Mg²⁺ gives 10 and would incorrectly lower E by 0.02958 V. Q follows products over reactants for the reaction as written; it does not follow the order of the half-cells.',
        elements: [
          { type: 'text', x: 40, y: 418, text: 'Inverted:', size: 20, fill: 'red', anchor: 'start', weight: 'bold' },
          { type: 'text', x: 142, y: 418, text: 'Q ≈ [Cu²⁺]/[Mg²⁺] = 0.100/0.010 = 10', size: 20, fill: 'red', anchor: 'start', weight: 'normal', marks: ['strike'] },
        ],
      },
      {
        id: 'worked-example',
        caption: 'Calculate Q, then substitute into the equation.',
        explanation: 'Put the product Mg²⁺ on top and the reactant Cu²⁺ below. Using dilute-solution concentrations of 0.010 M and 0.100 M respectively gives Q ≈ 0.10. Its base-ten logarithm is minus one, so subtracting that negative term adds 0.02958 V to E°, giving about 2.74 V.',
        elements: [
          { type: 'text', x: 40, y: 449, text: 'Correct: Q ≈ [Mg²⁺]/[Cu²⁺] = 0.010/0.100 = 0.10', size: 21, fill: 'ink', anchor: 'start', weight: 'bold', marks: ['highlight'] },
          { type: 'text', x: 40, y: 480, text: 'E ≈ 2.71 V − (0.05916 V/2)(−1) ≈ 2.74 V', size: 22, fill: 'blue', anchor: 'start', weight: 'bold' },
        ],
      },
    ],
  } satisfies Scene,
}

const microwaveScene: Scene = {
  title: 'How a Microwave Heats Food',
  steps: [
    {
      id: 'idea',
      caption: 'Key idea: microwaves make water molecules rotate.',
      explanation: 'A microwave sends electromagnetic waves through the food. Water molecules are slightly positive on one side and negative on the other, so the changing electric field makes them flip back and forth. That motion becomes heat.',
      elements: [
        { type: 'text', x: 40, y: 52, text: 'How a Microwave Heats Food', size: 28, fill: 'ink', anchor: 'start', weight: 'bold' },
        { type: 'rect', x: 60, y: 92, w: 680, h: 26, r: 6, fill: 'yellow' },
        { type: 'text', x: 72, y: 112, text: 'Key point: energy → molecule rotation → heat', size: 19, fill: 'ink', anchor: 'start', weight: 'bold', marks: ['highlight'] },
      ],
    },
    {
      id: 'oven',
      caption: 'Inside the oven: waves bounce and reach the food.',
      explanation: 'The metal walls keep the waves inside and reflect them. A rotating plate moves the food so the heating is more even. The waves do not heat the air much; they act mainly on water in the food.',
      elements: [
        { type: 'rect', x: 60, y: 150, w: 330, h: 210, fill: 'paper', stroke: 'ink', r: 8 },
        { type: 'line', x1: 90, y1: 210, x2: 350, y2: 210, color: 'blue', width: 2.5, dash: '8 6', marker: false },
        { type: 'line', x1: 90, y1: 260, x2: 350, y2: 260, color: 'blue', width: 2.5, dash: '8 6', marker: false },
        { type: 'text', x: 72, y: 180, text: 'metal walls reflect waves', size: 15, fill: 'blue', anchor: 'start', weight: 'normal' },
        { type: 'rect', x: 155, y: 300, w: 140, h: 45, fill: 'yellow', stroke: 'ink', r: 6 },
        { type: 'text', x: 225, y: 330, text: 'food (water)', size: 16, fill: 'ink', anchor: 'middle', weight: 'normal' },
        { type: 'text', x: 420, y: 175, text: '1. Waves enter the cavity', size: 19, fill: 'ink', anchor: 'start', weight: 'normal' },
        { type: 'text', x: 420, y: 220, text: '2. Water molecules rotate', size: 19, fill: 'ink', anchor: 'start', weight: 'normal' },
        { type: 'text', x: 420, y: 265, text: '3. Rotation becomes heat', size: 19, fill: 'ink', anchor: 'start', weight: 'normal' },
      ],
    },
    {
      id: 'trap',
      caption: 'Common trap: it does not heat from the inside out.',
      explanation: 'Microwaves penetrate only a few centimetres. Heat then spreads by conduction. That is why a thick dish can stay cold in the middle and why resting time matters.',
      elements: [
        { type: 'line', x1: 74, y1: 414, x2: 510, y2: 414, color: 'red', width: 2, marker: false },
        { type: 'rect', x: 60, y: 392, w: 680, h: 34, r: 6, fill: 'paper', stroke: 'red' },
        { type: 'text', x: 74, y: 415, text: 'Trap: penetration is shallow — heat spreads by conduction.', size: 19, fill: 'red', anchor: 'start', weight: 'bold' },
      ],
    },
    {
      id: 'takeaway',
      caption: 'Takeaway: water is the target, not the air.',
      explanation: 'Microwaves couple strongly to water molecules. Dry materials heat poorly, which is why a dry plate stays cool while watery food gets hot.',
      elements: [
        { type: 'text', x: 60, y: 460, text: 'Takeaway: more water → stronger heating; low-water items stay cool.', size: 19, fill: 'green', anchor: 'start', weight: 'bold' },
      ],
    },
  ],
}

export function findTopicScene(topic: string): Scene | null {
  const text = topic.toLowerCase()
  if (/microwave|heating food|microwaves/.test(text)) return microwaveScene
  if (/sky|sunset|scatter|blue light|rayleigh/.test(text)) return skyScene
  if (/derivat|tangent|slope of a curve/.test(text)) return derivativeScene
  if (/nernst|electrochem|cell potential|voltaic|galvanic/.test(text)) return electrochemScene
  return null
}
