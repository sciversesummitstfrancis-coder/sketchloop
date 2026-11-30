import { existsSync } from 'node:fs'
import Link from 'next/link'

export const metadata = { title: 'Download Sketchloop' }
export const dynamic = 'force-dynamic'

function DownloadLink({ filename, platform }: { filename: string; platform: string }) {
  const asset = `/downloads/${filename}`
  const repository = process.env.SKETCHLOOP_RELEASE_REPO
  const href = existsSync(`public${asset}`) ? asset
    : repository && /^[\w.-]+\/[\w.-]+$/.test(repository)
      ? `https://github.com/${repository}/releases/latest/download/${filename}`
      : null
  return href
    ? <a className="btn btn--ink" href={href}>Download for {platform}</a>
    : <span>The {platform} package hasn’t been published here yet.</span>
}

export default function DownloadPage() {
  return (
    <main className="container page-block">
      <h1>Download Sketchloop</h1>
      <p>Run the whiteboard tutor locally on Linux or Windows.</p>
      <h2>Linux (x86-64)</h2>
      <p><DownloadLink filename="sketchloop-linux-x64.tar.gz" platform="Linux" /></p>
      <ol>
        <li>Extract the archive and open the Sketchloop folder.</li>
        <li>Run <code>./Start-Sketchloop.sh</code> in a terminal from that folder.</li>
        <li>Open <code>http://127.0.0.1:3131/</code> in your browser.</li>
      </ol>
      <h2>Windows (64-bit)</h2>
      <p><DownloadLink filename="sketchloop-windows-x64.zip" platform="Windows" /></p>
      <ol>
        <li>Extract the ZIP and open the Sketchloop folder.</li>
        <li>Double-click <code>Start-Sketchloop.cmd</code>.</li>
        <li>Open <code>http://127.0.0.1:3131/</code> in your browser.</li>
      </ol>
      <p>Sample lessons run without a key. For generated lessons, use the included <code>.env.example</code> to set up your own provider in <code>~/.local/share/sketchloop/.env</code> on Linux, or <code>%LOCALAPPDATA%\Sketchloop\.env</code> on Windows.</p>
      <Link href="/">Back to Sketchloop</Link>
    </main>
  )
}
