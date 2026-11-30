'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { LANGUAGES } from '@/lib/ai/prompts'
import { VoiceRecorder } from './voice-controls'
import { TutorPicker } from './tutor-picker'
import { getWeakSpots } from '@/lib/study-memory'
import { translate, type LocaleCode } from '@/lib/i18n'
import type { TutorMode } from '@/lib/db'

type Attachment = { kind: 'file' | 'url'; name: string; text: string; url?: string }

const IDEAS = [
  { tag: 'Math', text: 'What is a derivative, really?' },
  { tag: 'Astronomy', text: 'Why does the moon have phases?' },
  { tag: 'Biology', text: 'How does a vaccine teach your immune system?' },
  { tag: 'Physics', text: 'Why is the sky blue but sunsets red?' },
  { tag: 'Biology', text: 'What actually happens in photosynthesis?' },
  { tag: 'Physics', text: 'Why does a kicked ball curve?' },
  { tag: 'Literature', text: 'What does the green light mean in The Great Gatsby?' },
  { tag: 'Economics', text: 'What actually causes inflation?' },
  { tag: 'Computer Science', text: 'How does recursion work?' },
  { tag: 'Philosophy', text: 'What is Kant’s categorical imperative?' },
]

const MODES: { id: TutorMode; icon: React.ReactNode }[] = [
  {
    id: 'topic',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19C10.6 18.2 9.1 17.8 7.5 17.8S4.4 18.2 3 19V6c1.4-.8 2.9-1.2 4.5-1.2S10.6 5.2 12 6m0 13c1.4-.8 2.9-1.2 4.5-1.2s3.1.4 4.5 1.2V6c-1.4-.8-2.9-1.2-4.5-1.2S13.4 5.2 12 6m0 13V6" /></svg>,
  },
  {
    id: 'exam',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 3v7h6l-8 11v-7H5L13 3Z" /></svg>,
  },
  {
    id: 'homework',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m13.5 6.5 4 4M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3Z" /></svg>,
  },
]

