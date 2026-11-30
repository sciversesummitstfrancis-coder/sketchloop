export type PdfNote = { id: string; file: string; page: number; text: string; color: string; at: string }

const KEY = 'sketchloop:pdf-notes'

export function getPdfNotes(file?: string): PdfNote[] {
  try {
    const raw = localStorage.getItem(KEY)
    const all = raw ? JSON.parse(raw) : []
    const notes = Array.isArray(all) ? all as PdfNote[] : []
    return file ? notes.filter((note) => note.file === file) : notes
  } catch {
    return []
  }
}

export function addPdfNote(file: string, page: number, text: string, color: string) {
  const note: PdfNote = {
    id: `note-${Date.now()}`,
    file: file.slice(0, 200),
    page: Math.max(1, Math.min(200, page)),
    text: text.trim().slice(0, 2000),
    color: /^#[0-9a-f]{6}$/i.test(color) ? color : '#f4cf47',
    at: new Date().toISOString(),
  }
  if (!note.text) return
  try {
    localStorage.setItem(KEY, JSON.stringify([...getPdfNotes(), note].slice(-200)))
  } catch {
    // Storage is optional.
  }
}

export function removePdfNote(id: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify(getPdfNotes().filter((note) => note.id !== id)))
  } catch {
    // Storage is optional.
  }
}
