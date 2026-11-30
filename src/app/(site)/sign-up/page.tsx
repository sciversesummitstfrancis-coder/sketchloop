import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth-form'
import { getLocale } from '@/lib/locale'

export const metadata: Metadata = { title: 'Create account · Sketchloop' }

export default async function SignUpPage() {
  return <div className="page-block"><AuthForm mode="sign-up" locale={await getLocale()} /></div>
}
