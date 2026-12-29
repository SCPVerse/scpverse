import { defineConfig } from 'vite'
import { pages } from './tools/pages'
import { minutes } from './tools/minutes'
import { nightly } from './tools/night'
import { short } from './tools/short'
import { scope } from './tools/scope'

export default defineConfig({
  base: '/',
  plugins: [pages(), minutes(), short()],
  // each page's styles only reach that page
  css: { postcss: { plugins: [scope(), nightly()] } },
  server: { port: +(process.env.SITE_PORT || 5317), strictPort: true, hmr: false },
  preview: { port: 5318, strictPort: true },
})
