import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { WelcomeModal } from '@/components/welcome-modal'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <WelcomeModal />
    </>
  )
}
