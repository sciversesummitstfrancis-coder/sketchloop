'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { translate, type LocaleCode } from '@/lib/i18n'
import type { Scene } from '@/lib/scene'
import type { TutorMode } from '@/lib/db'
import { SceneBoard } from './scene-board'
import { SpeakButton, VoicePicker, VoiceRecorder } from './voice-controls'
import { DrawingLayer, type Stroke } from './drawing-layer'
import { FocusMode } from './focus-mode'
import { TutorPicker } from './tutor-picker'
import { getTutor } from '@/lib/tutors'
import { buildPrintReport, buildStudyExport, downloadStudyFile } from '@/lib/study-export'
import { LessonDocs, LessonFlashcards, LessonMindmap, LessonPdf } from './study-tools'
import { FlowchartEditor } from './flowchart-editor'
import { BoardImagePicker } from './board-image-picker'
import { getWeakSpots, recordWeakSpot } from '@/lib/study-memory'
import { verifyBoard } from '@/lib/ai/verify'
import { illustrationForScene } from '@/lib/illustrations'

type Message = {
  id: number
  role: 'user' | 'tutor'
  content: string
  scene: Scene | null
  meta: { question?: string | null; studyNotes?: string; hintNumber?: number | null; finished?: boolean; depth?: 'fast' | 'deep' } | null
  createdAt: string
}

type Lesson = {
  id: string
  mode: TutorMode
  topic: string
  title: string
  language: string
  tutorId: string | null
  status: string
  notes: string
  quiz: string
  canvas: string
  messages: Message[]
}

function parseStrokes(raw: string): Stroke[] {
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Stroke[]) : []
  } catch {
    return []
  }
}

