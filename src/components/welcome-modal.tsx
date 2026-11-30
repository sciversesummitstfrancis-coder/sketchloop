'use client'

import { useEffect, useState } from 'react'

export function WelcomeModal() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')

  useEffect(() => {
    if (!localStorage.getItem('sketch_name')) setOpen(true)
  }, [])

  function save() {
    const value = name.trim().slice(0, 60)
    if (!value) return
    localStorage.setItem('sketch_name', value)
    window.dispatchEvent(new Event('sketch-name'))
    setOpen(false)
  }

  if (!open) return null

  return (
    <div className="welcome-overlay" role="dialog" aria-modal="true" aria-label="Welcome to Sketchloop">
      <div className="welcome-card">
        <div className="welcome-avatar" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="64" height="64">
            <circle cx="32" cy="32" r="30" fill="#FFD24D" />
            <circle cx="32" cy="27" r="11" fill="#F2B68C" />
            <path d="M21 27a11 11 0 0 1 22 0c0-9-5-14-11-14s-11 5-11 14Z" fill="#16223B" />
            <path d="M14 60c2-11 9-16 18-16s16 5 18 16" fill="#4F46E5" />
            <circle cx="28" cy="27" r="1.4" fill="#16223B" />
            <circle cx="36" cy="27" r="1.4" fill="#16223B" />
            <path d="M29 32q3 2 6 0" stroke="#16223B" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          </svg>
        </div>
        <h2>Welcome</h2>
        <h3>What should we call you?</h3>
        <p>This is the name we’ll use when we talk to you.</p>
        <input
          autoFocus
          value={name}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => { if (event.key === 'Enter') save() }}
          placeholder="Your name"
          aria-label="Your name"
          maxLength={60}
        />
        <button type="button" className="btn btn--ink" onClick={save} disabled={!name.trim()}>Continue</button>
      </div>
    </div>
  )
}
