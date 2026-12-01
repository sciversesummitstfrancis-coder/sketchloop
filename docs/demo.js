const board = document.querySelector('#board')
const sceneRoot = document.querySelector('#scene')
const replay = document.querySelector('#replay')
const caption = document.querySelector('#caption')
const voice = document.querySelector('#voice')
const course = document.querySelector('#course')
const lessonTitle = document.querySelector('#lesson-title')
const lessonDesc = document.querySelector('#lesson-desc')
const lessonFill = document.querySelector('#lesson-fill')
const scrollFill = document.querySelector('#scroll-fill')
const subjectButtons = [...document.querySelectorAll('[data-subject]')]
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

const svgNS = 'http://www.w3.org/2000/svg'
const text = (x, y, value, cls, reveal, extra = '') =>
  `<text class="rv ${cls}" data-r="${reveal}" x="${x}" y="${y}" ${extra}>${value}</text>`
const stroke = (d, cls, reveal, color = 'teal') =>
  `<path class="rv-stroke ${cls} ${color}-stroke" data-r="${reveal}" d="${d}" pathLength="1" fill="none"/>`
const group = (reveal, inner) => `<g class="rv" data-r="${reveal}">${inner}</g>`
const dot = (cx, cy, r, cls) => `<circle class="rv ${cls}" data-r="4" cx="${cx}" cy="${cy}" r="${r}"/>`

