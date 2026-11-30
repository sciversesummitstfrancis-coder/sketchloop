'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { canListenInBrowser, listenInBrowser, speakInBrowser } from '@/lib/browser-speech'

export function VoiceRecorder({
  onText,
  disabled,
  label = 'Speak your question',
}: {
  onText: (text: string) => void
  disabled?: boolean
  label?: string
}) {
  const [recording, setRecording] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const browserMicRef = useRef(false)

  const stop = useCallback(() => {
    const recorder = recorderRef.current
    if (recorder && recorder.state !== 'inactive') recorder.stop()
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    recorderRef.current = null
    setRecording(false)
  }, [])

  useEffect(() => () => stop(), [stop])

  async function start() {
    setError('')
    if (browserMicRef.current && canListenInBrowser()) {
      setRecording(true)
      listenInBrowser(navigator.language || 'en', (text) => onText(text), () => setRecording(false))
      return
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Voice input is not available in this browser.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const recorder = new MediaRecorder(stream)
      const chunks: BlobPart[] = []
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data)
      }
      recorder.onstop = async () => {
        setBusy(true)
        const form = new FormData()
        form.append('audio', new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }), 'speech.webm')
        try {
          const response = await fetch('/api/voice/transcribe', { method: 'POST', body: form })
          const data = (await response.json()) as { text?: string; error?: string }
          if (!response.ok) throw new Error(data.error ?? 'Could not transcribe audio')
          onText(data.text ?? '')
        } catch {
          browserMicRef.current = canListenInBrowser()
          setError(browserMicRef.current
            ? 'Transcription unavailable. Click the mic again to use your browser.'
            : 'Could not transcribe audio')
        } finally {
          setBusy(false)
        }
      }
      recorder.start()
      recorderRef.current = recorder
      setRecording(true)
    } catch {
      setError('Microphone access was denied.')
    }
  }

  return (
    <span className="voice-wrap">
      <button
        type="button"
        className="voice-btn"
        data-active={recording}
        disabled={disabled || busy}
        onClick={() => (recording ? stop() : void start())}
        aria-label={recording ? 'Stop recording' : label}
        title={recording ? 'Stop recording' : label}
      >
        {recording ? '■' : '🎤'}
        {busy ? ' …' : recording ? ' Stop' : ''}
      </button>
      {error && <span className="voice-error" role="alert">{error}</span>}
    </span>
  )
}

export function SpeakButton({
  text,
  voiceId,
  label = 'Listen',
}: {
  text: string
  voiceId?: string
  label?: string
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => () => {
    audioRef.current?.pause()
    if (audioRef.current) URL.revokeObjectURL(audioRef.current.src)
  }, [])

  async function speak() {
    setError('')
    setBusy(true)
    try {
      const response = await fetch('/api/voice/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.slice(0, 2000), voiceId }),
      })
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string }
        throw new Error(data.error ?? 'Voice generation failed')
      }
      const blob = await response.blob()
      audioRef.current?.pause()
      if (audioRef.current) URL.revokeObjectURL(audioRef.current.src)
      const audio = new Audio(URL.createObjectURL(blob))
      audioRef.current = audio
      await audio.play()
    } catch {
      if (speakInBrowser(text)) {
        setError('Using your browser voice — ElevenLabs is unavailable.')
      } else {
        setError('Voice generation failed.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <span className="voice-wrap">
      <button type="button" className="voice-btn" onClick={() => void speak()} disabled={busy} aria-label={label} title={label}>
        {busy ? '…' : '🔊'} {label}
      </button>
      {error && <span className="voice-error" role="alert">{error}</span>}
    </span>
  )
}

export function VoicePicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const [voices, setVoices] = useState<{ id: string; name: string }[]>([])

  useEffect(() => {
    fetch('/api/voice/voices')
      .then((r) => r.json())
      .then((d: { voices?: { id: string; name: string }[] }) => setVoices(d.voices ?? []))
      .catch(() => setVoices([]))
  }, [])

  if (voices.length === 0) return null
  return (
    <select
      className="voice-select"
      aria-label="Voice"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      title="Tutor voice"
    >
      {voices.map((voice) => (
        <option key={voice.id} value={voice.id}>{voice.name}</option>
      ))}
    </select>
  )
}
