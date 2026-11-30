import type { Scene } from './scene'

type StudySection = {
  title: string
  notes: string
  question?: string | null
  scene: Scene | null
}

export function buildStudyExport(title: string, sections: StudySection[], personalNotes: string) {
  const notes = sections.map((section) => [
    `## ${section.title.replace(/\s+/g, ' ')}`,
    section.notes,
    section.question ? `**Check your understanding:** ${section.question}` : '',
  ].filter(Boolean).join('\n\n'))
  const steps = sections.flatMap(({ scene }) => scene?.steps.flatMap((step) => step.caption?.trim() || []) ?? [])
  const flowchart = ['flowchart TD', ...steps.flatMap((step, index) => {
    const label = step.replace(/[\r\n]+/g, ' ').replace(/["`&#<>]/g, (char) => `#${char.charCodeAt(0)};`)
    return [`  step${index}["${label}"]`, ...(index ? [`  step${index - 1} --> step${index}`] : [])]
  })].join('\n')
  return {
    markdown: [
      `# ${title.replace(/\s+/g, ' ')}`,
      ...notes,
      steps.length ? `## Lesson flow\n\n${steps.map((step, index) => `${index + 1}. ${step.replace(/\s+/g, ' ')}`).join('\n')}` : '',
      personalNotes.trim() ? `## My notes\n\n${personalNotes.trim()}` : '',
    ].filter(Boolean).join('\n\n') + '\n',
    flowchart: steps.length ? `${flowchart}\n` : null,
  }
}

export function buildPrintReport(title: string, sections: StudySection[], personalNotes: string): string {
  const escape = (value: string) => value.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!))
  const items = sections.map((section) => `<section><h2>${escape(section.title)}</h2><p>${escape(section.notes).replace(/\n/g, '<br>')}</p>${section.question ? `<p><strong>Check:</strong> ${escape(section.question)}</p>` : ''}</section>`).join('')
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escape(title)}</title><style>body{font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;color:#16223b;line-height:1.5}h1{font-size:26px}h2{font-size:18px;border-bottom:1px solid #ddd;padding-bottom:6px}section{margin:18px 0;break-inside:avoid}p{margin:6px 0}@media print{body{margin:0}}</style></head><body><h1>${escape(title)}</h1>${items}${personalNotes.trim() ? `<section><h2>My notes</h2><p>${escape(personalNotes).replace(/\n/g, '<br>')}</p></section>` : ''}</body></html>`
}

export function downloadStudyFile(contents: string, title: string, extension: 'md' | 'mmd') {
  const name = title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-').trim().slice(0, 80) || 'Sketchloop lesson'
  const url = URL.createObjectURL(new Blob([contents], { type: 'text/plain;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `${name}.${extension}`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
