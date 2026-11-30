import type { SceneStep } from '../scene'
import { parseScene } from '../scene'
import type { TutorRequest, TutorTurn } from './types'

type Mark = SceneStep['elements'][number]
const text = (x: number, y: number, label: string, size = 22, fill = 'ink', marks?: ('highlight' | 'underline')[]): Mark =>
  ({ type: 'text', x, y, text: label, size, fill, anchor: 'start', weight: 'normal', marks })
const path = (d: string, color = 'ink', fill?: string): Mark =>
  ({ type: 'path', d, color, fill, width: 2.5 })

export const daniellOpening: TutorTurn = {
  narration: 'A galvanic cell produces electricity; an electrolytic cell uses it. In the Daniell cell, follow the electrons and ions along separate paths, then calculate the standard voltage.',
  question: 'A student says, “The wire is still connected, so removing the salt bridge won’t stop the current.” Which particles lose their path, and what happens to the charge in each solution?',
  studyNotes: 'Galvanic vs. electrolytic (PDF pp. 1–3, 21)\nA galvanic cell supplies electrical energy from spontaneous redox; an electrolytic cell uses external electrical energy to drive nonspontaneous redox. Oxidation is always at the anode, reduction at the cathode.\n\nDaniell cell (PDF pp. 2–5, Fig. 2.1)\nZn(s) → Zn²⁺(aq) + 2e⁻ at the negative anode. Cu²⁺(aq) + 2e⁻ → Cu(s) at the positive cathode. Electrons travel through the wire from zinc to copper. Bridge anions move toward the zinc side as Zn²⁺ forms; bridge cations move toward the copper side as Cu²⁺ is consumed. These ion movements keep the solutions nearly electrically neutral.\n\nStandard voltage (PDF p. 5)\nSubtract the zinc reduction potential from the copper reduction potential: E°cell = 0.34 − (−0.76) = +1.10 V. The voltage can change when concentrations change (§2.3).',
  scene: {
    title: 'Unit 2 · Electrochemistry',
    steps: [
      {
        id: 'roadmap',
        caption: 'Start with energy flow, then trace a real cell.',
        explanation: 'First ask which way energy flows. Then follow what moves through the circuit.',
        elements: [
          text(42, 49, '1. Compare cells   →   2. Trace charges   →   3. Calculate voltage', 23),
          path('M42 59 Q340 64 697 59', '#8573df'),
        ],
      },
      {
        id: 'compare',
        caption: 'Galvanic cells supply electricity; electrolytic cells use it.',
        explanation: 'Spontaneous redox supplies electrical energy in a galvanic cell. An external power source drives nonspontaneous redox in an electrolytic cell. In both, the anode is where oxidation happens and the cathode is where reduction happens.',
        elements: [
          path('M42 91 L754 91 L754 208 L42 208 Z M42 128 L754 128 M42 168 L754 168 M190 91 L190 208 M466 91 L466 208', '#b9b0ce'),
          text(56, 118, 'Feature'), text(210, 118, 'Galvanic', 24, '#5843a7'), text(485, 118, 'Electrolytic', 24, '#087565'),
          text(56, 156, 'Energy'), text(210, 156, 'Chemical → electrical'), text(485, 156, 'Electrical → chemical'),
          text(56, 195, 'Reaction'), text(210, 195, 'Spontaneous'), text(485, 195, 'Driven by a power supply'),
        ],
      },
      {
        id: 'circuit',
        caption: 'Electrons travel through the wire from zinc to copper.',
        explanation: 'At the zinc anode, zinc atoms lose electrons and enter the solution as Zn²⁺. The electrons travel through the wire to the copper cathode, where Cu²⁺ gains electrons and becomes solid copper.',
        elements: [
          text(42, 252, 'Daniell cell · Fig. 2.1', 25),
          path('M62 365 L62 413 Q62 428 78 428 L177 428 Q193 428 193 413 L193 365 Z', '#bce9df', '#bce9df'),
          path('M231 365 L231 413 Q231 428 247 428 L346 428 Q362 428 362 413 L362 365 Z', '#c8e3fa', '#c8e3fa'),
          path('M62 343 L62 413 Q62 428 78 428 L177 428 Q193 428 193 413 L193 343 M231 343 L231 413 Q231 428 247 428 L346 428 Q362 428 362 413 L362 343'),
          { type: 'rect', x: 91, y: 324, w: 19, h: 81, r: 3, fill: '#b5becb', stroke: 'ink' },
          { type: 'rect', x: 315, y: 324, w: 19, h: 81, r: 3, fill: '#dba47f', stroke: 'ink' },
          path('M101 324 L101 286 L325 286 L325 324'),
          { type: 'line', x1: 173, y1: 286, x2: 253, y2: 286, color: '#5843a7', width: 3, marker: true },
          text(178, 278, 'e⁻ in wire', 18, '#5843a7'),
          text(67, 453, 'ZnSO₄(aq)', 19), text(255, 453, 'CuSO₄(aq)', 19),
          text(396, 299, 'Zn anode (−) · oxidation', 22),
          text(396, 331, 'Zn(s) → Zn²⁺(aq) + 2e⁻', 23, '#5843a7'),
          text(396, 369, 'Cu cathode (+) · reduction', 22),
          text(396, 401, 'Cu²⁺(aq) + 2e⁻ → Cu(s)', 23, '#5843a7'),
        ],
      },
      {
        id: 'salt-bridge',
        caption: 'Bridge ions keep both solutions nearly neutral.',
        explanation: 'Follow the two arrows down into the solutions. As Zn²⁺ forms on the left, negative ions move in from the bridge. As Cu²⁺ is used up on the right, positive ions move in. The bridge carries ions; the wire carries electrons.',
        elements: [
          path('M164 390 L164 350 Q164 334 180 334 L244 334 Q260 334 260 350 L260 390', '#087565'),
          { type: 'line', x1: 164, y1: 354, x2: 164, y2: 390, color: '#087565', width: 3, marker: true },
          { type: 'line', x1: 260, y1: 354, x2: 260, y2: 390, color: '#087565', width: 3, marker: true },
          text(174, 325, 'Salt bridge', 17, '#087565'),
           text(124, 414, 'Anions (−)', 15, '#087565'),
           text(243, 414, 'Cations (+)', 15, '#087565'),
        ],
      },
      {
        id: 'standard-voltage',
        caption: 'Subtract the anode reduction potential from the cathode’s.',
        explanation: 'Both listed values are reduction potentials. Subtract zinc’s negative 0.76 volts from copper’s positive 0.34 volts to get positive 1.10 volts under standard conditions. Changing the concentrations can change the voltage. Before we explore that, picture lifting the salt bridge out while leaving the wire in place.',
        elements: [
          text(396, 437, 'E°cell = E°red(cathode) − E°red(anode)', 19),
          text(396, 475, '0.34 V − (−0.76 V) = +1.10 V', 23, 'ink', ['highlight']),
        ],
      },
    ],
  },
}

