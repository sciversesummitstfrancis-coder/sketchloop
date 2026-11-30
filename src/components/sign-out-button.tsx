'use client'

import { useRouter } from 'next/navigation'

export function SignOutButton({ label }: { label: string }) {
  const router = useRouter()
  return (
    <button
      type="button"
      className="btn btn--ghost btn--sm"
      onClick={async () => {
        await fetch('/api/auth/signout', { method: 'POST' })
        router.push('/')
        router.refresh()
      }}
    >
      {label}
    </button>
  )
}
