import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="container-narrow" style={{ padding: '90px 0', textAlign: 'center' }}>
      <h1 className="h2">Nothing on this board… yet.</h1>
      <p className="lede">That page doesn’t exist, but your next lesson is one question away.</p>
      <p style={{ marginTop: 24 }}><Link className="btn btn--ink" href="/">Back to Sketchloop</Link></p>
    </div>
  )
}
