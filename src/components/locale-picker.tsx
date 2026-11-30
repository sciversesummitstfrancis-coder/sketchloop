'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { LOCALES, translate, type LocaleCode } from '@/lib/i18n'

export function LocalePicker({
  locale,
  variant = 'header',
  onChange,
}: {
  locale: string
  variant?: 'header' | 'inline'
  onChange?: (code: string) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const current = LOCALES.find((l) => l.code === locale) ?? LOCALES[0]

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  function choose(code: LocaleCode) {
    setOpen(false)
    document.cookie = `sketch_lang=${code};path=/;max-age=31536000;samesite=lax`
    if (onChange) onChange(code)
    else router.refresh()
  }

  return (
    <div className={variant === 'inline' ? 'lang-pick' : 'locale-wrap'} ref={ref}>
      <button
        type="button"
        className={variant === 'inline' ? '' : 'locale-btn'}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((v) => !v)}
        style={variant === 'inline' ? undefined : undefined}
      >
        {variant === 'inline' ? (
          <>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
            </svg>
            <span>{current.short}</span>
            <span className="hand" style={{ fontSize: 18 }}>{current.label}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </>
        ) : (
          <>{current.short} <span aria-hidden="true">▾</span></>
        )}
      </button>
      {open && (
        <div className="locale-menu" role="listbox" aria-label={translate(locale, 'language')}>
          {LOCALES.map((l) => (
            <button
              key={l.code}
              type="button"
              role="option"
              aria-current={l.code === locale}
              aria-selected={l.code === locale}
              onClick={() => choose(l.code)}
            >
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
