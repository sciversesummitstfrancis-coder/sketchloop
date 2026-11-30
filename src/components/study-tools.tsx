'use client'

import { useEffect, useState } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { TableKit } from '@tiptap/extension-table'
import { buildMindmap, type MindmapNode, type MindmapSection } from '@/lib/mindmap'
import { addCardsFromLesson, dueCards, getCards, gradeCard, type Flashcard } from '@/lib/flashcards'
import { addPdfNote, getPdfNotes, removePdfNote, type PdfNote } from '@/lib/pdf-notes'

export function LessonFlashcards({ lessonId, title, items }: {
  lessonId: string
  title: string
  items: { question: string; hint: string }[]
}) {
  const [cards, setCards] = useState<Flashcard[]>([])
  const [scope, setScope] = useState<'lesson' | 'all'>('lesson')
  const [revealed, setRevealed] = useState<string | null>(null)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    addCardsFromLesson(lessonId, title, items)
    setCards(dueCards())
    setTotal(getCards().length)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId])

  const visible = cards.filter((card) => scope === 'all' || card.lessonId === lessonId)

  function grade(id: string, result: 'again' | 'good' | 'easy') {
    gradeCard(id, result)
    setRevealed(null)
    setCards(dueCards())
    setTotal(getCards().length)
  }

  return (
    <div className="panel-body">
      <div className="notes-actions" role="group" aria-label="Review scope">
        <button type="button" data-on={scope === 'lesson'} onClick={() => setScope('lesson')}>This lesson</button>
        <button type="button" data-on={scope === 'all'} onClick={() => setScope('all')}>All lessons</button>
        <button type="button" onClick={() => { addCardsFromLesson(lessonId, title, items); setCards(dueCards()); setTotal(getCards().length) }}>Add checks</button>
      </div>
      <p className="hint">{visible.length} due · {total} cards saved</p>
      {visible.length === 0 && <p>Nothing due right now. Come back after reviewing.</p>}
      <ul className="flashcard-list">
        {visible.map((card) => (
          <li key={card.id} className="flashcard">
            <strong>{card.question}</strong>
            {scope === 'all' && <small>{card.lessonTitle}</small>}
            {revealed === card.id ? (
              <>
                <p>{card.hint || 'Use the lesson board to reconstruct the answer, then grade yourself.'}</p>
                <div className="notes-actions">
                  <button type="button" onClick={() => grade(card.id, 'again')}>Again</button>
                  <button type="button" onClick={() => grade(card.id, 'good')}>Good</button>
                  <button type="button" onClick={() => grade(card.id, 'easy')}>Easy</button>
                </div>
              </>
            ) : (
              <button type="button" onClick={() => setRevealed(card.id)}>Show answer</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}


export function LessonMindmap({ lessonId, title, sections }: { lessonId: string; title: string; sections: MindmapSection[] }) {
  const storageKey = `sketchloop:map:${lessonId}`
  const [nodes, setNodes] = useState<MindmapNode[]>([])
  const [status, setStatus] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) { setNodes(parsed); return }
      }
    } catch {
      setStatus('The saved map could not be loaded.')
    }
    setNodes(buildMindmap(title, sections))
    // Seed only once per lesson; later edits belong to the learner.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey])

  function update(next: MindmapNode[]) {
    setNodes(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setStatus('Saved on this browser')
    } catch {
      setStatus('Local save unavailable.')
    }
  }

  return (
    <div className="panel-body">
      <div className="notes-actions" role="group" aria-label="Mind map tools">
        <button type="button" onClick={() => update(buildMindmap(title, sections))}>Rebuild from lesson</button>
        <button type="button" onClick={() => update([...nodes, { id: `n${Date.now()}`, label: 'New idea', parentId: 'root' }])}>Add idea</button>
      </div>
      {status && <p className="hint" role="status">{status}</p>}
      <ul className="mindmap-list">
        {nodes.map((node) => {
          const depth = (() => {
            let n = node, d = 0
            while (n.parentId && d < 6) {
              const parent = nodes.find((p) => p.id === n.parentId)
              if (!parent) break
              n = parent; d += 1
            }
            return d
          })()
          return (
            <li key={node.id} style={{ marginLeft: depth * 18 }} className="mindmap-node">
              <input aria-label="Mind map idea" value={node.label} onChange={(e) =>
                update(nodes.map((n) => n.id === node.id ? { ...n, label: e.target.value } : n))} />
              <button type="button" aria-label="Add sub-idea" title="Add sub-idea" onClick={() =>
                update([...nodes, { id: `n${Date.now()}`, label: 'New idea', parentId: node.id }])}>＋</button>
              {node.id !== 'root' && <button type="button" aria-label="Remove idea" title="Remove idea" onClick={() =>
                update(nodes.filter((n) => n.id !== node.id && n.parentId !== node.id))}>×</button>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function LessonDocs({ lessonId, studyNotes }: { lessonId: string; studyNotes: string }) {
  const storageKey = `sketchloop:doc:${lessonId}`
  const [status, setStatus] = useState('')
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [asking, setAsking] = useState(false)

  const editor = useEditor({
    extensions: [StarterKit, TableKit],
    immediatelyRender: false,
    editorProps: { attributes: { class: 'study-doc-page', 'aria-label': 'Lesson document' } },
    onUpdate: ({ editor }) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(editor.getJSON()))
        setStatus('Saved on this browser')
      } catch {
        setStatus('Local save unavailable. Download your document to keep it.')
      }
    },
  })

  useEffect(() => {
    if (!editor) return
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) editor.commands.setContent(JSON.parse(saved), { emitUpdate: false })
      else if (studyNotes.trim()) {
        editor.commands.setContent(studyNotes.split('\n').filter(Boolean)
          .map((line) => ({ type: 'paragraph', content: [{ type: 'text', text: line }] })), { emitUpdate: false })
        setStatus('Tutor notes added to your document.')
      }
    } catch {
      setStatus('The saved document could not be loaded.')
    }
  }, [editor, storageKey, studyNotes])

  async function askNotes() {
    if (!question.trim() || asking) return
    setAsking(true)
    setAnswer('')
    try {
      const response = await fetch('/api/notes-ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: editor?.getText() || studyNotes, question }),
      })
      const data = (await response.json()) as { answer?: string; error?: string }
      if (!response.ok) throw new Error(data.error ?? 'Could not answer')
      setAnswer(data.answer ?? '')
    } catch (error) {
      setAnswer(error instanceof Error ? error.message : 'Could not answer')
    } finally {
      setAsking(false)
    }
  }

  async function openWord(file: File) {
    if (!editor) return
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('Choose a Word document under 5 MB.')
      const { importDocx } = await import('@/lib/oceanic/docxIO')
      const result = await importDocx(new Uint8Array(await file.arrayBuffer()))
      editor.commands.setContent(result.content)
      setStatus('Word document imported. Some formatting may differ.')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not open the Word document.')
    }
  }

  async function downloadWord() {
    if (!editor) return
    try {
      const { exportDocx, DEFAULT_PAGE } = await import('@/lib/oceanic/docxIO')
      const bytes = await exportDocx(editor.getJSON(), DEFAULT_PAGE)
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'Sketchloop lesson.docx'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      setStatus('Could not download the Word document.')
    }
  }

  return (
    <div className="panel-body">
      <div className="notes-actions" role="group" aria-label="Document tools">
        <button type="button" className="btn btn--sm" disabled={!editor || !studyNotes} onClick={() =>
          editor?.chain().focus().insertContent(studyNotes.split('\n').filter(Boolean)
            .map((line) => ({ type: 'paragraph', content: [{ type: 'text', text: line }] }))).run()}>
          Insert tutor notes
        </button>
        <button type="button" className="btn btn--sm" onClick={() => editor?.chain().focus().toggleBold().run()}>Bold</button>
        <button type="button" className="btn btn--sm" onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>Heading</button>
        <button type="button" className="btn btn--sm" onClick={() => editor?.chain().focus().toggleBulletList().run()}>List</button>
        <button type="button" className="btn btn--sm" onClick={() => editor?.chain().focus().insertTable({ rows: 3, cols: 3 }).run()}>Table</button>
        <button type="button" className="btn btn--sm" disabled={!editor} onClick={() => void downloadWord()}>Download Word</button>
      </div>
      <label className="hint">Import Word <input type="file" accept=".docx" disabled={!editor} onChange={(event) => {
        const file = event.currentTarget.files?.[0]
        event.currentTarget.value = ''
        if (file && (editor?.isEmpty || window.confirm('Replace the current document?'))) void openWord(file)
      }} /></label>
      {status && <p className="hint" role="status">{status}</p>}
      <div className="notes-ask">
        <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask about these notes" aria-label="Ask about these notes" />
        <button type="button" onClick={() => void askNotes()} disabled={asking || !question.trim()}>{asking ? '…' : 'Ask'}</button>
      </div>
      {answer && <p className="notes-answer" role="status">{answer}</p>}
      <EditorContent editor={editor} />
    </div>
  )
}

export function LessonPdf({ file, onFile }: { file: File | null; onFile: (file: File) => void }) {
  const [url, setUrl] = useState('')
  const [notes, setNotes] = useState<PdfNote[]>([])
  const [page, setPage] = useState(1)
  const [text, setText] = useState('')
  const [color, setColor] = useState('#f4cf47')

  useEffect(() => {
    if (!file) return
    const nextUrl = URL.createObjectURL(file)
    setUrl(nextUrl)
    setNotes(getPdfNotes(file.name))
    return () => URL.revokeObjectURL(nextUrl)
  }, [file])

  function refresh() {
    if (file) setNotes(getPdfNotes(file.name))
  }

  return (
    <div className="panel-body">
      <label className="hint">Open a PDF <input type="file" accept="application/pdf,.pdf" onChange={(event) => {
        const selected = event.currentTarget.files?.[0]
        if (selected) onFile(selected)
      }} /></label>
      {file && url && (
        <>
          <div className="notes-actions" role="group" aria-label="PDF annotations">
            <label className="hint">Page <input type="number" min="1" max="200" value={page}
              onChange={(e) => setPage(Number(e.target.value) || 1)} aria-label="PDF page" /></label>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Note on this page" aria-label="PDF note" />
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Note colour" />
            <button type="button" onClick={() => { addPdfNote(file.name, page, text, color); setText(''); refresh() }}>Add note</button>
          </div>
          <iframe className="study-pdf" title={file.name} src={`${url}#page=${page}`} />
          <ul className="pdf-notes">
            {notes.map((note) => (
              <li key={note.id} style={{ borderLeftColor: note.color }}>
                <button type="button" className="link-btn" onClick={() => setPage(note.page)}>Page {note.page}</button>
                <span>{note.text}</span>
                <button type="button" onClick={() => { removePdfNote(note.id); refresh() }} aria-label="Remove note">×</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
