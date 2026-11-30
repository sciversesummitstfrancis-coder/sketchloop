'use client'

import { useEffect, useState } from 'react'
import { reelScene } from '@/lib/demo-scenes'
import type { Scene } from '@/lib/scene'
import { SceneBoard } from './scene-board'

const CAPTIONS = [
  'Let’s build this one picture at a time.',
  'Two motions at once: forward stays steady, gravity pulls down.',
  'A is dropped, B is thrown sideways. Which lands first?',
  'Nope — they land together!',
  'After the throw, nothing pushes it forward. Only gravity.',
  'That’s the whole idea.',
]

export function DemoReel() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % CAPTIONS.length), 2600)
    return () => window.clearInterval(timer)
  }, [])

  const visibleSteps = Math.min(Math.max(1, Math.ceil(index / 2)), reelScene.steps.length)
  const scene: Scene = { ...reelScene, steps: reelScene.steps.slice(0, visibleSteps) }

  return (
    <div className="reel-wrap">
      <div className="reel-board">
        <SceneBoard scene={scene} showCaptions={false} showReplay={false} key={`${index}-${visibleSteps}`} />
      </div>
      <div>
        <div className="reel-chat">
          <span className="avatar">Y</span>
          <div><b style={{ fontSize: 11, letterSpacing: '0.06em', color: 'var(--ink-4)' }}>YOU</b><br />why does a kicked ball curve?</div>
        </div>
        <div className="reel-caps">
          {CAPTIONS.map((caption, i) => (
            <p key={i} className="reel-cap" data-active={i === index}>{caption}</p>
          ))}
        </div>
      </div>
    </div>
  )
}
