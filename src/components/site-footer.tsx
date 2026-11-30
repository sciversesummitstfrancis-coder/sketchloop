import Link from 'next/link'
import { translate } from '@/lib/i18n'
import { getLocale } from '@/lib/locale'
import { LocalePicker } from './locale-picker'
import { Logo } from './logo'

export async function SiteFooter() {
  const locale = await getLocale()
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key)

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo compact />
            <p style={{ marginTop: 12 }}>{t('footerLine')}</p>
            <p>{t('footerQuestions')} <a href="mailto:hello@sketchloop.example">hello@sketchloop.example</a></p>
          </div>
          <div className="footer-links">
            <Link href="/ai-homework-helper">AI homework helper</Link>
            <Link href="/ai-math-tutor">AI math tutor</Link>
            <Link href="/parents">{t('navParents')}</Link>
            <Link href="/schools">{t('navSchools')}</Link>
            <Link href="/pricing">{t('navPricing')}</Link>
            <Link href="/terms">Terms of Service</Link>
            <Link href="/privacy">Privacy Policy</Link>
          </div>
          <div>
            <LocalePicker locale={locale} />
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Sketchloop. Built as an independent learning project.</span>
          <span className="hand">Where the aha happens, on the board.</span>
        </div>
      </div>
    </footer>
  )
}
