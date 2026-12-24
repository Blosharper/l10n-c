import fs from 'node:fs/promises'
import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertSegment } from './config.ts'
import { validateChanges, type LocaleStore } from './core.ts'

const assetsDir =
  typeof __dirname !== 'undefined'
    ? path.resolve(__dirname, '../ui')
    : fileURLToPath(new URL('../ui', import.meta.url))
const maxBodyBytes = 2 * 1024 * 1024

async function readChanges(req: IncomingMessage, protocol?: string) {
  const origin = req.headers.origin
  if (origin) {
    const url = new URL(origin)
    if (url.host !== req.headers.host || (protocol && url.protocol !== protocol))
      throw new Error('Cross-origin writes are not allowed')
  }
  const contentType = req.headers['content-type']?.split(';', 1)[0].trim()
  if (contentType?.toLowerCase() !== 'application/json')
    throw new Error('Expected application/json')
  if (Number(req.headers['content-length']) > maxBodyBytes)
    throw new Error('Payload exceeds 2 MiB')

  const chunks: Buffer[] = []
  let bytes = 0
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    bytes += buffer.length
    if (bytes <= maxBodyBytes) chunks.push(buffer)
  }
  if (bytes > maxBodyBytes) throw new Error('Payload exceeds 2 MiB')

  const payload: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  if (
    !payload ||
    typeof payload !== 'object' ||
    Array.isArray(payload) ||
    !('changes' in payload)
  )
    throw new Error('Expected { changes: { language: { key: value } } }')
  const changes = payload.changes
  if (!changes || typeof changes !== 'object' || Array.isArray(changes))
    throw new Error('Changes must be an object')
  for (const [language, data] of Object.entries(changes)) {
    assertSegment(language, 'language')
    validateChanges(data)
  }
  return changes as Record<string, Record<string, string>>
}

function send(res: ServerResponse, status: number, type: string, body: string) {
  res.writeHead(status, {
    'Content-Type': `${type}; charset=utf-8`,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  })
  res.end(body)
}

function json(res: ServerResponse, status: number, data: unknown) {
  send(res, status, 'application/json', JSON.stringify(data))
}

/** Mount the fixed editor routes before any application base-path middleware. */
export function createEditorMiddleware(
  store: LocaleStore,
  {
    transformHtml,
    protocol,
  }: {
    transformHtml?: (html: string) => string | Promise<string>
    protocol?: 'http:' | 'https:'
  } = {},
) {
  // A publish reads and rewrites locale files. Serialize publishes on this mount
  // so concurrent requests editing different keys cannot overwrite each other.
  let pendingPublish = Promise.resolve()
  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const pathname = (req.url ?? '').split('?', 1)[0]
    const route = `${req.method} ${pathname}`
    try {
      switch (route) {
        case 'GET /i18n/api/locales':
          await pendingPublish
          json(res, 200, await store.getLocales())
          return
        case 'GET /i18n/api/config':
          json(res, 200, {
            baseLanguage: store.config.baseLanguage,
            languageOrder: store.config.languageOrder,
          })
          return
        case 'POST /i18n/api/publish': {
          let changes: Awaited<ReturnType<typeof readChanges>>
          try {
            changes = await readChanges(req, protocol)
          } catch (error) {
            json(res, 400, { error: (error as Error).message })
            return
          }
          const published = pendingPublish.then(async () => {
            for (const [language, data] of Object.entries(changes)) {
              if (Object.keys(data).length) await store.saveLocale(language, data)
            }
          })
          pendingPublish = published.catch(() => {})
          await published
          json(res, 200, { success: true })
          return
        }
        case 'GET /i18n/app.js': {
          const script = await fs.readFile(path.join(assetsDir, 'app.js'), 'utf8')
          send(res, 200, 'text/javascript', script)
          return
        }
        case 'GET /i18n':
        case 'GET /i18n/':
        case 'GET /i18n/index.html': {
          const html = await fs.readFile(path.join(assetsDir, 'index.html'), 'utf8')
          const content = transformHtml ? await transformHtml(html) : html
          send(res, 200, 'text/html', content)
          return
        }
      }
    } catch (error) {
      json(res, 500, { error: (error as Error).message })
      return
    }
    next()
  }
}
