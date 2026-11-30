import type { SceneElement } from '../scene'
import type { TutorTurn } from './types'

const label = (x: number, y: number, text: string): SceneElement =>
  ({ type: 'text', x, y, text, size: 23, anchor: 'start', weight: 'normal' })
const arrow = (x1: number, y1: number, x2: number, y2: number, color: string): SceneElement =>
  ({ type: 'line', x1, y1, x2, y2, color, width: 3, marker: true })

export function buildEigenvectorBoard(topic: string, answer?: string): TutorTurn | undefined {
  // This board compares (1, 1) and (1, 0) for small symmetric matrices with equal diagonals.
  const match = /^\s*show visually how \[\[(\d+),\s*(\d+)\],\s*\[(\d+),\s*(\d+)\]\] acts on \(1,\s*1\) and \(1,\s*0\)\. compute both and teach eigenvectors\.?\s*$/i.exec(topic)
  if (!match) return
  const [, a, b, c, d] = match.map(Number)
  if (a !== d || b !== c || a < 1 || b < 1 || a + b > 40) return
  if (answer && !/\(1,\s*0\).*eigenvector.*(?:longer|stretch)/i.test(answer)) return

  const sum = a + b
  const scale = Math.min(48, 115 / sum)
  const diagonal = {
    id: 'diagonal',
    caption: 'Both coordinates scale by the same factor.',
    explanation: `The first row gives ${a} plus ${b}. The second gives ${b} plus ${a}. Both equal ${sum}, so the image stays on the diagonal and the eigenvalue is ${sum}.`,
    elements: [
      label(42, 85, `A = [[${a}, ${b}], [${b}, ${a}]]`),
      label(42, 127, `A(1, 1) = (${a} + ${b}, ${b} + ${a}) = (${sum}, ${sum})`),
      label(42, 169, `= ${sum}(1, 1) → eigenvalue ${sum}`),
      arrow(95, 370, 95 + sum * scale, 370 - sum * scale, 'green'),
      arrow(95, 370, 95 + scale, 370 - scale, 'blue'),
      label(225, 274, 'Image stays on the same line'),
    ],
  }
  const horizontal = {
    id: 'horizontal',
    caption: 'A longer arrow can leave its original line.',
    explanation: `Multiplying by one, zero takes the first column: ${a}, ${b}. The blue arrow has no vertical component, but the red arrow does. That rules out one, zero as an eigenvector.`,
    elements: [
      label(425, 127, `A(1, 0) = (${a}, ${b})`),
      label(425, 169, 'Every multiple of (1, 0) has y = 0.'),
      arrow(455, 370, 455 + a * scale, 370 - b * scale, 'red'),
      arrow(455, 370, 455 + scale, 370, 'blue'),
      label(525, 405, 'Blue input · red image'),
    ],
  }
  return {
    narration: answer
      ? `It gets longer, but A(1, 0) = (${a}, ${b}) leaves the horizontal line. That makes it a non-example.`
      : 'An eigenvector is a nonzero vector whose image is a scalar multiple of it. Compare the two calculations to see what stays on the same line.',
    question: 'Try (0, 1). What is its image, and is it an eigenvector?',
    choices: [`(${b}, ${a}), not an eigenvector`, `(${b}, ${a}), an eigenvector`, `(0, ${a}), an eigenvector`],
    scene: {
      title: answer ? 'Eigenvector correction: longer is not enough' : 'Eigenvectors: two vectors, two outcomes',
      steps: answer ? [horizontal] : [diagonal, horizontal],
    },
  }
}

export const eigenvectorExample: TutorTurn = {
  narration: 'An eigenvector is a nonzero vector whose image is a scalar multiple of it. The image lies on the same line through the origin and can even be zero. A negative eigenvalue flips the arrow along that same line.',
  question: 'For this same matrix, what happens to v = (1, −1)?',
  choices: ['It stays unchanged', 'It triples in length', 'It leaves its original line'],
  scene: {
    title: 'Eigenvectors: what stays on its line?',
    steps: [
      {
        id: 'rule',
        caption: 'Test the line, not just the length.',
        explanation: 'An eigenvector is nonzero, and its image must be a scalar multiple of it. A negative multiplier flips the arrow along the same line.',
        elements: [label(44, 55, 'A = [[2, 1], [1, 2]]'), label(44, 96, 'Eigenvector test: Av = λv with v ≠ 0')],
      },
      {
        id: 'works',
        caption: 'The image stays on the diagonal.',
        explanation: 'To find the first output coordinate, use the first row: two times one plus one times one gives three. Use the second row for the second coordinate: one times one plus two times one also gives three. Compare the arrows: the green one is three times the blue one and stays on the same diagonal. That makes one, one an eigenvector with eigenvalue three.',
        elements: [
          label(44, 143, 'First row: 2·1 + 1·1 = 3'),
          label(44, 176, 'Second row: 1·1 + 2·1 = 3'),
          label(44, 209, 'A(1, 1) = (3, 3) = 3(1, 1)'),
          arrow(108, 418, 252, 274, 'green'),
          arrow(108, 418, 156, 370, 'blue'),
          label(260, 271, 'Av = (3, 3)'),
          label(160, 373, 'v = (1, 1)'),
        ],
      },
      {
        id: 'counterexample',
        caption: 'Getting longer does not make a vector an eigenvector.',
        explanation: 'Now try one, zero. The first row gives two times one plus one times zero, or two. The second row gives one times one plus two times zero, or one. Look at the red arrow: its second coordinate is one. Any multiple of the horizontal blue arrow has second coordinate zero. So the red arrow is longer, but it is not a scalar multiple.',
        elements: [
          label(440, 143, 'First row: 2·1 + 1·0 = 2'),
          label(440, 176, 'Second row: 1·1 + 2·0 = 1'),
          label(440, 209, 'A(1, 0) = (2, 1): off the x-axis'),
          arrow(481, 418, 577, 370, 'red'),
          arrow(481, 418, 529, 418, 'blue'),
          label(583, 370, 'Av = (2, 1)'),
          label(536, 437, 'v = (1, 0)'),
        ],
      },
    ],
  },
}

export const eigenvectorCorrection: TutorTurn = {
  narration: 'You’re right that the arrow gets longer. But A(1, 0) = (2, 1), so it leaves the x-axis. No multiple of (1, 0) can have a nonzero second coordinate. That means (1, 0) is not an eigenvector.',
  question: 'Try (0, 1) instead. What is its image, and is it an eigenvector?',
  choices: ['(1, 2), not an eigenvector', '(1, 2), an eigenvector', '(0, 2), an eigenvector'],
  scene: {
    title: 'Eigenvector correction: longer is not enough',
    steps: [
      {
        id: 'multiply',
        caption: 'Use the first column of A.',
        explanation: 'Multiplying by one, zero takes the first column of A, giving two, one.',
        elements: [
          label(44, 68, 'A(1, 0) = (2·1 + 1·0, 1·1 + 2·0) = (2, 1)'),
          arrow(115, 383, 198, 383, 'blue'),
          label(206, 391, 'Input: (1, 0)'),
        ],
      },
      {
        id: 'compare',
        caption: 'A scalar multiple would still lie on the x-axis.',
        explanation: 'The red arrow has a vertical component, so it is not a multiple of the blue arrow. Longer does not mean eigenvector.',
        elements: [
          arrow(115, 383, 281, 300, 'red'),
          label(289, 301, 'Image: (2, 1)'),
          label(44, 155, 'Every multiple of (1, 0) has second coordinate 0.'),
        ],
      },
    ],
  },
}