const saltBridgeCorrection: TutorTurn = {
  narration: 'The salt bridge carries ions. Electrons travel from zinc to copper through the external wire. Without the bridge, the zinc solution tends positive as Zn²⁺ builds up, and the copper solution tends negative as Cu²⁺ is depleted. That charge imbalance quickly stops sustained current.',
  studyNotes: 'Bridge anions move into the zinc half-cell as oxidation adds Zn²⁺. Bridge cations move into the copper half-cell as reduction removes Cu²⁺, leaving excess negative charge if the bridge is absent. The working bridge keeps both solutions nearly electrically neutral.',
  scene: parseScene({
    title: 'Daniell cell · Two paths for charge',
    steps: [
      {
        ...daniellOpening.scene!.steps[2]!,
        elements: daniellOpening.scene!.steps[2]!.elements.slice(1),
      },
      daniellOpening.scene!.steps[3]!,
      {
        id: 'bridge-removed',
        caption: 'Without the bridge, charge imbalance stops sustained current.',
        explanation: 'Oxidation adds Zn²⁺ to the zinc solution, so it tends positive. Reduction removes Cu²⁺ from the copper solution, so it tends negative. These are solution charge trends without the bridge, separate from the electrode signs.',
        elements: [
          text(42, 64, 'If the bridge is removed', 28),
          text(42, 114, 'Zn solution: Zn²⁺ builds up → tends positive (+)', 24, '#5843a7'),
          text(42, 158, 'Cu solution: Cu²⁺ is depleted → tends negative (−)', 24, '#087565'),
          text(42, 205, 'The wire alone cannot sustain current.', 23, 'ink', ['underline']),
        ],
      },
    ],
  }),
}

