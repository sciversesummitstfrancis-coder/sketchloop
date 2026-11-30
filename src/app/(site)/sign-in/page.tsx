import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth-form'
import { getLocale } from '@/lib/locale'

export const metadata: Metadata = { title: 'Sign in · Sketchloop' }

export default async function SignInPage() {
  return <div className="page-block"><AuthForm mode="sign-in" locale={await getLocale()} /></div>
}
