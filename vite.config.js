import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { relative, sep } from 'node:path'
import { render } from './src/template.js'
import { pages } from './src/pages.js'
import config from './site.config.js'

const root = fileURLToPath(new URL('.', import.meta.url))
const routesByFile = new Map(Object.entries(pages).map(([route, page]) => [page.file, route]))
const input = Object.fromEntries(
  Object.entries(pages).map(([route, page]) => [
    route === '/' ? 'home' : route.slice(1, -1),
    fileURLToPath(new URL(page.file, import.meta.url)),
  ]),
)

export default defineConfig({
  appType: 'mpa',
  plugins: [
    tailwindcss(),
    {
      name: 'tauke-static-html',
      transformIndexHtml: {
        order: 'pre',
        handler(html, context) {
          const file = relative(root, context.filename).split(sep).join('/')
          const route = routesByFile.get(file)
          if (!route) return html
          return render(html, config, route)
        },
      },
    },
  ],
  build: { assetsInlineLimit: 0, rolldownOptions: { input } },
})
