import { describe, expect, it } from 'vitest'
import { extractJson } from '../src/lib/ai/prompts'
import { hashPassword, verifyPassword } from '../src/lib/password'
import { isPrivateAddress } from '../src/lib/url-context'
import { stripHtml } from '../src/lib/files'
import { rateLimit } from '../src/lib/rate-limit'
import { isSameOrigin } from '../src/lib/auth'
import { NextRequest } from 'next/server'
import { normalizeTurn } from '../src/lib/ai/normalize'

describe('password hashing', () => {
  it('verifies correct passwords and rejects wrong ones', () => {
    const hash = hashPassword('correct horse battery staple')
    expect(verifyPassword('correct horse battery staple', hash)).toBe(true)
    expect(verifyPassword('wrong', hash)).toBe(false)
    expect(hash).not.toContain('correct horse')
  })
})

describe('model JSON extraction', () => {
  it('handles fenced and chatty responses', () => {
    expect(extractJson('Sure!\n```json\n{"narration":"hi"}\n```')).toEqual({ narration: 'hi' })
    expect(extractJson('Here you go: {"narration":"hi"} done')).toEqual({ narration: 'hi' })
  })

  it('repairs common malformed model JSON', () => {
    expect(extractJson('{"narration":"hi",}')).toEqual({ narration: 'hi' })
    expect(extractJson('{"steps":[[1,2]\n[3,4]]}')).toEqual({ steps: [[1, 2], [3, 4]] })
    expect(extractJson('{"narration":"line one\nline two"}')).toEqual({ narration: 'line one\nline two' })
    expect(extractJson('{"narration":"hi","scene":{"steps":[{"id":"s1"')).toMatchObject({ narration: 'hi' })
    expect(extractJson('{"narration":"use \\(x\\) and \\% here"}')).toEqual({ narration: 'use \\(x\\) and \\% here' })
  })
})

describe('turn normalisation', () => {
  it('accepts a diagram-only response as the scene', () => {
    const turn = normalizeTurn(
      JSON.stringify({ title: 'Rayleigh scattering', steps: [
        { id: 's1', caption: 'Sunlight', elements: [{ type: 'text', x: 80, y: 80, text: 'Sunlight' }, { type: 'line', x1: 10, y1: 10, x2: 90, y2: 10 }, { type: 'dot', cx: 50, cy: 50, r: 4 }] },
        { id: 's2', caption: 'Blue scatters', elements: [{ type: 'text', x: 80, y: 140, text: 'Blue' }, { type: 'dot', cx: 90, cy: 90, r: 4 }, { type: 'line', x1: 20, y1: 20, x2: 80, y2: 20 }] },
        { id: 's3', caption: 'Red passes', elements: [{ type: 'text', x: 80, y: 200, text: 'Red' }, { type: 'dot', cx: 120, cy: 120, r: 4 }, { type: 'line', x1: 30, y1: 30, x2: 90, y2: 30 }] },
      ] }),
      'Why is the sky blue?',
      1,
    )
    expect(turn.usedFallback).toBe(false)
    expect(turn.scene?.title).toBe('Rayleigh scattering')
    expect(turn.scene?.steps[0]?.elements[0]).toMatchObject({ type: 'text', text: 'Sunlight' })
  })

  it('replaces a sparse diagram with a full teaching board', () => {
    const turn = normalizeTurn(
      JSON.stringify({ title: 'Sparse', steps: [{ id: 's1', caption: 'A', elements: [{ type: 'text', x: 80, y: 80, text: 'A' }] }] }),
      'Why is the sky blue?',
    )
    expect(turn.usedFallback).toBe(true)
    expect(turn.scene!.steps.length).toBeGreaterThanOrEqual(3)
  })
})

describe('same-origin check', () => {
  const request = (url: string, origin: string) =>
    new NextRequest(url, { headers: { origin } })

  it('allows loopback aliases used by the packaged app', () => {
    expect(isSameOrigin(request('http://localhost:3131/api/lessons', 'http://127.0.0.1:3131'))).toBe(true)
    expect(isSameOrigin(request('http://127.0.0.1:3131/api/lessons', 'http://localhost:3131'))).toBe(true)
  })

  it('still rejects other origins and ports', () => {
    expect(isSameOrigin(request('http://localhost:3131/api/lessons', 'http://evil.example:3131'))).toBe(false)
    expect(isSameOrigin(request('http://localhost:3131/api/lessons', 'http://localhost:3132'))).toBe(false)
  })
})

describe('rate limiting', () => {
  it('allows a bounded number of attempts per key', () => {
    const key = `test-${Math.random()}`
    expect(rateLimit(key, 3, 60_000)).toBe(true)
    expect(rateLimit(key, 3, 60_000)).toBe(true)
    expect(rateLimit(key, 3, 60_000)).toBe(true)
    expect(rateLimit(key, 3, 60_000)).toBe(false)
  })
})

describe('URL context safety', () => {
  it('blocks private and reserved addresses', () => {
    for (const ip of ['127.0.0.1', '10.0.0.5', '192.168.1.1', '169.254.169.254', '172.20.0.1', '::1', '::ffff:127.0.0.1']) {
      expect(isPrivateAddress(ip), ip).toBe(true)
    }
    expect(isPrivateAddress('93.184.216.34')).toBe(false)
  })

  it('strips script and style content from HTML', () => {
    const text = stripHtml('<html><script>alert(1)</script><p>Hello <b>world</b></p></html>')
    expect(text).toBe('Hello world')
  })
})
