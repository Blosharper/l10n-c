import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { createI18n } from './core.ts'
import { createEditorMiddleware } from './editor.ts'

const loopback = '127.0.0.1'
export const defaultEditorPort = 5173

export async function serveEditor(root = process.cwd(), port = defaultEditorPort) {
  const editor = createEditorMiddleware(await createI18n({}, root), { protocol: 'http:' })
  const server = createServer((req, res) => {
    const address = server.address() as AddressInfo
    const host = req.headers.host
    const suffix = address.port === 80 ? '' : `:${address.port}`
    if (host !== `${loopback}${suffix}` && host !== `localhost${suffix}`) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Invalid Host')
      return
    }
    res.setHeader('X-Frame-Options', 'DENY')
    void editor(req, res, () => {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Not found')
    })
  })
  await once(server.listen(port, loopback), 'listening')
  const address = server.address() as AddressInfo
  return { server, url: `http://${loopback}:${address.port}/i18n/` }
}
