export function canSpeakInBrowser(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function speakInBrowser(text: string, speed = 1, onEnd?: (completed: boolean) => void): boolean {
  if (!canSpeakInBrowser()) return false
  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 2000))
    utterance.rate = Math.min(2, Math.max(0.5, speed))
    utterance.onend = () => onEnd?.(true)
    utterance.onerror = () => onEnd?.(false)
    window.speechSynthesis.speak(utterance)
    return true
  } catch {
    return false
  }
}

type BrowserRecognition = {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

export function canListenInBrowser(): boolean {
  if (typeof window === 'undefined') return false
  const scope = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }
  return Boolean(scope.SpeechRecognition || scope.webkitSpeechRecognition)
}

export function listenInBrowser(lang: string, onText: (text: string) => void, onDone: () => void): boolean {
  if (!canListenInBrowser()) return false
  const scope = window as unknown as { SpeechRecognition?: new () => BrowserRecognition; webkitSpeechRecognition?: new () => BrowserRecognition }
  try {
    const Recognition = scope.SpeechRecognition || scope.webkitSpeechRecognition!
    const recognition = new Recognition()
    recognition.lang = lang
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onresult = (event) => onText(event.results[0]![0]!.transcript)
    recognition.onerror = onDone
    recognition.onend = onDone
    recognition.start()
    return true
  } catch {
    return false
  }
}

export function stopBrowserSpeech() {
  if (canSpeakInBrowser()) window.speechSynthesis.cancel()
}
