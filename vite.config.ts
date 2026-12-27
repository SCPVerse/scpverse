import { defineConfig } from 'vite'
import { pages } from './tools/pages'
import { nightly } from './tools/night'
import { scope } from './tools/scope'

export default defineConfig({
  base: '/',
  plugins: [pages()],
  // each page's styles only reach that page
  css: { postcss: { plugins: [scope(), nightly()] } },
  server: { port: +(process.env.SITE_PORT || 5317), strictPort: true, hmr: false },
  preview: { port: 5318, strictPort: true },
})