export function AskComposer({ locale }: { locale: LocaleCode }) {
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key)
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [mode, setMode] = useState<TutorMode>('topic')
  const [text, setText] = useState('')
  const [lessonLanguage, setLessonLanguage] = useState<string>(locale)
  const [tutorId, setTutorId] = useState('mira')

  useEffect(() => {
    const stored = localStorage.getItem('sketch_tutor')
    if (stored) setTutorId(stored)
  }, [])
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [urlOpen, setUrlOpen] = useState(false)
  const [urlValue, setUrlValue] = useState('')
  const [ideaOffset, setIdeaOffset] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function addFiles(files: FileList | null) {
    if (!files?.length) return
    setError('')
    for (const file of Array.from(files).slice(0, 5 - attachments.length)) {
      const form = new FormData()
      form.append('file', file)
      try {
        const res = await fetch('/api/uploads', { method: 'POST', body: form })
        const data = (await res.json()) as { name?: string; text?: string; error?: string }
        if (!res.ok) throw new Error(data.error ?? 'Upload failed')
        setAttachments((current) => [
          ...current,
          { kind: 'file', name: data.name ?? file.name, text: data.text ?? '' },
        ])
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Upload failed')
      }
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  async function addUrl() {
    if (!urlValue.trim()) return
    setError('')
    try {
      const res = await fetch('/api/url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlValue }),
      })
      const data = (await res.json()) as { url?: string; text?: string; error?: string }
      if (!res.ok) throw new Error(data.error ?? 'Could not read that page')
      setAttachments((current) => [
        ...current,
        { kind: 'url', name: data.url ?? urlValue, url: data.url, text: data.text ?? '' },
      ])
      setUrlValue('')
      setUrlOpen(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that page')
    }
  }

  async function start() {
    if (text.trim().length < 2) {
      setError(t('placeholder').split('\n')[0] ?? 'Write something first.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, topic: text.trim(), language: lessonLanguage, tutorId, attachments, weakSpots: getWeakSpots().map((spot) => spot.topic) }),
      })
      const data = (await res.json()) as { id?: string; error?: string }
      if (!res.ok || !data.id) throw new Error(data.error ?? 'Could not start the lesson')
      router.push(`/lesson/${data.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start the lesson')
      setBusy(false)
    }
  }

  const ideas = Array.from({ length: 5 }, (_, i) => IDEAS[(ideaOffset + i) % IDEAS.length]!)

  return (
    <div className="ask-wrap" id="start">
      <div className="ask-card">
        <div className="mode-tabs" role="tablist" aria-label="Lesson type">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              className="mode-tab"
              onClick={() => setMode(m.id)}
            >
              {m.icon}
              <span>{t(m.id === 'topic' ? 'modeTopic' : m.id === 'exam' ? 'modeExam' : 'modeHomework')}</span>
            </button>
          ))}
        </div>
        <div className="composer-box">
          <textarea maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('placeholder')} aria-label="Lesson request" />
          <div className="composer-row">
            <button type="button" className="tool-btn" onClick={() => fileRef.current?.click()} aria-label={t('addFile')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 3v5h5M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm5 8v6m-3-3 3 3 3-3" /></svg>
              <span>{t('addFile')}</span>
            </button>
            <input ref={fileRef} type="file" hidden multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.csv,image/*,application/pdf,text/plain" onChange={(e) => void addFiles(e.target.files)} />
            <button type="button" className="tool-btn" onClick={() => setUrlOpen((v) => !v)} aria-label={t('addUrl')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10.6 15.5a5 5 0 0 1-1.7-7L11.2 6a5 5 0 0 1 7 7l-2 2a5 5 0 0 1-7 0Zm2.9-11 2-2a5 5 0 0 1 7 7l-2.5 2.5c.1-.4.2-.8.2-1.2a5 5 0 0 0-5-5c-.6 0-1.2.1-1.7.3L12.4 5l1.1-1.1ZM6 18a5 5 0 0 1-1-5.5l2-2a5 5 0 0 0 6.2 3.1l-2 2c-.5.5-1.1.9-1.8 1.1A5 5 0 0 1 6 18Z" /></svg>
              <span>{t('addUrl')}</span>
            </button>
            <label className="lang-pick" title={t('language')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" /></svg>
              <span>{LANGUAGES.find((l) => l.code === lessonLanguage)?.label ?? 'English'}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
              <select aria-label={t('language')} value={lessonLanguage} onChange={(e) => setLessonLanguage(e.target.value)}>
                {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
            </label>
            <TutorPicker
              value={tutorId}
              onChange={(id) => { setTutorId(id); localStorage.setItem('sketch_tutor', id) }}
            />
            <VoiceRecorder
              disabled={busy}
              onText={(spoken) => setText((current) => (current ? `${current} ${spoken}` : spoken))}
            />
            <button type="button" className="btn btn--ink" style={{ marginLeft: 'auto' }} onClick={() => void start()} disabled={busy}>
              {busy ? t('starting') : t('start')}
            </button>
          </div>
          {urlOpen && (
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <input
                type="url"
                value={urlValue}
                onChange={(e) => setUrlValue(e.target.value)}
                placeholder="https://example.com/my-notes"
                style={{ flex: 1, border: '1px solid var(--line)', borderRadius: 8, padding: '8px 10px' }}
                onKeyDown={(e) => { if (e.key === 'Enter') void addUrl() }}
              />
              <button type="button" className="btn btn--sm" onClick={() => void addUrl()}>{t('addUrl')}</button>
            </div>
          )}
          {attachments.length > 0 && (
            <div className="attached-list">
              {attachments.map((a, i) => (
                <span className="attached-chip" key={i} title={a.name}>
                  📎 {a.name.slice(0, 42)}
                  <button type="button" aria-label={`${t('remove')} ${a.name}`} onClick={() => setAttachments((list) => list.filter((_, j) => j !== i))}>×</button>
                </span>
              ))}
            </div>
          )}
        </div>
        <p className="ask-error" role="alert">{error}</p>
        <p className="ask-free">{t('freeToStart')}</p>
        <div className="examples">
          <div className="examples-head">
            <span className="hand">{t('orTry')} <svg viewBox="0 0 36 30" width="34" height="26" fill="none" stroke="var(--ink)" strokeWidth="2" aria-hidden="true"><path d="M4 4c10 2 18 8 22 20M19 20l7 5 3-8" /></svg></span>
            <button type="button" className="more-btn" onClick={() => setIdeaOffset((n) => n + 5)}>↻ {t('moreIdeas')}</button>
          </div>
          <ul className="example-list">
            {ideas.map((idea, i) => (
              <li key={`${idea.text}-${i}`}>
                <button type="button" className="example" onClick={() => { setText(idea.text); setMode('topic') }}>
                  <span className="example-tag">{idea.tag}</span>
                  <span className="example-txt">{idea.text}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Link className="cue" href="#teach">{t('seeHow')}<svg viewBox="0 0 22 30" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M11 3v22m-7-7 7 8 7-8" /></svg></Link>
    </div>
  )
}
