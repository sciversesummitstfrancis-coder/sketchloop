const diagram = document.querySelector('#example')
const replay = document.querySelector('#replay')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

function playDrawing() {
  diagram.classList.remove('playing')
  diagram.getBoundingClientRect()
  diagram.classList.add('playing')
}

function updateMotion() {
  replay.hidden = reducedMotion.matches
  if (reducedMotion.matches) diagram.classList.remove('playing')
  else playDrawing()
}

replay.addEventListener('click', playDrawing)
reducedMotion.addEventListener('change', updateMotion)
updateMotion()
