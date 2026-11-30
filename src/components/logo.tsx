export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <a className="logo" href="/" aria-label="Sketchloop home">
      <span className="wordmark">sketchloop</span>
      {!compact && <span className="brand-tag">AI whiteboard tutor</span>}
    </a>
  )
}
