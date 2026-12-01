/* React Bits-inspired effects ported to vanilla JS so the site stays static on GitHub Pages.
   Sources: reactbits.dev — Split Text, Blur Text, Spotlight Card, Glare Hover,
   Star Border, Click Spark, Dot Grid, Magnet. All effects respect reduced motion. */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  /* Split Text — characters enter with blur and rotation, staggered by index. */
  function splitText(element) {
    if (element.dataset.split === 'done') return
    let index = 0
    const makeChar = (letter) => {
      const span = document.createElement('span')
      span.className = 'rb-char'
      span.style.setProperty('--i', String(index++))
      span.textContent = letter
      return span
    }
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const pieces = child.textContent.split(/(\s+)/).filter(Boolean)
          const replacement = pieces.map((piece) => {
            if (/^\s+$/.test(piece)) return document.createTextNode(piece)
            const word = document.createElement('span')
            word.className = 'rb-word'
            ;[...piece].forEach((letter) => word.append(makeChar(letter)))
            return word
          })
          child.replaceWith(...replacement)
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
          walk(child)
        }
      })
    }
    walk(element)
    element.dataset.split = 'done'
  }

  /* Blur Text — words resolve from blur as their section enters the viewport. */
  function blurText(element) {
    if (element.dataset.blur === 'done' || !element.textContent.trim()) return
    const words = element.textContent.split(/\s+/).filter(Boolean)
    element.textContent = ''
    words.forEach((word, index) => {
      const span = document.createElement('span')
      span.className = 'rb-blur-word'
      span.style.setProperty('--i', String(index))
      span.textContent = word
      element.append(span, document.createTextNode(' '))
    })
    element.dataset.blur = 'done'
  }

  const heroTitle = document.querySelector('#hero-title')
  if (heroTitle) splitText(heroTitle)
  document.querySelectorAll('h2').forEach(blurText)

  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('rb-resolved')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: .35 })
    document.querySelectorAll('h2').forEach((element) => observer.observe(element))
  } else {
    document.querySelectorAll('h2').forEach((element) => element.classList.add('rb-resolved'))
  }

  /* Spotlight Card / Glare Hover — pointer-driven light on the compare panels and download rows. */
  function trackLight(element, variable, scale = 1) {
    let frame = 0
    element.addEventListener('pointermove', (event) => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width
        const y = (event.clientY - rect.top) / rect.height
        element.style.setProperty(variable, `${(x * scale).toFixed(3)}`)
        element.style.setProperty(`${variable}y`, `${(y * scale).toFixed(3)}`)
        frame = 0
      })
    })
  }
  document.querySelectorAll('.compare > div').forEach((element) => {
    element.classList.add('rb-spotlight')
    trackLight(element, '--spot')
  })
  document.querySelectorAll('.download').forEach((element) => {
    element.classList.add('rb-glare')
    trackLight(element, '--glare')
  })

  /* Star Border — a spark travels the outline of the primary action. */
  document.querySelectorAll('.primary').forEach((button) => {
    button.classList.add('rb-star-border')
    const id = `rb-star-path-${Math.random().toString(36).slice(2)}`
    button.insertAdjacentHTML('beforeend', `
      <svg class="rb-star" viewBox="0 0 220 56" preserveAspectRatio="none" aria-hidden="true">
        <path id="${id}" d="M14 4 H206 Q216 4 216 14 V42 Q216 52 206 52 H14 Q4 52 4 42 V14 Q4 4 14 4 Z" fill="none"/>
        <g class="rb-star-shape">
          <path d="M0 -7 L1.6 -1.6 L7 0 L1.6 1.6 L0 7 L-1.6 1.6 L-7 0 L-1.6 -1.6 Z" fill="#fdfaff"/>
          <animateMotion dur="4.5s" repeatCount="indefinite" rotate="auto">
            <mpath href="#${id}"/>
          </animateMotion>
        </g>
      </svg>`)
    button.querySelector('.primary-label').classList.add('rb-star-content')
  })

  /* Magnet — the replay control eases toward the pointer when close. */
  const replay = document.querySelector('#replay')
  if (replay && !reduced.matches && window.matchMedia('(hover: hover)').matches) {
    replay.classList.add('rb-magnet')
    window.addEventListener('pointermove', (event) => {
      const rect = replay.getBoundingClientRect()
      const dx = event.clientX - (rect.left + rect.width / 2)
      const dy = event.clientY - (rect.top + rect.height / 2)
      const distance = Math.hypot(dx, dy)
      const strength = distance < 90 ? (1 - distance / 90) * 6 : 0
      replay.style.transform = `translate(${(dx / (distance || 1)) * strength}px, ${(dy / (distance || 1)) * strength}px)`
    }, { passive: true })
    document.addEventListener('pointerout', (event) => {
      if (!event.relatedTarget) replay.style.transform = 'translate(0, 0)'
    })
    window.addEventListener('blur', () => { replay.style.transform = 'translate(0, 0)' })
  }

  /* Dot Grid — a quiet marker-dot field behind the statement, with pointer push and click shockwave. */
  const heroCopy = document.querySelector('.hero-copy')
  if (heroCopy && !reduced.matches) {
    heroCopy.classList.add('rb-dot-host')
    const canvas = document.createElement('canvas')
    canvas.className = 'rb-dots'
    canvas.setAttribute('aria-hidden', 'true')
    heroCopy.prepend(canvas)
    const ctx = canvas.getContext('2d')
    const spacing = 28
    let dots = []
    let flashes = []
    let pointer = { x: -999, y: -999 }
    let visible = true
    let frame = 0

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = heroCopy.clientWidth
      const height = heroCopy.clientHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      dots = []
      for (let y = spacing / 2; y < height; y += spacing) {
        for (let x = spacing / 2; x < width; x += spacing) dots.push({ x, y, ox: x, oy: y })
      }
    }

    function draw() {
      if (!visible) { frame = 0; return }
      const width = heroCopy.clientWidth
      const height = heroCopy.clientHeight
      ctx.clearRect(0, 0, width, height)
      for (const dot of dots) {
        const dx = dot.ox - pointer.x
        const dy = dot.oy - pointer.y
        const distance = Math.hypot(dx, dy)
        const push = distance < 95 ? (1 - distance / 95) * 13 : 0
        dot.x = dot.ox + (dx / (distance || 1)) * push
        dot.y = dot.oy + (dy / (distance || 1)) * push
        ctx.beginPath()
        ctx.arc(dot.x, dot.y, push > 1 ? 2.4 : 1.4, 0, Math.PI * 2)
        ctx.fillStyle = push > 1 ? 'rgba(110,240,208,.55)' : 'rgba(197,165,255,.16)'
        ctx.fill()
      }
      flashes = flashes.filter((flash) => flash.r < 110)
      for (const flash of flashes) {
        ctx.beginPath()
        ctx.arc(flash.x, flash.y, flash.r, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(110,240,208,${(1 - flash.r / 110) * .35})`
        ctx.lineWidth = 1
        ctx.stroke()
        flash.r += 3
      }
      frame = requestAnimationFrame(draw)
    }

    resize()
    draw()
    new ResizeObserver(resize).observe(heroCopy)
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        if (visible && !frame) draw()
      }).observe(heroCopy)
    }
    heroCopy.addEventListener('pointermove', (event) => {
      const rect = heroCopy.getBoundingClientRect()
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }, { passive: true })
    heroCopy.addEventListener('pointerleave', () => { pointer = { x: -999, y: -999 } })
    heroCopy.addEventListener('pointerdown', (event) => {
      const rect = heroCopy.getBoundingClientRect()
      flashes.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, r: 4 })
    })
  }

  /* Click Spark — short marker sparks radiate from every click. */
  if (!reduced.matches) {
    const canvas = document.createElement('canvas')
    canvas.className = 'rb-sparks'
    canvas.setAttribute('aria-hidden', 'true')
    document.body.append(canvas)
    const ctx = canvas.getContext('2d')
    const sparks = []
    let frame = 0

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(innerWidth * dpr)
      canvas.height = Math.round(innerHeight * dpr)
      canvas.style.width = `${innerWidth}px`
      canvas.style.height = `${innerHeight}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    function draw() {
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i]
        spark.x += spark.vx
        spark.y += spark.vy
        spark.life -= .035
        if (spark.life <= 0) { sparks.splice(i, 1); continue }
        ctx.beginPath()
        ctx.moveTo(spark.x, spark.y)
        ctx.lineTo(spark.x - spark.vx * 2, spark.y - spark.vy * 2)
        ctx.strokeStyle = `rgba(110,240,208,${spark.life})`
        ctx.lineWidth = 1.6
        ctx.stroke()
      }
      frame = sparks.length ? requestAnimationFrame(draw) : 0
    }

    window.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8 + Math.random() * .25
        const speed = 2 + Math.random() * 2
        sparks.push({ x: event.clientX, y: event.clientY, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1 })
      }
      if (!frame) frame = requestAnimationFrame(draw)
    }, { passive: true })
  }
})()
