import path from 'node:path'
import type { Plugin } from 'vite'
import { createI18n, type I18nConfig, type LocaleStore } from 'l10n-c'
import { createEditorMiddleware } from 'l10n-c/editor'

export type { I18nConfig } from 'l10n-c'

/** Development-only locale editor. Open /i18n/ on the Vite dev server. */
export default function i18nPlugin(options: I18nConfig = {}): Plugin {
  let store: LocaleStore
  return {
    name: 'vite-plugin-l10n-c',
    apply: 'serve',
    async configResolved(config) {
      store = await createI18n(options, config.root)
    },
    configureServer(server) {
      const localesDir = store.config.localesDir
      server.watcher.add(localesDir)
      const onChange = (_event: string, file: string) => {
        const relative = path.relative(localesDir, path.resolve(file))
        const segments = relative.split(path.sep)
        if (
          segments.length === 2 &&
          !relative.startsWith('..') &&
          segments[1].endsWith('.json')
        ) {
          server.ws.send('i18n-update', { locale: segments[0] })
        }
      }
      server.watcher.on('all', onChange)
      server.httpServer?.once('close', () =>
        server.watcher.off('all', onChange),
      )
      server.middlewares.use(
        createEditorMiddleware(store, {
          transformHtml: (html) => server.transformIndexHtml('/i18n/', html),
        }),
      )
    },
  }
}
