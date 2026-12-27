import { execFile } from 'node:child_process'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { getPayload } from 'payload'
import config from '@payload-config'
import { z } from 'zod'
import { locales } from '@/utilities/locales'

export const runtime = 'nodejs'
const schema = z.object({
  from: z.enum(locales),
  to: z.enum(locales),
  texts: z.array(z.string().trim().min(1).max(8000)).min(1).max(100),
})
let running = false
export async function POST(request: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (user?.collection !== 'users') return Response.json({}, { status: 401 })
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    return Response.json({}, { status: 415 })
  const body = schema.safeParse(await request.json().catch(() => null))
  if (!body.success || body.data.from === body.data.to || body.data.texts.join('').length > 32000)
    return Response.json({}, { status: 400 })
  if (running) return Response.json({}, { status: 429 })
  running = true
  try {
    const data = await new Promise<string>((resolve, reject) => {
      const child = execFile(
        join(homedir(), '.local/share/AstryxPayloadLab/translate/venv/bin/python'),
        ['-I', join(process.cwd(), 'scripts/translate-local.py')],
        {
          signal: request.signal,
          timeout: 90000,
          encoding: 'utf8',
          // The project's ProcessEnv includes required CMS secrets. Never pass them to the worker.
          env: { HOME: homedir(), PATH: '/usr/bin:/bin' } as unknown as NodeJS.ProcessEnv,
        },
        (err, out) => (err ? reject(err) : resolve(out)),
      )
      child.stdin?.on('error', reject)
      child.stdin?.end(JSON.stringify(body.data))
    })
    const texts = z
      .array(z.string().trim().min(1))
      .length(body.data.texts.length)
      .parse(JSON.parse(data))
    return Response.json({ texts }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return Response.json({ error: 'local_model_unavailable' }, { status: 503 })
  } finally {
    running = false
  }
}
