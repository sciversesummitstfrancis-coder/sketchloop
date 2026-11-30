'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { LANGUAGES } from '@/lib/ai/prompts'
import { downloadBoardHtml, downloadBoardPng } from '@/lib/board-export'
import type { Scene } from '@/lib/scene'
import { DrawingLayer, type Stroke } from './drawing-layer'
import { VoicePicker, VoiceRecorder } from './voice-controls'
import { SceneBoard } from './scene-board'
import { TutorPicker } from './tutor-picker'
import { TutorAvatar } from './tutor-avatar'
import { illustrationForScene } from '@/lib/illustrations'
import { speakInBrowser, stopBrowserSpeech } from '@/lib/browser-speech'
import { BoardImagePicker } from './board-image-picker'

export type FocusLesson = {
  id: string
  title: string
  language: string
  messages: {
    id: number
    role: 'user' | 'tutor'
    content: string
    scene: Scene | null
    meta?: { question?: string | null; choices?: string[]; finished?: boolean } | null
  }[]
}

export function FocusMode({
  lesson,
  scene,
  selected,
  onSelect,
  strokes,
  onStrokesChange,
  voiceId,
  onVoiceIdChange,
  onSend,
  busy,
  error,
  onExit,
  onLanguageChange,
  onResetLesson,
  tutorId,
  onTutorChange,
}: {
  lesson: FocusLesson
  scene: Scene | null
  selected: number
  onSelect: (index: number) => void
  strokes: Stroke[]
  onStrokesChange: (strokes: Stroke[]) => void
  voiceId: string
  onVoiceIdChange: (id: string) => void
  onSend: (text: string, simplifyBoardId?: number) => Promise<void>
  busy: boolean
  error: string
  onExit: () => void
  onLanguageChange: (code: string) => void
  onResetLesson: () => void
  tutorId: string
  onTutorChange: (id: string) => void
}) {
  const [mode, setMode] = useState<'interactive' | 'lecture'>('interactive')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [captions, setCaptions] = useState(true)
  const [plain, setPlain] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [muted, setMuted] = useState(false)
  const [following, setFollowing] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [visibleSteps, setVisibleSteps] = useState(0)
  const [input, setInput] = useState('')
  const [answeringCheckId, setAnsweringCheckId] = useState<number | null>(null)
  const [toast, setToast] = useState('')
  const [askContinue, setAskContinue] = useState(false)
  const [continuingFrom, setContinuingFrom] = useState<number | null>(null)
  const [boardImage, setBoardImage] = useState<string | null>(null)
  const [imagePicker, setImagePicker] = useState(false)
  const [check, setCheck] = useState('')
  const [info, setInfo] = useState<'instructions' | 'feedback' | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const playingRef = useRef(false)
  const playbackRun = useRef(0)
  const playbackSettings = useRef({ muted, speed, voiceId })
  const continuationsRef = useRef(0)
  const sceneRef = useRef(scene)
  const messageRef = useRef(lesson.messages[selected])
  const selectedMessage = lesson.messages[selected]
  const visibleCheck = mode === 'interactive' ? selectedMessage?.meta?.question : null
  const latestTutorMessage = lesson.messages.findLast((message) => message.role === 'tutor')
  const canAnswerCheck = !!visibleCheck && selectedMessage?.id === latestTutorMessage?.id
  const answerQuestion = canAnswerCheck && selectedMessage?.id === answeringCheckId ? visibleCheck : null
  const checkPromptId = useId()
  const interactiveReply = mode === 'interactive' ? lesson.messages[selected]?.content : null
  const currentStep = mode === 'lecture' ? scene?.steps[visibleSteps - 1] : undefined
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    playbackSettings.current = { muted, speed, voiceId }
    if (audioRef.current) {
      audioRef.current.muted = muted
      audioRef.current.playbackRate = speed
    }
  }, [muted, speed, voiceId])

  useEffect(() => {
    sceneRef.current = scene
    messageRef.current = lesson.messages[selected]
  }, [scene, lesson.messages, selected])

  const steps = lesson.messages
    .map((message, index) => ({ message, index }))
    .filter((item) => item.message.role === 'tutor' && item.message.scene)

  function flash(message: string) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2200)
  }

  useEffect(() => () => {
    playingRef.current = false
    audioRef.current?.pause()
    stopBrowserSpeech()
  }, [])

  useEffect(() => {
    if (following && lesson.messages.length > 0) {
      const last = steps.at(-1)
      if (last) onSelect(last.index)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.messages.length, following])

  async function loadSpeech(text: string): Promise<Blob | null> {
    if (playbackSettings.current.muted || !text.trim()) return null
    try {
      const response = await fetch('/api/voice/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.slice(0, 2000), voiceId: playbackSettings.current.voiceId }),
        signal: AbortSignal.timeout(2500),
      })
      return response.ok ? await response.blob() : null
    } catch {
      return null
    }
  }

  async function speak(blob: Blob | null, text: string, isCurrent: () => boolean): Promise<boolean> {
    if (!isCurrent() || playbackSettings.current.muted) return false
    if (blob && await playClip(blob)) return true
    if (!isCurrent() || playbackSettings.current.muted) return false
    return new Promise<boolean>((resolve) => {
      if (!speakInBrowser(text, playbackSettings.current.speed, resolve)) resolve(false)
    })
  }

  async function playClip(blob: Blob): Promise<boolean> {
    const url = URL.createObjectURL(blob)
    try {
      const audio = new Audio(url)
      audio.playbackRate = playbackSettings.current.speed
      audio.muted = playbackSettings.current.muted
      audioRef.current = audio
      return await new Promise<boolean>((resolve) => {
        audio.onended = () => resolve(true)
        audio.onerror = () => resolve(false)
        audio.onpause = () => resolve(false)
        void audio.play().catch(() => resolve(false))
      })
    } catch {
      return false
    } finally {
      URL.revokeObjectURL(url)
    }
  }

  async function runLecture(start: number) {
    if (playingRef.current || busy) return
    const run = ++playbackRun.current
    const isCurrent = () => playingRef.current && playbackRun.current === run
    playingRef.current = true
    setPlaying(true)
    let stepStart = start

    // Keep teaching: when the current board is finished, ask for the next
    // explanation and continue drawing its steps. Pause stops the loop.
    while (isCurrent()) {
      const boardSteps = sceneRef.current?.steps ?? []
      if (boardSteps.length === 0) break
      const stepText = (index: number) => {
        const step = boardSteps[index]
        return step?.explanation || step?.caption || ''
      }
      let speech = loadSpeech(stepText(stepStart))

      for (let i = stepStart; i < boardSteps.length; i++) {
        if (!isCurrent()) break
        setVisibleSteps(i + 1)
        const startedAt = performance.now()
        const clip = await speech
        if (!isCurrent()) break
        const nextSpeech = loadSpeech(stepText(i + 1))
        const heard = await speak(clip, stepText(i), isCurrent)
        speech = nextSpeech
        if (!isCurrent()) break
        const readingTime = Math.max(2200, stepText(i).length * 50) / playbackSettings.current.speed
        const writingTime = boardSteps[i]!.elements.reduce((ms, mark) => ms + (mark.type === 'text' ? 750 : 120), 700)
          / playbackSettings.current.speed
        const elapsed = performance.now() - startedAt
        const remaining = Math.max(350, writingTime - elapsed, heard ? 0 : readingTime - elapsed)
        await new Promise((resolve) => window.setTimeout(resolve, remaining))
      }
      if (!isCurrent()) break
      if (messageRef.current?.meta?.finished || continuationsRef.current >= 6) {
        setAskContinue(false)
        break
      }

      setAskContinue(true)
      setCheck('We’ve finished this page. Continue from this page?')
      break
    }

    if (isCurrent()) stopLecture()
  }

  function continueFromPage() {
    if (busy || continuingFrom !== null) return
    setContinuingFrom(lesson.messages[selected]?.id ?? null)
    setAskContinue(false)
    setCheck('')
    void onSend('Continue the lecture with the next key point.')
  }

  useEffect(() => {
    if (continuingFrom === null || busy) return
    setContinuingFrom(null)
    if (mode !== 'lecture') return
    if (scene && lesson.messages[selected]?.id !== continuingFrom) {
      continuationsRef.current += 1
      setVisibleSteps(0)
      void runLecture(0)
    } else {
      setAskContinue(true)
      setCheck('We’ve finished this page. Continue from this page?')
    }
    // runLecture should start only when the pending board request settles.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy, continuingFrom, lesson.messages, mode, scene, selected])

  function toggleLecture() {
    if (mode !== 'lecture') {
      setAnsweringCheckId(null)
      setMode('lecture')
      setVisibleSteps(0)
      continuationsRef.current = 0
      void runLecture(0)
      return
    }
    if (playingRef.current) {
      stopLecture()
    } else {
      void runLecture(Math.max(0, visibleSteps - 1))
    }
  }

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: 'Sketchloop lesson', url })
      else {
        await navigator.clipboard.writeText(url)
        flash('Lesson link copied')
      }
    } catch {
      flash('Could not share the link')
    }
  }

  function send() {
    const text = input.trim()
    if (!text || busy) return
    interrupt(answerQuestion ? `Quick check: ${answerQuestion}\nMy answer: ${text}` : text)
    setInput('')
  }

  function stopLecture() {
    playingRef.current = false
    audioRef.current?.pause()
    stopBrowserSpeech()
    setPlaying(false)
  }

  function interrupt(text: string, simplifyBoardId?: number) {
    if (busy) return
    setAnsweringCheckId(null)
    stopLecture()
    setAskContinue(false)
    setCheck('')
    setContinuingFrom(null)
    setMode('interactive')
    inputRef.current?.focus()
    void onSend(text, simplifyBoardId)
  }

  return (
    <div className="focus-mode" data-captions={captions ? 'shown' : 'hidden'} data-writing={plain ? 'plain' : 'hand'}>
      <div className="focus-top">
        <button type="button" className="focus-round" onClick={onExit} aria-label="Back to lesson" title="Back to lesson">‹</button>
        <div className="focus-segment">
          <button type="button" data-on={mode === 'interactive'} onClick={() => { stopLecture(); setMode('interactive'); setVisibleSteps(0) }}>Interactive</button>
          <button type="button" data-on={mode === 'lecture'} onClick={toggleLecture}>Lecture</button>
        </div>
        <select className="focus-speed" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label="Playback speed" title="Playback speed">
          {[1, 1.25, 1.5, 2].map((value) => <option key={value} value={value}>{value}x</option>)}
        </select>
        <button type="button" className="focus-round" onClick={() => setMuted((value) => !value)} aria-label={muted ? 'Unmute' : 'Mute'} title={muted ? 'Unmute' : 'Mute'}>{muted ? '🔇' : '🔊'}</button>
        <button type="button" className="focus-round" onClick={() => void share()} aria-label="Share lesson" title="Share">⇧</button>
        <button type="button" className="focus-round" data-on={settingsOpen} onClick={() => setSettingsOpen((value) => !value)} aria-label="Settings" title="Settings">⚙</button>
        <button type="button" className="focus-end" onClick={() => { if (window.confirm('End this lesson and return to your lessons?')) onExit() }}>End Lesson</button>
      </div>

      {settingsOpen && (
        <div className="focus-settings" role="dialog" aria-label="Lesson settings">
          <div className="setting-row">
            <span>Tutor</span>
            <TutorPicker value={tutorId} onChange={onTutorChange} compact />
          </div>
          <div className="setting-row">
            <span>Captions</span>
            <span className="focus-segment small">
              <button type="button" data-on={captions} onClick={() => setCaptions(true)}>Show</button>
              <button type="button" data-on={!captions} onClick={() => setCaptions(false)}>Hide</button>
            </span>
          </div>
          <div className="setting-row">
            <span>Board writing</span>
            <span className="focus-segment small">
              <button type="button" data-on={!plain} onClick={() => setPlain(false)} className="hand">Handwriting</button>
              <button type="button" data-on={plain} onClick={() => setPlain(true)}>Plain</button>
            </span>
          </div>
          <div className="setting-row">
            <span>Lesson language</span>
            <select
              value={lesson.language}
              onChange={(e) => { onLanguageChange(e.target.value); flash('Lesson language updated') }}
            >
              {LANGUAGES.map((language) => <option key={language.code} value={language.code}>{language.label}</option>)}
            </select>
          </div>
          <div className="setting-row">
            <span>Tutor voice</span>
            <VoicePicker value={voiceId} onChange={onVoiceIdChange} />
          </div>
          <hr />
          <button type="button" onClick={() => { onStrokesChange([]); flash('New board ready') }}>＋ New Board</button>
          <button type="button" onClick={() => { if (window.confirm('Reset the lesson? This deletes it permanently.')) onResetLesson() }}>↻ Reset Lesson</button>
          <button type="button" onClick={() => { downloadBoardPng(strokes).then((ok) => flash(ok ? 'PNG downloaded' : 'Could not export')) }}>↓ Download Board <em>PNG</em></button>
          <button type="button" onClick={() => flash(downloadBoardHtml(strokes) ? 'HTML downloaded' : 'Could not export')}>↓ Download Board <em>HTML</em></button>
          <button type="button" onClick={() => setInfo('instructions')}>? Instructions</button>
          <button type="button" onClick={() => setInfo('feedback')}>✎ Feedback</button>
        </div>
      )}

      <div className="focus-board">
        <SceneBoard
          scene={scene}
          showCaptions={false}
          showReplay={false}
          visibleSteps={mode === 'lecture' ? visibleSteps : undefined}
          paused={mode === 'lecture' && !playing}
          animationSpeed={speed}
          fillHeight
          loading={busy && !scene}
          illustration={illustrationForScene(scene)}
          boardImage={boardImage}
          onElementClick={(label) => interrupt(`Explain this part: ${label}`, lesson.messages[selected]?.id)}
          overlay={<DrawingLayer lessonId={lesson.id} strokes={strokes} onChange={onStrokesChange} />}
          key={`focus-${selected}-${mode}`}
        />
      </div>

      {scene && (
        <div className="focus-board-actions" role="group" aria-label="Actions for this board">
          <button type="button" onClick={() => inputRef.current?.focus()}>Ask</button>
          <button type="button" onClick={() => setImagePicker(true)}>
            {boardImage ? 'Change image' : 'Add image'}
          </button>
          <button type="button" disabled={busy}
            onClick={() => interrupt('Explain this board.', lesson.messages[selected]?.id)}>Explain this</button>
          <button type="button" disabled={busy}
            onClick={() => interrupt('Explain this board more simply.', lesson.messages[selected]?.id)}>Simpler</button>
          <button type="button" disabled={busy}
            onClick={() => interrupt('Give me a worked example using this board.', lesson.messages[selected]?.id)}>Example</button>
        </div>
      )}

      {askContinue && !busy && (
        <div className="focus-continue" role="dialog" aria-label="Continue lesson?">
          <span>{check}</span>
          <button type="button" className="btn btn--ink btn--sm" onClick={() => void continueFromPage()}>Continue from this page →</button>
          <button type="button" className="btn btn--sm" onClick={() => { setAskContinue(false); setCheck(''); setMode('interactive'); inputRef.current?.focus() }}>Ask a question instead</button>
        </div>
      )}
      {imagePicker && <BoardImagePicker onClose={() => setImagePicker(false)}
        onPick={(url) => { setBoardImage(url); setImagePicker(false) }} />}
      {error && <p className="focus-lesson-caption" role="alert">{error}</p>}
      {!askContinue && (busy || interactiveReply || visibleCheck || (captions && currentStep)) && (
        <div className="focus-lesson-caption" role="status" style={{ maxHeight: '24vh', overflowY: 'auto' }}>
          {busy ? 'Thinking…' : (
            <>
              {interactiveReply || currentStep?.explanation || currentStep?.caption}
              {visibleCheck && (
                <div>
                  <span id={checkPromptId}><strong>Quick check:</strong> {visibleCheck}</span>{' '}
                  {canAnswerCheck && !!selectedMessage.meta?.choices?.length && (
                    <div className="focus-board-actions" role="group" aria-label="Answer choices">
                      {selectedMessage.meta.choices.map((choice) => (
                        <button key={choice} type="button" onClick={() => interrupt(`Quick check: ${visibleCheck}\nMy answer: ${choice}`)}>{choice}</button>
                      ))}
                      <button type="button" onClick={() => interrupt(`Quick check: ${visibleCheck}\nI don’t know.`)}>I don’t know</button>
                    </div>
                  )}
                  {canAnswerCheck && (
                    <button
                      type="button"
                      className="btn btn--sm"
                      onClick={() => {
                        setAnsweringCheckId(answerQuestion ? null : selectedMessage.id)
                        inputRef.current?.focus()
                      }}
                    >
                      {answerQuestion ? 'Cancel answer' : 'Answer quick check'}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
      <div className="focus-bottom">
        <div className="focus-tutor">
          <TutorAvatar tutorId={tutorId} size={52} />
          <button type="button" className="focus-follow" aria-label="Follow tutor’s board" title="Follow tutor’s board"
            aria-pressed={following} data-on={following} onClick={() => setFollowing((value) => !value)}>◎</button>
        </div>
        <form
          className="focus-chat"
          onSubmit={(event) => { event.preventDefault(); send() }}
        >
          <VoiceRecorder onText={(text) => setInput((current) => (current ? `${current} ${text}` : text))} />
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={answerQuestion ? 'Type your answer' : 'Type a message'}
            aria-label={answerQuestion ? 'Type your answer' : 'Type a message'}
            aria-describedby={answerQuestion && !busy && !askContinue ? checkPromptId : undefined}
            onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send() } }}
          />
          <span className="focus-dot" aria-hidden="true">●</span>
          <button type="submit" aria-label={answerQuestion ? 'Send answer' : 'Send message'} disabled={busy}>➤</button>
        </form>
        <div className="focus-playback">
          {mode === 'lecture' && <button type="button" className="focus-round"
            aria-label={playing ? 'Pause' : 'Resume'} title={playing ? 'Pause' : 'Resume'}
            disabled={busy || continuingFrom !== null} onClick={toggleLecture}>{playing ? 'Ⅱ' : '▶'}</button>}
          <button type="button" className="focus-round" aria-label="Simplify this board" title="Simplify this board"
            disabled={busy || !scene} onClick={() => interrupt('Explain this board more simply.', lesson.messages[selected]?.id)}>✋</button>
        </div>
      </div>

      {toast && <div className="focus-toast" role="status">{toast}</div>}
      {info && (
        <div className="focus-modal" role="dialog" aria-label={info}>
          <button type="button" className="focus-round" onClick={() => setInfo(null)} aria-label="Close">×</button>
          {info === 'instructions' ? (
            <div>
              <h3>How to use the board</h3>
              <p>Ask a question or tap the mic. The tutor draws each step. Draw over the board with the pen tools at the bottom right. Switch to Lecture to replay the explanation with voice.</p>
            </div>
          ) : (
            <div>
              <h3>Feedback</h3>
              <p>Tell us what to improve.</p>
              <a className="btn btn--ink btn--sm" href="mailto:hello@sketchloop.example">Send feedback</a>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
