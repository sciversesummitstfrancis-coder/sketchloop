'use client'

import { useEffect, useRef, useState } from 'react'
import { TUTORS, getTutor } from '@/lib/tutors'
import { TutorAvatar } from './tutor-avatar'

export function TutorPicker({
  value,
  onChange,
  compact = false,
}: {
  value: string
  onChange: (id: string) => void
  compact?: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const tutor = getTutor(value)

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  return (
    <div className="tutor-picker" ref={ref}>
      <button
        type="button"
        className="tutor-picker__button"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((v) => !v)}
        title="Change tutor"
      >
        <TutorAvatar tutorId={value} size={compact ? 26 : 32} />
        <span className="tutor-picker__name">{tutor.name}</span>
        {!compact && <span className="tutor-picker__hint">Change tutor</span>}
        <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="tutor-picker__menu" role="listbox" aria-label="Choose a tutor">
          {TUTORS.map((option) => (
            <button
              key={option.id}
              type="button"
              role="option"
              aria-selected={option.id === value}
              className="tutor-picker__option"
              onClick={() => { onChange(option.id); setOpen(false) }}
            >
              <TutorAvatar tutorId={option.id} size={38} />
              <span>
                <strong>{option.name}</strong>
                <small>{option.tagline}</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
