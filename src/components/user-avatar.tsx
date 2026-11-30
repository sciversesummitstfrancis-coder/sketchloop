'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

export function UserAvatar() {
  const [name, setName] = useState('')

  useEffect(() => {
    const read = () => setName(localStorage.getItem('sketch_name') ?? '')
    read()
    window.addEventListener('sketch-name', read)
    return () => window.removeEventListener('sketch-name', read)
  }, [])

  if (!name) return null
  const initials = name
    .trim()
    .split(/\s+/)
    .map((part) => part[0] ?? '')
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <Link className="user-avatar" href="/lessons" title={name} aria-label={`${name}'s lessons`}>
      {initials}
    </Link>
  )
}