const scenes = {
  math: {
    course: 'MATH · EIGENVECTORS',
    title: 'Sketchloop computes an eigenvector and draws both arrows on the same line',
    desc: 'Row one gives three, row two gives three. The input arrow (1,1) and output arrow (3,3) lie on the same diagonal, so the output is three times as long.',
    markup: `
      ${text(36, 52, 'What stays on its line?', 'board-title', 1)}
      ${text(36, 92, 'A(1, 1) = (3, 3) = 3 × (1, 1)', 'eq-main', 2)}
      ${text(36, 132, 'row 1: 2·1 + 1·1 = 3', 'eq-sm', 3)}
      ${text(330, 132, 'row 2: 1·1 + 2·1 = 3', 'eq-sm', 4)}
      ${stroke('M60 370 H 380 M100 400 V 175', 'axis', 1, 'grey')}
      ${stroke('M100 370 L 145 325 M132 328 L145 325 L142 338', '', 5, 'violet')}
      ${stroke('M100 370 L 280 190 M254 194 L280 190 L275 216', '', 6, 'teal')}
      ${text(150, 318, '(1, 1)', 'label violet-text', 5)}
      ${text(288, 186, '(3, 3)', 'label teal-text', 6)}
      ${group(7, text(380, 250, 'same direction', 'note teal-text', 7) + text(380, 284, '3× longer', 'note teal-text', 7) + stroke('M356 264 Q368 258 376 248 M356 264 Q368 270 376 282', '', 7))}
    `,
    steps: [
      '“This is the matrix. We need to know what it does to a vector.”',
      '“A times one, one is three, three. Now let’s prove it from the rows.”',
      '“First row: two times one plus one times one gives three.”',
      '“Second row: one times one plus two times one also gives three.”',
      '“Here is the input arrow, one, one, on the diagonal.”',
      '“The output is three, three — same line, three times as long.”',
      '“That is the test. Same line means it is an eigenvector.”',
    ],
  },
  physics: {
    course: 'PHYSICS · FORCES',
    title: 'Sketchloop draws opposing forces and the resulting acceleration',
    desc: 'An applied force of eight newtons points right, friction of two newtons points left, and the net six-newton force accelerates the two-kilogram mass right at three metres per second squared.',
    markup: `
      ${text(36, 52, 'Which way does it accelerate?', 'board-title', 1)}
      ${text(36, 92, 'F = ma = (8 − 2) = 6 N', 'eq-main', 2)}
      ${text(36, 132, 'applied: 8 N to the right', 'eq-sm', 3)}
      ${text(330, 132, 'friction: 2 N to the left', 'eq-sm', 4)}
      ${stroke('M60 330 L 280 330 M260 320 L280 330 L260 340', '', 3, 'teal')}
      ${stroke('M280 300 L 170 300 M190 290 L170 300 L190 310', '', 4, 'violet')}
      ${text(150, 316, '8 N', 'label teal-text', 3)}
      ${text(195, 286, '2 N', 'label violet-text', 4)}
      ${stroke('M60 390 L 200 390 M180 380 L200 390 L180 400', '', 5, 'teal')}
      ${text(210, 408, '6 N net', 'label teal-text', 5)}
      ${group(6, text(380, 250, 'a = 3 m/s²', 'note teal-text', 6) + text(380, 284, 'direction: right', 'note teal-text', 6))}
    `,
    steps: [
      '“Two forces act on the block. One is applied, one is friction.”',
      '“Net force is mass times acceleration, so we need the net force first.”',
      '“The applied force is eight newtons to the right — this teal arrow.”',
      '“Friction is two newtons the other way. It opposes the motion.”',
      '“Eight minus two leaves six newtons to the right.”',
      '“Divide by two kilograms and the acceleration is three right.”',
    ],
  },
  chemistry: {
    course: 'CHEMISTRY · ELECTROCHEMISTRY',
    title: 'Sketchloop traces the electrons through a zinc–copper cell',
    desc: 'Zinc loses two electrons at the anode; they travel along the wire to the copper cathode, where copper ions gain them. The cell produces about 1.10 volts.',
    markup: `
      ${text(36, 52, 'Follow the electrons', 'board-title', 1)}
      ${text(36, 92, 'Zn → Zn²⁺ + 2e⁻   ·   Cu²⁺ + 2e⁻ → Cu', 'eq-main', 2)}
      ${text(36, 132, 'zinc anode: oxidation', 'eq-sm', 3)}
      ${text(330, 132, 'copper cathode: reduction', 'eq-sm', 4)}
      ${stroke('M120 370 H 520', 'axis', 1, 'grey')}
      ${stroke('M133 350 V 200 M507 200 V 350', '', 3, 'grey')}
      ${group(3, `<rect class="rv" data-r="3" x="120" y="210" width="26" height="140" fill="#ddd2ea" stroke="#6b37c6" stroke-width="2"/>`)}
      ${group(4, `<rect class="rv" data-r="4" x="494" y="210" width="26" height="140" fill="#d4f2ea" stroke="#10806c" stroke-width="2"/>`)}
      ${stroke('M146 210 V 165 Q 320 130 494 165 V 210 M474 160 L494 165 L478 180', '', 5, 'teal')}
      ${text(96, 392, 'zinc anode', 'label violet-text', 3)}
      ${text(452, 392, 'copper cathode', 'label teal-text', 4)}
      ${group(6, text(268, 200, 'e⁻ flow →', 'note teal-text', 6) + text(268, 234, 'cell +1.10 V', 'note teal-text', 6))}
    `,
    steps: [
      '“This cell has two electrodes in solution, joined by a wire.”',
      '“Zinc loses two electrons; copper ions gain them. Let’s watch where they go.”',
      '“At the zinc anode, zinc becomes ions and releases two electrons.”',
      '“At the copper cathode, ions accept those electrons and plate as copper.”',
      '“The electrons travel along the wire from zinc to copper.”',
      '“That flow is the current, and the cell voltage is about 1.10 volts.”',
    ],
  },
  biology: {
    course: 'BIOLOGY · MEMBRANE TRANSPORT',
    title: 'Sketchloop shows a vesicle fusing with the cell membrane',
    desc: 'A vesicle carrying cargo moves to the membrane, fuses with it, and releases the cargo outside the cell in a process called exocytosis.',
    markup: `
      ${text(36, 52, 'How cargo leaves the cell', 'board-title', 1)}
      ${text(36, 92, 'vesicle + membrane → exocytosis', 'eq-main', 2)}
      ${text(36, 132, 'inside the cell', 'eq-sm', 3)}
      ${text(390, 132, 'outside the cell', 'eq-sm', 4)}
      ${stroke('M340 175 V 390', 'axis', 1, 'grey')}
      ${group(3, `<circle class="rv" data-r="3" cx="220" cy="300" r="36" fill="#e8ddf7" stroke="#6b37c6" stroke-width="3"/><text class="rv label violet-text" data-r="3" x="190" y="306">cargo</text>`)}
      ${stroke('M256 300 L 430 300 M410 290 L430 300 L410 310', '', 5, 'teal')}
      ${group(6, dot(452, 278, 7, 'teal-fill') + dot(474, 312, 6, 'teal-fill') + dot(442, 338, 5, 'teal-fill'))}
      ${text(150, 372, 'vesicle', 'label violet-text', 3)}
      ${text(348, 380, 'membrane', 'label violet-text', 1)}
      ${group(6, text(392, 250, 'fusion', 'note teal-text', 6) + text(392, 284, 'release outside', 'note teal-text', 6))}
    `,
    steps: [
      '“The membrane separates the inside of the cell from the outside.”',
      '“A vesicle carries cargo that needs to leave the cell.”',
      '“Here is the vesicle, packaged with its cargo, moving toward the membrane.”',
      '“Exocytosis is the name for this exit route.”',
      '“The vesicle moves up to the membrane and makes contact.”',
      '“It fuses, opens, and the cargo is released outside.”',
    ],
  },
  exam: {
    course: 'EXAM PREP · LIMITS',
    title: 'Sketchloop factors and cancels before substituting into a limit',
    desc: 'The expression x squared minus one over x minus one is factored, the common x minus one term is cancelled, and substituting x equals one gives the limit two.',
    markup: `
      ${text(36, 52, 'Cancel before you plug in', 'board-title', 1)}
      ${text(36, 92, '(x² − 1)/(x − 1)  →  2', 'eq-main', 2)}
      ${text(36, 132, 'x² − 1 = (x − 1)(x + 1)', 'eq-sm', 3)}
      ${text(36, 166, 'cancel (x − 1), then substitute x = 1', 'eq-sm', 4)}
      ${text(150, 250, '(x − 1)(x + 1) / (x − 1)', 'eq-big', 5)}
      ${stroke('M150 222 L 252 222 M150 274 L 252 274', '', 6, 'teal')}
      ${text(210, 350, '= x + 1  →  2', 'eq-big teal-text', 7)}
      ${group(7, text(400, 250, 'no 0/0', 'note teal-text', 7) + text(400, 284, 'limit = 2', 'note teal-text', 7))}
    `,
    steps: [
      '“Substituting one straight away gives zero over zero, so we cannot do that.”',
      '“The target is the limit, which turns out to be two.”',
      '“Factor the numerator: x squared minus one is x minus one times x plus one.”',
      '“Now both top and bottom share an x minus one factor.”',
      '“Write the fraction with the factor visible on both sides.”',
      '“Cancel the matching x minus one terms — this is the step that avoids zero over zero.”',
      '“Substitute one into x plus one and the limit is two.”',
    ],
  },
}

