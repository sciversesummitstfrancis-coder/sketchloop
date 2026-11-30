import type { Stroke } from '@/components/drawing-layer'

const VIEW_W = 800
const VIEW_H = 500

function boardSvg(): string | null {
  const svg = document.querySelector('.focus-board .board svg') ?? document.querySelector('.board svg')
  if (!(svg instanceof SVGSVGElement)) return null
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  const viewBox = clone.getAttribute('viewBox')?.split(/\s+/).map(Number)
  const height = viewBox?.[3] || VIEW_H
  clone.setAttribute('width', String(VIEW_W))
  clone.setAttribute('height', String(height))
  clone.querySelectorAll('.scene-pen').forEach((pen) => pen.remove())
  clone.querySelectorAll('.scene-mark').forEach((mark) => {
    ;(mark as SVGElement).style.opacity = '1'
    ;(mark as SVGElement).style.animation = 'none'
    ;(mark as SVGElement).style.transform = 'none'
  })
  clone.querySelectorAll('text').forEach((el) => {
    ;(el as SVGElement).style.fontFamily = "'Patrick Hand', cursive"
  })
  clone.querySelectorAll('.scene-step').forEach((el) => {
    ;(el as SVGElement).style.opacity = '1'
  })
  clone.querySelectorAll('.scene-stroke').forEach((el) => {
    ;(el as SVGElement).style.strokeDashoffset = '0'
    ;(el as SVGElement).style.strokeDasharray = 'none'
  })
  return new XMLSerializer().serializeToString(clone)
}

function strokeSvg(strokes: Stroke[]): string {
  return strokes
    .filter((stroke) => stroke.points.length > 1)
    .map((stroke) => {
      const points = stroke.points
        .map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${(x * VIEW_W).toFixed(1)} ${(y * VIEW_H).toFixed(1)}`)
        .join(' ')
      const color = stroke.eraser ? '#ffffff' : stroke.color
      const width = stroke.eraser ? stroke.width * 5 : stroke.width
      return `<path d="${points}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
    })
    .join('')
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function downloadBoardHtml(strokes: Stroke[]): boolean {
  const svg = boardSvg()
  if (!svg) return false
  const combined = svg.replace('</svg>', `${strokeSvg(strokes)}</svg>`)
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Sketchloop board</title><style>body{margin:0;background:#f7f9fc;display:grid;place-items:center;min-height:100vh}svg{width:min(100%,1000px);height:auto;background:#fff;border:2px solid #16223b;border-radius:16px}@font-face{font-family:'Patrick Hand';src:url('/fonts/patrick-hand.ttf')}text{font-family:'Patrick Hand',cursive}</style></head><body>${combined}</body></html>`
  download(new Blob([html], { type: 'text/html;charset=utf-8' }), 'sketchloop-board.html')
  return true
}

export async function downloadBoardPng(strokes: Stroke[]): Promise<boolean> {
  const svg = boardSvg()
  if (!svg) return false
  const combined = svg.replace('</svg>', `${strokeSvg(strokes)}</svg>`)
  const url = URL.createObjectURL(new Blob([combined], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const image = new Image()
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error('Could not render the board'))
      image.src = url
    })
    const canvas = document.createElement('canvas')
    const viewBox = svg.match(/viewBox="0 0 800 (\d+)"/)
    const height = viewBox ? Number(viewBox[1]) : VIEW_H
    canvas.width = VIEW_W * 2
    canvas.height = height * 2
    const context = canvas.getContext('2d')
    if (!context) return false
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) return false
    download(blob, 'sketchloop-board.png')
    return true
  } finally {
    URL.revokeObjectURL(url)
  }
}
