import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const SOURCE_DIR = process.env.CAROUSEL_SOURCE_DIR || './demo-images'
const ALT_PREFIX = 'Twitter Inbox image'
const MANIFEST_PATH = path.resolve(process.cwd(), 'docs/evidence/carousel-media.json')

const MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
}

function sniffMime(buf: Buffer): string | null {
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return 'image/png'
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg'
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return 'image/webp'
  }
  return null
}

const EXT_BY_MIME: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
}

async function main() {
  const payload = await getPayload({ config })
  const names = (await fs.readdir(SOURCE_DIR))
    .filter((name) => !name.startsWith('.'))
    .sort((a, b) => a.localeCompare(b, 'en'))

  const seen = new Map<string, string>()
  const unique: { sourceName: string; uploadName: string; buffer: Buffer; mime: string }[] = []
  const duplicates: { sourceName: string; duplicateOf: string }[] = []

  for (const sourceName of names) {
    const fullPath = path.join(SOURCE_DIR, sourceName)
    const stat = await fs.stat(fullPath)
    if (!stat.isFile()) continue
    const buffer = await fs.readFile(fullPath)
    const hash = crypto.createHash('sha256').update(buffer).digest('hex')
    if (seen.has(hash)) {
      duplicates.push({ sourceName, duplicateOf: seen.get(hash)! })
      continue
    }
    seen.set(hash, sourceName)

    const ext = path.extname(sourceName).toLowerCase()
    const mime = MIME_BY_EXT[ext] ?? sniffMime(buffer)
    if (!mime) {
      throw new Error(`Unsupported image type: ${sourceName}`)
    }
    const base = path.basename(sourceName, ext).replace(/\s+/g, '-')
    const uploadName = ext ? sourceName : `${base}${EXT_BY_MIME[mime] ?? '.png'}`
    unique.push({ sourceName, uploadName, buffer, mime })
  }

  const existing = await payload.find({
    collection: 'media',
    where: { alt: { like: ALT_PREFIX } },
    limit: 200,
    depth: 0,
  })
  const existingByAlt = new Map(existing.docs.map((doc) => [doc.alt ?? '', doc]))

  const uploaded: Array<Record<string, unknown>> = []
  let index = 0
  for (const item of unique) {
    index += 1
    const alt = `${ALT_PREFIX} ${String(index).padStart(2, '0')} · ${item.sourceName}`
    const found = existingByAlt.get(alt)
    if (found) {
      payload.logger.info(`Media exists, skipping: ${alt}`)
      uploaded.push({
        id: found.id,
        alt: found.alt,
        filename: found.filename,
        url: found.url,
        sourceName: item.sourceName,
        status: 'existing',
      })
      continue
    }

    const doc = await payload.create({
      collection: 'media',
      data: { alt },
      file: {
        name: item.uploadName,
        data: item.buffer,
        mimetype: item.mime,
        size: item.buffer.byteLength,
      },
    })
    payload.logger.info(`Uploaded media: ${doc.filename} (id ${doc.id})`)
    uploaded.push({
      id: doc.id,
      alt: doc.alt,
      filename: doc.filename,
      url: doc.url,
      sourceName: item.sourceName,
      status: 'uploaded',
    })
  }

  await fs.mkdir(path.dirname(MANIFEST_PATH), { recursive: true })
  await fs.writeFile(
    MANIFEST_PATH,
    JSON.stringify({ sourceDir: SOURCE_DIR, totalSourceFiles: names.length, uploaded, duplicates }, null, 2),
  )
  payload.logger.info(`Uploaded/reused ${uploaded.length} media items; skipped ${duplicates.length} duplicates.`)
  payload.logger.info(`Manifest: ${MANIFEST_PATH}`)
  console.log(JSON.stringify({ uploaded: uploaded.length, duplicates }, null, 2))
  process.exit(0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
