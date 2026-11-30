'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { translate, type LocaleCode } from '@/lib/i18n'

export function AuthForm({ mode, locale }: { mode: 'sign-in' | 'sign-up'; locale: LocaleCode }) {
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key)
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = await fetch(`/api/auth/${mode === 'sign-in' ? 'signin' : 'signup'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong')
      router.push('/lessons')
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
      setBusy(false)
    }
  }

  return (
    <div className="auth-card">
      <h1>{mode === 'sign-in' ? t('signIn') : t('signUp')}</h1>
      <p className="sub">Your lessons stay here, ready when you are.</p>
      <form onSubmit={(e) => void submit(e)}>
        {mode === 'sign-up' && (
          <label className="field">
            <span>{t('name')}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required maxLength={80} />
          </label>
        )}
        <label className="field">
          <span>{t('email')}</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required maxLength={200} />
        </label>
        <label className="field">
          <span>{t('password')}</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'} required minLength={8} maxLength={200} />
        </label>
        <p className="form-error" role="alert">{error}</p>
        <button className="btn btn--ink" type="submit" disabled={busy}>
          {busy ? '…' : mode === 'sign-in' ? t('signIn') : t('createAccountBtn')}
        </button>
      </form>
      <p className="auth-alt">
        {mode === 'sign-in' ? t('noAccount') : t('haveAccount')}{' '}
        <Link href={mode === 'sign-in' ? '/sign-up' : '/sign-in'}>
          {mode === 'sign-in' ? t('signUp') : t('signIn')}
        </Link>
      </p>
    </div>
  )
}
