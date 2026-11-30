import { extractText, getDocumentProxy } from 'unpdf'

export const MAX_FILE_BYTES = 5 * 1024 * 1024
export const MAX_PDF_TEXT_CHARS = 180_000
const MAX_TEXT_CHARS = 30_000

export async function extractFileText(file: File): Promise<string> {
  const name = file.name.toLowerCase()
  const buffer = Buffer.from(await file.arrayBuffer())
  const mime = file.type.toLowerCase()

  try {
    if (mime === 'application/pdf' || name.endsWith('.pdf')) {
      const pdf = await getDocumentProxy(new Uint8Array(buffer))
      const { text } = await extractText(pdf, { mergePages: false })
      return text.map((page, i) => `[PDF page ${i + 1}]\n${page.trim()}`).join('\n\n').slice(0, MAX_PDF_TEXT_CHARS)
    }

    if (
      mime.startsWith('text/') ||
      /\.(txt|md|markdown|csv|tsv|log|json|xml)$/.test(name)
    ) {
      return buffer.toString('utf8').slice(0, MAX_TEXT_CHARS)
    }

    if (mime.startsWith('image/')) {
      return `[Image: ${file.name}. Attach the image; a vision-enabled provider can read it directly.]`
    }

    return `[Attached file: ${file.name} (${mime || 'unknown type'}). Text could not be extracted locally.]`
  } catch (error) {
    return `[Could not read ${file.name}: ${error instanceof Error ? error.message : 'unknown error'}]`
  }
}

export function stripHtml(html: string): string {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_TEXT_CHARS)
}
