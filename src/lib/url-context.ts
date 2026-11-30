import { lookup } from 'node:dns/promises'
import http from 'node:http'
import https from 'node:https'
import type { IncomingHttpHeaders } from 'node:http'
import { isIP, type LookupFunction } from 'node:net'
import { stripHtml } from './files'

const BLOCKED_HOSTS = /^(localhost|localhost\.localdomain|metadata\.google\.internal|169\.254\.169\.254)$/i
const MAX_BODY_BYTES = 250_000

/** Reject loopback, private, link-local, reserved and IPv4-mapped IPv6 addresses. */
export function isPrivateAddress(address: string): boolean {
  const ip = address.replace(/^\[|\]$/g, '').toLowerCase()
  if (ip.startsWith('::ffff:')) {
    const mapped = ip.slice(7)
    return isPrivateAddress(mapped)
  }
  if (ip === '::1' || ip === '::' || ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('fe80:')) {
    return true
  }
  const version = isIP(ip)
  if (version === 6) return false
  if (version !== 4) return true
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true
  const [a, b] = parts
  if (a === 0 || a === 10 || a === 127 || a >= 224) return true
  if (a === 169 && b === 254) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 168) return true
  if (a === 100 && b >= 64 && b <= 127) return true
  if (a === 198 && (b === 18 || b === 19)) return true
  return false
}

async function assertPublicUrl(raw: string): Promise<{ url: URL; address: string }> {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new Error('That does not look like a valid URL.')
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Only http and https URLs are allowed.')
  }
  if (url.username || url.password) {
    throw new Error('URLs with credentials are not allowed.')
  }
  if (BLOCKED_HOSTS.test(url.hostname) || url.hostname.endsWith('.local')) {
    throw new Error('That host is not allowed.')
  }
  const literal = isIP(url.hostname)
  const addresses = literal ? [url.hostname] : (await lookup(url.hostname, { all: true })).map((r) => r.address)
  if (addresses.length === 0 || addresses.some(isPrivateAddress)) {
    throw new Error('That host resolves to a private or reserved address.')
  }
  // Pin this address for the actual connection so a second DNS lookup cannot
  // rebinding the hostname to an internal IP between validation and fetch.
  return { url, address: addresses[0]! }
}

type FetchResult = { status: number; headers: IncomingHttpHeaders; body: string }

/** GET a URL over a pinned IP, with a hard cap on the response body. */
function requestPinned(url: URL, address: string): Promise<FetchResult> {
  const family = isIP(address) as 4 | 6
  const transport = url.protocol === 'https:' ? https : http
  const lookupFn: LookupFunction = (_hostname, options, callback) => {
    if (options?.all) {
      const all = callback as (
        error: NodeJS.ErrnoException | null,
        addresses: { address: string; family: number }[],
      ) => void
      all(null, [{ address, family }])
    } else {
      const single = callback as (
        error: NodeJS.ErrnoException | null,
        address: string,
        family: number,
      ) => void
      single(null, address, family)
    }
  }

  return new Promise((resolve, reject) => {
    const request = transport.request(
      url,
      {
        method: 'GET',
        lookup: lookupFn,
        headers: {
          Host: url.host,
          'User-Agent': 'sketchloop-lesson-context/1.0',
          Accept: 'text/html,text/plain',
        },
      },
      (response) => {
        const chunks: Buffer[] = []
        let size = 0
        response.on('data', (chunk: Buffer) => {
          size += chunk.length
          if (size > MAX_BODY_BYTES) {
            response.destroy()
            reject(new Error('That page is too large to use as lesson material.'))
            return
          }
          chunks.push(chunk)
        })
        response.on('end', () => {
          resolve({
            status: response.statusCode ?? 0,
            headers: response.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          })
        })
        response.on('error', reject)
      },
    )
    request.setTimeout(12_000, () => request.destroy(new Error('The page took too long to load.')))
    request.on('error', reject)
    request.end()
  })
}

export async function fetchUrlContext(raw: string): Promise<{ url: string; text: string }> {
  let current = raw
  for (let hop = 0; hop < 4; hop++) {
    const { url, address } = await assertPublicUrl(current)
    const response = await requestPinned(url, address)

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.location
      if (!location) throw new Error('Redirect without a location.')
      current = new URL(location, url).toString()
      continue
    }
    if (response.status !== 200) throw new Error(`The page returned HTTP ${response.status}.`)

    const type = response.headers['content-type'] ?? ''
    if (!/text\/|application\/json/.test(type)) {
      throw new Error('Only text pages can be used as lesson material.')
    }
    const text = /text\/html/.test(type) ? stripHtml(response.body) : response.body.trim().slice(0, 30_000)
    if (!text) throw new Error('No readable text found on that page.')
    return { url: url.toString(), text }
  }
  throw new Error('Too many redirects.')
}
