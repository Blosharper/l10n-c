import { expect, it, vi } from 'vitest'
import { Window } from 'happy-dom'
import { once } from 'node:events'
import fs from 'node:fs/promises'
import { request } from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { serveEditor } from '../src/serve'

it('serves the standalone editor, exports filtered drafts to CSV and publishes to the configured files', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'l10n-c-editor-'))
  let listener: Awaited<ReturnType<typeof serveEditor>> | undefined
  let window: Window | undefined
  try {
    await fs.mkdir(path.join(root, 'messages/en'), { recursive: true })
    await fs.mkdir(path.join(root, 'messages/fr'))
    await fs.writeFile(path.join(root, 'messages/en/ui.json'), '{"ui":{"start":"Start"}}')
    await fs.writeFile(path.join(root, 'messages/en/shop.json'), '{"shop":{"buy":"Buy"}}')
    await fs.writeFile(path.join(root, 'messages/fr/ui.json'), '{"ui":{"start":"Commencer"}}')
    await fs.writeFile(path.join(root, 'l10n-c.config.json'), JSON.stringify({
      localesDir: 'messages',
      baseLanguage: 'en',
      mirrors: ['mirror'],
      languageOrder: ['en', 'fr'],
    }))

    listener = await serveEditor(root, 0)
    const url = new URL(listener.url)
    expect(url.hostname).toBe('127.0.0.1')
    const fetchEditor = (route: string, init?: RequestInit) =>
      fetch(new URL(route, url), init)
    const get = (route: string) => fetchEditor(route)
    const post = (changes: unknown, headers = {}) =>
      fetchEditor('/i18n/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ changes }),
      })

    expect(await (await get('/i18n/api/config')).json()).toEqual({
      baseLanguage: 'en',
      languageOrder: ['en', 'fr'],
    })
    expect(await (await get('/i18n/api/locales?fresh=1')).json()).toEqual({
      en: { 'shop.buy': 'Buy', 'ui.start': 'Start' },
      fr: { 'ui.start': 'Commencer' },
    })
    expect((await get('/i18n/api/locales-extra')).status).toBe(404)
    expect((await get('/l10n-c.config.json')).status).toBe(404)

    const forged = request(new URL('/i18n/api/locales', url), {
      headers: { Host: `outside.example:${url.port}` },
    })
    forged.end()
    const [denied] = await once(forged, 'response')
    expect(denied.statusCode).toBe(403)
    denied.resume()

    const invalid = { en: { 'ui.start': 'bad' } }
    expect((await post(invalid, { Origin: url.origin.replace('http:', 'https:') })).status).toBe(400)
    expect((await post(invalid, { 'Content-Type': 'application/jsonp' })).status).toBe(400)
    expect((await post({
      ...invalid,
      fr: { 'ui.__proto__.x': 'bad' },
    })).status).toBe(400)
    expect((await post({ en: { 'ui.start': 'x'.repeat(2 * 1024 * 1024) } })).status).toBe(400)
    expect(JSON.parse(await fs.readFile(path.join(root, 'messages/en/ui.json'), 'utf8')))
      .toEqual({ ui: { start: 'Start' } })

    const htmlResponse = await get('/i18n/')
    expect(htmlResponse.status).toBe(200)
    const html = await htmlResponse.text()
    expect(html).toContain('src="/i18n/app.js"')
    const scriptResponse = await get('/i18n/app.js')
    expect(scriptResponse.status).toBe(200)

    window = new Window({
      url: `${url}?language=en,unknown`,
      settings: {
        enableJavaScriptEvaluation: true,
        disableCSSFileLoading: true,
        disableJavaScriptFileLoading: true,
      },
    })
    window.document.write(html.replace(/<script[\s\S]*?<\/script>/g, ''))
    class Observer {
      callback: (entries: unknown[]) => void
      constructor(callback: (entries: unknown[]) => void) {
        this.callback = callback
      }
      observe(target: Element) {
        this.callback([{ target, isIntersecting: true }])
      }
      disconnect() {}
    }
    const alerts = vi.fn()
    Object.assign(window, {
      IntersectionObserver: Observer,
      fetch: (route: string, init?: RequestInit) => {
        if (init?.method !== 'POST') return fetchEditor(route, init)
        const headers = new Headers(init.headers)
        headers.set('Origin', url.origin)
        return fetchEditor(route, { ...init, headers })
      },
      alert: alerts,
    })
    const blobs: Blob[] = []
    window.URL.createObjectURL = (blob: unknown) => {
      blobs.push(blob as Blob)
      return 'blob:test'
    }
    window.URL.revokeObjectURL = vi.fn()
    window.eval(await scriptResponse.text())

    const doc = window.document
    await vi.waitFor(() => expect(doc.querySelectorAll('#table-head th')).toHaveLength(2))
    const search = doc.querySelector('#search') as unknown as HTMLInputElement
    search.value = 'start'
    search.dispatchEvent(new window.Event('input'))
    expect(doc.querySelectorAll('#table-body tr')).toHaveLength(1)
    const cell = doc.querySelector('.editable-cell')!
    cell.dispatchEvent(new window.MouseEvent('click'))
    const editor = cell.querySelector('textarea') as unknown as HTMLTextAreaElement
    editor.value = 'Début, maintenant'
    editor.dispatchEvent(new window.Event('blur'))
    expect(doc.querySelector('#btn-publish')!.textContent).toContain('(1)')
    doc.querySelector('#btn-download-csv')!.dispatchEvent(new window.MouseEvent('click'))
    expect(blobs).toHaveLength(1)
    const csv = await blobs[0].text()
    expect(csv).toContain('ui.start,"Début, maintenant"')
    expect(csv).not.toContain('shop.buy')
    doc.querySelector('#btn-publish')!.dispatchEvent(new window.MouseEvent('click'))
    await vi.waitFor(() => expect(doc.querySelector('.changed')).toBeNull())
    expect(alerts).not.toHaveBeenCalled()

    const file = await fs.readFile(path.join(root, 'messages/en/ui.json'), 'utf8')
    expect(JSON.parse(file)).toEqual({ ui: { start: 'Début, maintenant' } })
    expect(await fs.readFile(path.join(root, 'mirror/en/ui.json'), 'utf8')).toBe(file)
    expect((await (await get('/i18n/api/locales')).json()).en['ui.start']).toBe('Début, maintenant')

    const responses = await Promise.all([
      post({ en: { 'ui.first': 'First' } }),
      post({ en: { 'ui.second': 'Second' } }),
    ])
    expect(responses.map((response) => response.status)).toEqual([200, 200])
    expect((await (await get('/i18n/api/locales')).json()).en).toMatchObject({
      'ui.start': 'Début, maintenant',
      'ui.first': 'First',
      'ui.second': 'Second',
    })
  } finally {
    await window?.happyDOM.close()
    const server = listener?.server
    if (server) await new Promise<void>((resolve) => server.close(() => resolve()))
    await fs.rm(root, { recursive: true, force: true })
  }
})
