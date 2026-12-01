'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function SettingsPage() {
  const [status, setStatus] = useState<Record<string, boolean>>({})

  useEffect(() => {
    fetch('/api/settings/status').then((response) => response.json())
      .then(setStatus).catch(() => setStatus({}))
  }, [])

  return (
    <main className="container page-block">
      <Link href="/" className="link-btn">← Home</Link>
      <h1 className="hand" style={{ fontSize: 34 }}>Settings</h1>
      <section className="panel-body" style={{ marginTop: 16 }}>
        <h3>Connected services</h3>
        <ul>
          <li>AI tutor: {status.localModel ? 'Local model ready' : status.tutor ? 'Cloud provider configured' : 'Sample mode — install Ollama and run ollama pull qwen2.5:3b for generated lessons'}</li>
          <li>ElevenLabs voice: {status.elevenlabs ? 'Connected' : 'Not configured — browser voice fallback is available'}</li>
          <li>Google image search: {status.googleImages ? 'Connected' : 'Not configured'}</li>
        </ul>
        <p className="hint">Keys are read from the server’s environment. Add GOOGLE_API_KEY and GOOGLE_CSE_ID to .env.local, then restart the dev server.</p>
        <p className="hint">Google Custom Search image results may be copyrighted. Check the source page and licensing before reusing an image.</p>
      </section>
    </main>
  )
}
