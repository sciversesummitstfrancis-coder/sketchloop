import Link from 'next/link'
import { getCurrentUser } from '@/lib/auth'
import { translate } from '@/lib/i18n'
import { getLocale } from '@/lib/locale'
import { LocalePicker } from './locale-picker'
import { Logo } from './logo'
import { UserAvatar } from './user-avatar'

export async function SiteHeader() {
  const locale = await getLocale()
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key)
  const user = await getCurrentUser()

  return (
    <header className="site-header" data-solid="false">
      <div className="container">
        <Logo />
        <nav className="main-nav" aria-label="Menu">
          <Link href="/">{t('navLesson')}</Link>
          <Link href="/spaces">{t('navSpaces')}</Link>
          <Link href="/explore">{t('navExplore')}</Link>
          <Link href="/#faq">{t('navFAQ')}</Link>
        </nav>
        <div className="header-end">
          <Link className="signin-link" href={user ? '/lessons' : '/sign-in'}>
            {user ? user.name : t('signIn')}
          </Link>
          <LocalePicker locale={locale} />
          <UserAvatar />
          <Link className="btn btn--ink btn--sm" href="/#start">{t('startFree')}</Link>
          <details className="locale-wrap menu-btn">
            <summary className="locale-btn" aria-label="Menu" style={{ cursor: 'pointer', listStyle: 'none' }}>☰</summary>
            <div className="locale-menu" role="navigation">
              <Link className="locale-btn" href="/" style={{ display: 'block', width: '100%', textAlign: 'left' }}>{t('navLesson')}</Link>
              <Link className="locale-btn" href="/spaces" style={{ display: 'block', width: '100%', textAlign: 'left' }}>{t('navSpaces')}</Link>
              <Link className="locale-btn" href="/explore" style={{ display: 'block', width: '100%', textAlign: 'left' }}>{t('navExplore')}</Link>
              <Link className="locale-btn" href="/#faq" style={{ display: 'block', width: '100%', textAlign: 'left' }}>{t('navFAQ')}</Link>
              <Link className="locale-btn" href={user ? '/lessons' : '/sign-in'} style={{ display: 'block', width: '100%', textAlign: 'left' }}>{user ? t('myLessons') : t('signIn')}</Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  )
}