const concentration: TutorTurn = {
  narration: 'Now let’s change the ion concentrations. For the Daniell reaction, Q is the zinc-ion activity divided by the copper-ion activity. In dilute solutions, use concentrations as an approximation. At 25 °C, increasing Q lowers the cell voltage.',
  question: 'At 25 °C, what happens to the voltage if you increase Cu²⁺ while keeping Zn²⁺ fixed?',
  studyNotes: 'For Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s), Q = a(Zn²⁺)/a(Cu²⁺). Pure solids are omitted and two electrons are transferred. At 25 °C, E = E° − (0.0592 V/2) log₁₀ Q. When Q = 1, E = E° = 1.10 V.',
  scene: parseScene({
    title: 'Daniell cell · Concentration and voltage',
    steps: [
      {
        id: 'reaction-quotient',
        caption: 'Put the dissolved product above the dissolved reactant.',
        explanation: 'Zinc ions are produced and copper ions are consumed. Pure solid zinc and copper are omitted from Q.',
        elements: [
          text(42, 58, 'Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)', 29),
          text(42, 111, 'Q ≈ [Zn²⁺] / [Cu²⁺]   (dilute solutions)', 25, '#5843a7', ['highlight']),
        ],
      },
      {
        id: 'nernst-voltage',
        caption: 'A larger reaction quotient lowers the voltage.',
        explanation: 'At 25 °C, with two electrons transferred, Q = 1 gives 1.10 V and Q = 10 gives approximately 1.07 V. More Cu²⁺ at fixed Zn²⁺ decreases Q and raises the voltage.',
        elements: [
          text(42, 182, 'At 25 °C: E = 1.10 V − (0.0592 V / 2) log₁₀ Q', 24),
          text(42, 265, 'Q = 1', 23), text(530, 265, 'Q = 10', 23),
          { type: 'line', x1: 154, y1: 259, x2: 504, y2: 302, color: '#5843a7', width: 3, marker: true },
          text(42, 309, '1.10 V', 25, '#5843a7'), text(530, 309, '≈ 1.07 V', 25, '#5843a7'),
        ],
      },
    ],
  }),
}

const openingTopic = /^(?:explain(?: this chapter)?|teach me electrochemistry|explain this chapter starting with galvanic vs electrolytic cells and the daniell cell)[.!]?$/i
const electronMisconception = /^(?:(?:i think|i thought|so),? +)?(?:(?:does )?(?:the )?salt bridge (?:carr(?:ies|y)|conducts?|passes|pass|transports?) (?:the )?electrons(?: between (?:the )?(?:two )?(?:solutions|half-cells))?|(?:do )?(?:the )?electrons (?:flow|travel|move|go|pass) through the salt bridge)(?:,? right)?[.!?]?$/i

export function curatedDaniellTurn(request: TutorRequest): TutorTurn | undefined {
  const [source] = request.attachments
  if (request.mode !== 'topic' || request.language !== 'en' || request.sceneOnly || request.boardToExplain
    || !openingTopic.test(request.topic.trim()) || request.attachments.length !== 1
    || !source || !/electrochemistry/i.test(source.text.slice(0, 3000))
    || !/daniell cell/i.test(source.text.slice(0, 8000))) return

  if (request.turnIndex === 0) return daniellOpening

  const previous = request.history.at(-1)
  if (previous?.role !== 'tutor') return
  const previousNarration = previous.content.split('\n', 1)[0]
  const userText = request.userText.trim()
  if (request.turnIndex === 1 && previousNarration === daniellOpening.narration
    && electronMisconception.test(userText) && saltBridgeCorrection.scene) return saltBridgeCorrection
  if (request.turnIndex === 2 && previousNarration === saltBridgeCorrection.narration
    && userText === 'Continue the lecture with the next key point.' && concentration.scene) return concentration
}
