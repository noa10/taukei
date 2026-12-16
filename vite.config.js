import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { render } from './src/template.js'
import config from './site.config.js'

export default defineConfig({
  plugins: [
    tailwindcss(),
    {
      name: 'tauke-static-html',
      transformIndexHtml: {
        order: 'pre',
        handler: html => render(html, config),
      },
    },
  ],
  build: { assetsInlineLimit: 0 },
})
