import type { Scene } from './scene'

const parabola = Array.from({ length: 17 }, (_, i) => {
  const x = 120 + i * 34
  return [x, 340 - (x - 390) ** 2 / 330] as [number, number]
})

export const mathScene = {
  title: 'Where the curves meet',
  steps: [
    {
      id: 's1',
      caption: 'Draw both curves on the same axes.',
      elements: [
        { type: 'axes', x: 80, y: 380, w: 620, h: 270, xLabel: 'x', yLabel: 'y' },
        { type: 'curve', points: parabola, color: 'blue', width: 3 },
        { type: 'line', x1: 140, y1: 410, x2: 660, y2: 90, color: 'red', width: 3 },
        { type: 'text', x: 560, y: 110, text: 'y = 2x + 3', fill: 'red', size: 22 },
        { type: 'text', x: 150, y: 90, text: 'y = x²', fill: 'blue', size: 22 },
      ],
    },
    {
      id: 's2',
      caption: 'The crossing points are the solutions: A(−1, 1) and B(3, 9).',
      elements: [
        { type: 'dot', cx: 356, cy: 319, r: 8, fill: 'green' },
        { type: 'dot', cx: 492, cy: 200, r: 8, fill: 'green' },
        { type: 'text', x: 300, y: 300, text: 'A', fill: 'green', size: 26 },
        { type: 'text', x: 505, y: 185, text: 'B', fill: 'green', size: 26 },
      ],
    },
  ],
} as unknown as Scene

export const physicsScene = {
  title: 'Every force on the box',
  steps: [
    {
      id: 's1',
      caption: 'Start with the slope and the box.',
      elements: [
        { type: 'path', d: 'M90 410 L660 165', color: 'ink', width: 4 },
        { type: 'rect', x: 330, y: 250, w: 80, h: 55, fill: 'blue', stroke: 'ink', r: 4 },
        { type: 'text', x: 348, y: 285, text: '5 kg', fill: 'white', size: 22 },
      ],
    },
    {
      id: 's2',
      caption: 'Gravity, normal force and friction — one arrow at a time.',
      elements: [
        { type: 'line', x1: 370, y1: 278, x2: 370, y2: 400, color: 'red', width: 4, marker: true },
        { type: 'text', x: 382, y: 385, text: 'gravity 49 N', fill: 'red', size: 22 },
        { type: 'line', x1: 370, y1: 278, x2: 285, y2: 165, color: 'green', width: 4, marker: true },
        { type: 'text', x: 155, y: 150, text: 'normal', fill: 'green', size: 22 },
        { type: 'line', x1: 370, y1: 278, x2: 500, y2: 325, color: 'blue', width: 4, marker: true },
        { type: 'text', x: 505, y: 340, text: 'friction', fill: 'blue', size: 22 },
      ],
    },
  ],
} as unknown as Scene

export const chemScene = {
  title: 'Enzymes and inhibitors',
  steps: [
    {
      id: 's1',
      caption: 'Plot reaction speed against substrate concentration.',
      elements: [
        { type: 'axes', x: 80, y: 390, w: 620, h: 280, xLabel: 'substrate', yLabel: 'speed' },
        { type: 'curve', points: [[110, 380], [180, 250], [280, 165], [420, 130], [620, 122]], color: 'blue', width: 4 },
        { type: 'text', x: 470, y: 105, text: 'no inhibitor', fill: 'blue', size: 22 },
      ],
    },
    {
      id: 's2',
      caption: 'Competitive inhibition lowers the slope; noncompetitive lowers the ceiling.',
      elements: [
        { type: 'curve', points: [[110, 385], [200, 300], [320, 225], [460, 195], [620, 185]], color: 'red', width: 3 },
        { type: 'curve', points: [[110, 388], [200, 290], [320, 250], [460, 245], [620, 242]], color: 'green', width: 3 },
        { type: 'text', x: 470, y: 170, text: 'competitive', fill: 'red', size: 20 },
        { type: 'text', x: 470, y: 275, text: 'noncompetitive', fill: 'green', size: 20 },
      ],
    },
  ],
} as unknown as Scene

export const bioScene = {
  title: 'One gene from each parent',
  steps: [
    {
      id: 's1',
      caption: 'Put one parent’s alleles across the top and one down the side.',
      elements: [
        { type: 'rect', x: 220, y: 120, w: 360, h: 300, fill: 'white', stroke: 'ink', r: 4 },
        { type: 'line', x1: 220, y1: 180, x2: 580, y2: 180, color: 'ink', width: 2 },
        { type: 'line', x1: 220, y1: 240, x2: 580, y2: 240, color: 'ink', width: 2 },
        { type: 'line', x1: 220, y1: 300, x2: 580, y2: 300, color: 'ink', width: 2 },
        { type: 'line', x1: 400, y1: 120, x2: 400, y2: 420, color: 'ink', width: 2 },
        { type: 'text', x: 310, y: 168, text: 'IA', fill: 'blue', size: 26 },
        { type: 'text', x: 490, y: 168, text: 'i', fill: 'blue', size: 26 },
        { type: 'text', x: 150, y: 225, text: 'IB', fill: 'red', size: 26 },
        { type: 'text', x: 150, y: 345, text: 'i', fill: 'red', size: 26 },
      ],
    },
    {
      id: 's2',
      caption: 'Four boxes, four possible children: AB, A, B or O.',
      elements: [
        { type: 'text', x: 310, y: 225, text: 'AB', fill: 'ink', size: 30 },
        { type: 'text', x: 490, y: 225, text: 'A', fill: 'ink', size: 30 },
        { type: 'text', x: 310, y: 285, text: 'B', fill: 'ink', size: 30 },
        { type: 'text', x: 490, y: 285, text: 'O', fill: 'ink', size: 30 },
        { type: 'text', x: 310, y: 345, text: 'A', fill: 'ink', size: 30 },
        { type: 'text', x: 490, y: 345, text: 'O', fill: 'ink', size: 30 },
        { type: 'text', x: 310, y: 405, text: 'O', fill: 'ink', size: 30 },
        { type: 'text', x: 490, y: 405, text: 'O', fill: 'ink', size: 30 },
      ],
    },
  ],
} as unknown as Scene

