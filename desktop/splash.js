const button = document.querySelector('#sound')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
let audio
let enabled = localStorage.getItem('splash-sound') !== 'off' && !reducedMotion.matches

async function play() {
  if (!audio) audio = new AudioContext()
  await audio.resume()
  if (!enabled) return

  const now = audio.currentTime
  const master = audio.createGain()
  master.gain.value = 0.18
  master.connect(audio.destination)

  // Filtered noise rises like water, then narrows to the scratch of a marker.
  const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  function sweep(start, duration, low, high, volume) {
    const noise = audio.createBufferSource()
    noise.buffer = buffer
    const filter = audio.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(low, start)
    filter.frequency.exponentialRampToValueAtTime(high, start + duration)
    const gain = audio.createGain()
    gain.gain.setValueAtTime(0.001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + duration * 0.4)
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration)
    noise.connect(filter).connect(gain).connect(master)
    noise.start(start, 0, duration)
  }

  function drop(offset, frequency) {
    const start = now + offset
    const tone = audio.createOscillator()
    const gain = audio.createGain()
    tone.frequency.setValueAtTime(frequency * 1.7, start)
    tone.frequency.exponentialRampToValueAtTime(frequency, start + 0.09)
    gain.gain.setValueAtTime(0.001, start)
    gain.gain.exponentialRampToValueAtTime(0.22, start + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.23)
    tone.connect(gain).connect(master)
    tone.start(start)
    tone.stop(start + 0.24)
  }

  sweep(now, 1.15, 220, 1250, 0.3)
  drop(0.2, 290)
  drop(0.48, 410)
  sweep(now + 0.94, 0.53, 1600, 2900, 0.1)
  drop(1.63, 660)
  drop(1.77, 880)
}

function update() {
  button.setAttribute('aria-pressed', String(enabled))
  if (enabled) play().catch(() => {})
  else if (audio) {
    audio.close().catch(() => {})
    audio = undefined
  }
}

button.hidden = false
button.addEventListener('click', () => {
  enabled = !enabled
  localStorage.setItem('splash-sound', enabled ? 'on' : 'off')
  update()
})
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    enabled = false
    update()
  }
})
update()
