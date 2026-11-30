import { NextRequest, NextResponse } from 'next/server'
import { getOrCreateOwnerId, isSameOrigin } from '@/lib/auth'
import { extractFileText, MAX_FILE_BYTES } from '@/lib/files'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  const owner = await getOrCreateOwnerId()
  if (!rateLimit(`upload:${owner}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many uploads. Try again later.' }, { status: 429 })
  }

  const form = await request.formData().catch(() => null)
  const file = form?.get('file')
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Choose a file to upload.' }, { status: 400 })
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: 'Files must be under 5 MB.' }, { status: 413 })
  }
  const text = await extractFileText(file)
  return NextResponse.json({
    name: file.name.slice(0, 200),
    mime: file.type,
    size: file.size,
    text,
  })
}
