'use client'

import { useState } from 'react'
import { SUBJECT_SCENES } from '@/lib/demo-scenes'
import { SceneBoard } from './scene-board'

export function SubjectGallery() {
  const [active, setActive] = useState(0)
  const item = SUBJECT_SCENES[active]!

  return (
    <div>
      <div className="form-tabs" role="tablist" aria-label="Subjects">
        {SUBJECT_SCENES.map((subject, i) => (
          <button
            key={subject.name}
            type="button"
            role="tab"
            className="form-tab"
            aria-pressed={active === i}
            onClick={() => setActive(i)}
          >
            {subject.name}
          </button>
        ))}
      </div>
      <div className="form-card" key={active}>
        <SceneBoard scene={item.scene} showReplay={false} />
        <div className="form-copy">
          <h3>{item.name}</h3>
          <p>{item.caption}</p>
        </div>
      </div>
    </div>
  )
}