export const historyScene = {
  title: 'Europe, 1914',
  steps: [
    {
      id: 's1',
      caption: 'Two alliance blocks, drawn as a simple map.',
      elements: [
        { type: 'rect', x: 70, y: 140, w: 300, h: 250, fill: 'paper', stroke: 'blue', r: 16 },
        { type: 'text', x: 100, y: 110, text: 'Triple Entente', fill: 'blue', size: 28 },
        { type: 'text', x: 120, y: 220, text: 'UK', fill: 'ink', size: 26 },
        { type: 'text', x: 120, y: 280, text: 'France', fill: 'ink', size: 26 },
        { type: 'text', x: 120, y: 340, text: 'Russia', fill: 'ink', size: 26 },
        { type: 'rect', x: 430, y: 140, w: 300, h: 250, fill: 'paper', stroke: 'red', r: 16 },
        { type: 'text', x: 460, y: 110, text: 'Central Powers', fill: 'red', size: 28 },
        { type: 'text', x: 480, y: 220, text: 'Germany', fill: 'ink', size: 26 },
        { type: 'text', x: 480, y: 280, text: 'Austria-Hungary', fill: 'ink', size: 22 },
        { type: 'text', x: 480, y: 340, text: 'Ottoman Empire', fill: 'ink', size: 22 },
      ],
    },
    {
      id: 's2',
      caption: 'A chain of alliances turned one shot into a world war.',
      elements: [
        { type: 'line', x1: 370, y1: 265, x2: 430, y2: 265, color: 'yellow', width: 8, marker: true },
        { type: 'text', x: 240, y: 445, text: 'local crisis → alliance → alliance → war', fill: 'green', size: 24 },
      ],
    },
  ],
} as unknown as Scene

export const reelScene = {
  title: 'Projectile motion',
  steps: [
    {
      id: 's1',
      caption: 'Two motions at once: forward stays steady, gravity pulls down.',
      elements: [
        { type: 'line', x1: 90, y1: 190, x2: 350, y2: 190, color: 'ink', width: 4 },
        { type: 'line', x1: 130, y1: 190, x2: 130, y2: 400, color: 'ink', width: 3 },
        { type: 'line', x1: 310, y1: 190, x2: 310, y2: 400, color: 'ink', width: 3 },
        { type: 'line', x1: 60, y1: 400, x2: 620, y2: 400, color: 'ink', width: 4 },
        { type: 'text', x: 150, y: 140, text: 'A: dropped', fill: 'blue', size: 24 },
        { type: 'text', x: 360, y: 140, text: 'B: thrown sideways', fill: 'red', size: 24 },
      ],
    },
    {
      id: 's2',
      caption: 'A is dropped, B is thrown sideways. Which lands first?',
      elements: [
        { type: 'dot', cx: 130, cy: 260, r: 9, fill: 'blue' },
        { type: 'dot', cx: 310, cy: 260, r: 9, fill: 'red' },
        { type: 'line', x1: 350, y1: 240, x2: 500, y2: 240, color: 'graphite', width: 2, dash: '6 5', marker: true },
        { type: 'line', x1: 130, y1: 275, x2: 130, y2: 355, color: 'blue', width: 3, marker: true },
        { type: 'line', x1: 310, y1: 275, x2: 310, y2: 355, color: 'red', width: 3, marker: true },
      ],
    },
    {
      id: 's3',
      caption: 'Nope — they land together! After the throw, only gravity pulls.',
      elements: [
        { type: 'dot', cx: 130, cy: 390, r: 10, fill: 'blue' },
        { type: 'dot', cx: 540, cy: 390, r: 10, fill: 'red' },
        { type: 'text', x: 215, y: 460, text: 'same time ✓   different distance', fill: 'green', size: 26 },
      ],
    },
  ],
} as unknown as Scene

export const SUBJECT_SCENES = [
  { name: 'Math', scene: mathScene, caption: 'Where do the two curves meet? Draw it and you just see it.' },
  { name: 'Physics', scene: physicsScene, caption: 'Every force on the box, one arrow at a time.' },
  { name: 'Chemistry', scene: chemScene, caption: 'What an inhibitor does to reaction speed, at a glance.' },
  { name: 'Biology', scene: bioScene, caption: 'One gene from each parent, four combos, one little grid.' },
  { name: 'History', scene: historyScene, caption: 'Europe, 1914: who was on whose side.' },
]
