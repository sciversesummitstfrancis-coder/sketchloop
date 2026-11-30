import type { Metadata } from 'next'
import Link from 'next/link'
import { getCurrentUser, getOwnerId } from '@/lib/auth'
import { listLessons } from '@/lib/db'
import { translate } from '@/lib/i18n'
import { getLocale } from '@/lib/locale'
import { SignOutButton } from '@/components/sign-out-button'
import { LessonSearch } from '@/components/lesson-search'

export const metadata: Metadata = { title: 'My lessons · Sketchloop' }

export default async function LessonsPage() {
  const locale = await getLocale()
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key)
  const [owner, user] = await Promise.all([getOwnerId(), getCurrentUser()])
  const lessons = listLessons(owner)

  return (
    <>
      <div className="lesson-top">
        <div className="container">
          <Link href="/" className="link-btn">← {t('backHome')}</Link>
          <span className="lesson-title" style={{ marginLeft: 12 }}>{t('myLessons')}</span>
          {user && <SignOutButton label={t('signOut')} />}
        </div>
      </div>
      <div className="container page-block">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
          <p className="page-sub" style={{ margin: 0 }}>{user ? user.email : 'Guest lessons are saved in this browser.'}</p>
          <span style={{ display: 'flex', gap: 8 }}>
            <Link className="btn" href="/settings">Settings</Link>
            <Link className="btn" href="/calendar">Calendar</Link>
            <Link className="btn" href="/canvas">Spatial canvas</Link>
            <Link className="btn btn--ink" href="/#start">+ {t('newLesson')}</Link>
          </span>
        </div>
        <LessonSearch />
        {lessons.length === 0 ? (
          <div className="empty-state">
            <p className="hand" style={{ fontSize: 28, margin: 0 }}>{t('ctaA')}</p>
            <p>{t('ctaLede')}</p>
            <Link className="btn btn--ink" href="/#start">{t('startFree')}</Link>
          </div>
        ) : (
          <div className="lesson-list">
            {lessons.map((lesson) => (
              <Link key={lesson.id} href={`/lesson/${lesson.id}`} className="lesson-item">
                <span className="badge">{lesson.mode}</span>
                <span className="lesson-item-title">{lesson.title}</span>
                <span className="hint">{new Date(lesson.updated_at).toLocaleDateString()} · {lesson.language}</span>
                {lesson.status === 'finished' && <span className="badge badge--done">{t('finished')}</span>}
                <span className="link-btn">{t('continueLesson')} →</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