let timer
let current = 'math'

function showThrough(step) {
  sceneRoot.querySelectorAll('[data-r]').forEach((element) => {
    element.classList.toggle('shown', Number(element.dataset.r) <= step)
  })
  lessonFill.style.transform = `scaleX(${(step + 1) / scenes[current].steps.length})`
}

function stop() {
  clearTimeout(timer)
  voice.classList.remove('playing')
}

function advance(step) {
  const scene = scenes[current]
  caption.textContent = scene.steps[step]
  showThrough(step)
  if (step + 1 < scene.steps.length && !reducedMotion.matches) {
    timer = setTimeout(() => advance(step + 1), 1150)
  } else {
    voice.classList.remove('playing')
  }
}

function play(subject) {
  stop()
  current = subject in scenes ? subject : 'math'
  const scene = scenes[current]
  sceneRoot.innerHTML = scene.markup
  course.textContent = scene.course
  lessonTitle.textContent = scene.title
  lessonDesc.textContent = scene.desc
  caption.textContent = '“Let’s work this one out on the board.”'
  sceneRoot.querySelectorAll('[data-r]').forEach((element) => element.classList.remove('shown'))
  lessonFill.style.transform = 'scaleX(0)'
  if (reducedMotion.matches) {
    sceneRoot.querySelectorAll('[data-r]').forEach((element) => element.classList.add('shown'))
    lessonFill.style.transform = 'scaleX(1)'
    caption.textContent = scene.steps.at(-1)
    return
  }
  board.getBoundingClientRect()
  board.classList.add('wiping')
  setTimeout(() => board.classList.remove('wiping'), 420)
  voice.classList.add('playing')
  timer = setTimeout(() => advance(0), 350)
}

replay.addEventListener('click', () => play(current))
subjectButtons.forEach((button) => {
  button.addEventListener('click', () => {
    subjectButtons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)))
    play(button.dataset.subject)
  })
})
reducedMotion.addEventListener('change', () => play(current))

function updateScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight
  scrollFill.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`
}
window.addEventListener('scroll', updateScroll, { passive: true })
updateScroll()

const reveals = document.querySelectorAll('.hero-copy, .stage, .subjects, .section, .downloads')
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible')
        observer.unobserve(entry.target)
      }
    })
  }, { threshold: .1 })
  reveals.forEach((element) => { element.classList.add('reveal'); observer.observe(element) })
} else {
  reveals.forEach((element) => element.classList.add('visible'))
}

play(current)
