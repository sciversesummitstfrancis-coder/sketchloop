import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3001'),
  title: 'Sketchloop: a voice tutor that teaches live on a whiteboard',
  description:
    'Stuck on a problem? Ask out loud or type. Sketchloop talks you through it and draws every step on a whiteboard, in your language.',
  applicationName: 'Sketchloop',
  openGraph: {
    title: 'Sketchloop: the AI tutor that draws every step',
    description: 'Type a question, snap your homework, and watch the solution get drawn out step by step.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <div id="site-root">{children}</div>
      </body>
    </html>
  )
}