export function LessonWorkspace({
  initialLesson,
  locale,
  mock,
  initialVoiceId,
}: {
  initialLesson: Lesson
  locale: LocaleCode
  mock: boolean
  initialVoiceId?: string
}) {
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key)
  const router = useRouter()
  const [lesson, setLesson] = useState(initialLesson)
  const [focus, setFocus] = useState(false)
  const [selected, setSelected] = useState(() => {
    const last = initialLesson.messages.map((m, i) => ({ m, i })).filter((x) => x.m.scene).at(-1)
    return last?.i ?? -1
  })
  const [panel, setPanel] = useState<'board' | 'notes' | 'docs' | 'mindmap' | 'flowchart' | 'review' | 'pdf' | 'quiz'>('board')
  const [pdf, setPdf] = useState<File | null>(null)
  const [boardImage, setBoardImage] = useState<string | null>(null)
  const [imagePicker, setImagePicker] = useState(false)
  const [notes, setNotes] = useState(initialLesson.notes)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const sending = useRef(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [voiceId, setVoiceId] = useState(initialVoiceId || '')
  const [tutorId, setTutorId] = useState(initialLesson.tutorId ?? 'mira')

  useEffect(() => {
    if (!initialLesson.tutorId) {
      const stored = localStorage.getItem('sketch_tutor')
      if (stored) setTutorId(stored)
    }
  }, [initialLesson.tutorId])
  const [strokes, setStrokes] = useState<Stroke[]>(() => parseStrokes(initialLesson.canvas))
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [lesson.messages.length])

  async function send(text: string, simplifyBoardId?: number) {
    const value = text.trim()
    if (!value || sending.current) return
    sending.current = true
    setBusy(true)
    setError('')
    setInput('')
    if (/confus|don'?t understand|didn'?t understand|explain (it |this |that )?(again|simpler)|simplif|no idea/i.test(value)) {
      recordWeakSpot(lesson.topic, value)
    }
    try {
      const res = await fetch(`/api/lessons/${lesson.id}/turn`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: value, simplifyBoardId, weakSpots: getWeakSpots().map((spot) => spot.topic) }),
      })
      const data = (await res.json()) as { lesson?: Lesson; error?: string }
      if (!res.ok || !data.lesson) throw new Error(data.error ?? 'The tutor could not reply')
      setLesson(data.lesson)
      const last = data.lesson.messages.map((m, i) => ({ m, i })).filter((x) => x.m.scene).at(-1)
      if (last) setSelected(last.i)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The tutor could not reply')
      setInput(value)
    } finally {
      sending.current = false
      setBusy(false)
    }
  }

  function studySections() {
    return lesson.messages.filter((message) => message.role === 'tutor').map((message, index) => ({
      title: message.scene?.title || `Section ${index + 1}`,
      notes: message.meta?.studyNotes || message.content,
      question: message.meta?.question,
      scene: message.scene,
    }))
  }

  useEffect(() => {
    if (window.parent === window) return
    const origins = ['http://localhost:1420', 'tauri://localhost', 'http://tauri.localhost', 'https://tauri.localhost']
    function receive(event: MessageEvent) {
      if (event.source !== window.parent || !origins.includes(event.origin)
        || event.data?.type !== 'sketchloop:request-study-materials') return
      const sections = studySections()
      window.parent.postMessage({
        type: 'sketchloop:study-materials',
        title: lesson.title,
        notes: buildStudyExport(lesson.title, sections, notes).markdown,
        topics: sections.flatMap(({ scene }) => scene?.steps.flatMap((step) => step.caption?.trim() || []) ?? []),
      }, event.origin)
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  })

  function exportStudy(extension: 'md' | 'mmd') {
    const { markdown, flowchart } = buildStudyExport(lesson.title, studySections(), notes)
    const contents = extension === 'md' ? markdown : flowchart
    if (contents) downloadStudyFile(contents, lesson.title, extension)
  }

  function saveAsPdf() {
    const report = buildPrintReport(lesson.title, studySections(), notes)
    const win = window.open('', '_blank')
    if (!win) { setError('Allow pop-ups to save a PDF.'); return }
    win.document.write(report)
    win.document.close()
    win.focus()
    win.print()
  }

  async function saveNotes() {
    setError('')
    try {
      const res = await fetch(`/api/lessons/${lesson.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      })
      if (!res.ok) throw new Error('Could not save notes')
      setSaved(true)
      window.setTimeout(() => setSaved(false), 1800)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save notes')
    }
  }

  function changeTutor(id: string) {
    setTutorId(id)
    setVoiceId(getTutor(id).voiceId)
    localStorage.setItem('sketch_tutor', id)
    void fetch(`/api/lessons/${lesson.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tutorId: id }),
    })
  }

  async function changeLanguage(code: string) {
    try {
      await fetch(`/api/lessons/${lesson.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: code }),
      })
      setLesson((current) => ({ ...current, language: code }))
    } catch {
      setError('Could not change the lesson language.')
    }
  }

  async function resetLesson() {
    await fetch(`/api/lessons/${lesson.id}`, { method: 'DELETE' })
    router.push('/lessons')
    router.refresh()
  }

  const quizQuestion = (() => {
    const latestCheck = lesson.messages.findLast((message) => message.role === 'tutor' && message.meta?.question)
    if (latestCheck?.meta?.question) return latestCheck.meta.question
    try {
      return lesson.quiz ? (JSON.parse(lesson.quiz) as { question?: string }).question ?? null : null
    } catch {
      return null
    }
  })()

  const scene = selected >= 0 ? lesson.messages[selected]?.scene ?? null : null

  return (
    <>
      {mock && <div className="mock-banner">{t('mockBadge')}</div>}
      <div className="lesson-top">
        <div className="container">
          <Link href="/lessons" className="link-btn">← {t('myLessons')}</Link>
          <span className="lesson-title">{lesson.title}</span>
          <span className="badge">{lesson.mode === 'topic' ? t('modeTopic') : lesson.mode === 'exam' ? t('modeExam') : t('modeHomework')}</span>
          <span className={`badge ${lesson.status === 'finished' ? 'badge--done' : ''}`}>
            {lesson.status === 'finished' ? t('finished') : lesson.language.toUpperCase()}
          </span>
          <TutorPicker value={tutorId} onChange={changeTutor} compact />
          <button type="button" className="btn btn--ink btn--sm" onClick={() => setFocus(true)} title="Full-screen whiteboard">
            ⛶ Focus
          </button>
        </div>
      </div>

      <div className="container">
        <div className="lesson-grid">
          <section className="chat-panel" aria-label="Conversation">
            <div className="chat-head">
              <span>{t('tutor')}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <VoicePicker value={voiceId} onChange={setVoiceId} />
                <span style={{ fontSize: 12, color: 'var(--ink-4)' }}>{lesson.messages.length} messages</span>
              </span>
            </div>
            <div className="chat-log" ref={logRef}>
              {lesson.messages.map((message, i) => (
                <div key={message.id} className={`msg msg--${message.role}`}>
                  <b>{message.role === 'user' ? t('you') : t('tutor')}</b>
                  {message.content}
                  {message.meta?.question && message.role === 'tutor' && (
                    <div style={{ marginTop: 8, fontStyle: 'italic', color: 'var(--ink-3)' }}>{message.meta.question}</div>
                  )}
                  {message.role === 'tutor' && (
                    <div className="msg-actions">
                      <SpeakButton text={message.content} voiceId={voiceId} />
                      {message.scene && (
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() => { setSelected(i); setPanel('board') }}
                        >
                          ↗ {selected === i ? 'On the board' : 'Show on board'}
                        </button>
                      )}
                      {verifyBoard(message.scene).length > 0 && (
                        <span className="badge badge--warn" title={verifyBoard(message.scene).join(' · ')}>Check arithmetic</span>
                      )}
                      {message.meta?.depth === 'deep' && <span className="badge" title="Answered with the deeper reasoning model">deep</span>}
                    </div>
                  )}
                </div>
              ))}
            </div>
            {error && <p className="chat-error" role="alert">{error}</p>}
            <div className="quick-actions">
              <button type="button" disabled={busy || !lesson.messages[selected]?.scene}
                onClick={() => void send('Explain this board more simply.', lesson.messages[selected]?.id)}>
                Simplify this board
              </button>
              {['Try another way', 'Why?', 'Give me a hint'].map((quick) => (
                <button key={quick} type="button" onClick={() => void send(quick)} disabled={busy}>{quick}</button>
              ))}
            </div>
            <form
              className="chat-form"
              onSubmit={(e) => { e.preventDefault(); void send(input) }}
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('askFollowup')}
                aria-label={t('askFollowup')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    void send(input)
                  }
                }}
              />
              <VoiceRecorder
                disabled={busy}
                onText={(text) => setInput((current) => (current ? `${current} ${text}` : text))}
              />
              <button className="btn btn--ink" type="submit" disabled={busy || !input.trim()}>
                {busy ? '…' : t('send')}
              </button>
            </form>
          </section>

          <section className="workspace-panel" aria-label="Whiteboard and notes">
            <div className="panel-tabs" role="tablist" aria-label="Workspace">
              {(['board', 'notes', 'docs', 'mindmap', 'flowchart', 'review', 'pdf', 'quiz'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  className="panel-tab"
                  aria-selected={panel === tab}
                  onClick={() => setPanel(tab)}
                >
                  {tab === 'board' ? 'Whiteboard' : tab === 'notes' ? t('notes') : tab === 'docs' ? 'Docs' : tab === 'mindmap' ? 'Mind map' : tab === 'flowchart' ? 'Flowchart' : tab === 'review' ? 'Review' : tab === 'pdf' ? 'PDF' : t('quiz')}
                </button>
              ))}
            </div>
            {panel === 'board' && (
              <SceneBoard
                scene={scene}
                loading={busy && !scene}
                illustration={illustrationForScene(scene)}
                boardImage={boardImage}
                onElementClick={(label) => void send(`Explain this part: ${label}`, lesson.messages[selected]?.id)}
                overlay={<DrawingLayer lessonId={lesson.id} strokes={strokes} onChange={setStrokes} />}
                key={`board-${selected}`}
              />
            )}
            {panel === 'board' && (
              <div className="notes-actions">
                <button type="button" className="btn btn--sm" onClick={() => setImagePicker(true)}>Add image</button>
                {boardImage && <button type="button" className="btn btn--sm" onClick={() => setBoardImage(null)}>Remove image</button>}
              </div>
            )}
            {imagePicker && <BoardImagePicker onClose={() => setImagePicker(false)}
              onPick={(url) => { setBoardImage(url); setImagePicker(false) }} />}
            {panel === 'notes' && (
              <div className="panel-body">
                <h3>Study notes</h3>
                <div className="notes-actions">
                  <button type="button" className="btn btn--sm" onClick={saveAsPdf}>Save as PDF</button>
                  <button type="button" className="btn btn--sm" onClick={() => exportStudy('md')}>Download Markdown</button>
                  <button type="button" className="btn btn--sm" onClick={() => exportStudy('mmd')}
                    disabled={!lesson.messages.some((message) => message.scene?.steps.some((step) => step.caption?.trim()))}>
                    Flowchart source
                  </button>
                </div>
                <div className="notes-actions">
                  <button type="button" className="btn btn--sm" onClick={() => exportStudy('md')}>Download for Oceanic</button>
                  <button type="button" className="btn btn--sm" onClick={() => exportStudy('mmd')}
                    disabled={!lesson.messages.some((message) => message.scene?.steps.some((step) => step.caption?.trim()))}>
                    Download flowchart source
                  </button>
                </div>
                <p className="hint">Import the Markdown file in Oceanic’s Import notes. The Mermaid file is editable diagram source for a Mermaid editor.</p>
                {lesson.messages.filter((message) => message.meta?.studyNotes).map((message) => (
                  <section key={message.id} style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', marginBottom: 20 }}>
                    {message.meta?.studyNotes}
                  </section>
                ))}
                <h3>{t('notes')}</h3>
                <textarea className="notes-area" value={notes} onChange={(e) => setNotes(e.target.value)} aria-label={t('notes')} />
                <div className="notes-actions">
                  <button type="button" className="btn btn--ink btn--sm" onClick={() => void saveNotes()}>{t('saveNotes')}</button>
                  {saved && <span className="hint">Saved ✓</span>}
                  {lesson.status === 'finished' && <span className="hint">{t('finished')}</span>}
                </div>
              </div>
            )}
            {panel === 'docs' && <LessonDocs key={lesson.id} lessonId={lesson.id}
              studyNotes={lesson.messages.filter((message) => message.role === 'tutor')
                .map((message) => message.meta?.studyNotes || message.content).join('\n\n')} />}
            {panel === 'mindmap' && <LessonMindmap key={lesson.id} lessonId={lesson.id}
              title={lesson.title} sections={studySections()} />}
            {panel === 'flowchart' && <FlowchartEditor key={lesson.id} lessonId={lesson.id}
              title={lesson.title} sections={studySections().map((section) => ({
                title: section.title, steps: section.scene?.steps ?? [],
              }))} />}
            {panel === 'review' && <LessonFlashcards key={lesson.id} lessonId={lesson.id}
              title={lesson.title}
              items={lesson.messages.filter((message) => message.role === 'tutor' && message.meta?.question).map((message) => ({
                question: message.meta!.question!,
                hint: message.meta?.studyNotes || message.scene?.steps.map((step) => step.explanation || step.caption || '').filter(Boolean).join(' ') || message.content,
              }))} />}
            {panel === 'pdf' && <LessonPdf file={pdf} onFile={setPdf} />}
            {panel === 'quiz' && (
              <div className="panel-body quiz-card">
                <h3>{t('quiz')}</h3>
                {quizQuestion ? (
                  <>
                    <p>{quizQuestion}</p>
                    <div className="quiz-buttons">
                      <button type="button" className="btn" onClick={() => setPanel('board')}>Show me again</button>
                      <button type="button" className="btn btn--ink" disabled={busy} onClick={() => void send('I think I get it — test me with another one.')}>Try another</button>
                    </div>
                  </>
                ) : (
                  <p style={{ color: 'var(--ink-3)' }}>The tutor’s next quick check will appear here.</p>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {focus && (
        <FocusMode
          busy={busy}
          error={error}
          lesson={lesson}
          scene={scene}
          selected={selected}
          onSelect={setSelected}
          strokes={strokes}
          onStrokesChange={setStrokes}
          voiceId={voiceId}
          onVoiceIdChange={setVoiceId}
          onSend={send}
          onExit={() => setFocus(false)}
          onLanguageChange={(code) => void changeLanguage(code)}
          onResetLesson={() => void resetLesson()}
          tutorId={tutorId}
          onTutorChange={changeTutor}
        />
      )}
    </>
  )
}
