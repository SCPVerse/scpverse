import { defineConfig } from 'vite'
import { pages } from './tools/pages'
import { minutes } from './tools/minutes'
import { nightly } from './tools/night'
import { short } from './tools/short'
import { scope } from './tools/scope'
import { scpFolders } from './tools/folders'

/** page → scp096-page and index → rooms: the built file says whose it is. */
const whose = (files: readonly string[], name: string) => {
  if (name === 'index') return files.map((f) => /src\/(?:views|trials)\/([\w-]+)\/index\.ts$/.exec(f.replace(/\\/g, '/'))?.[1]).find(Boolean) ?? name
  const of = files.map((f) => /src\/scp\/(\d+)\/([\w-]+)\.\w+$/.exec(f.replace(/\\/g, '/'))).filter((m) => !!m), m = name === '[name]' ? of[0] : of.find((x) => x[2] === name)
  return m ? `scp${m[1]}-${m[2]}` : name
}

export default defineConfig({
  base: '/',
  plugins: [scpFolders(), pages(), minutes(), short()],
  // each page's styles only reach that page
  css: { postcss: { plugins: [scope(), nightly()] } },
  // a folder of src/scp names its pieces page.ts, scene.ts…: the built file says whose it is
  build: { rollupOptions: { output: {
    chunkFileNames: (c) => `assets/${whose(c.moduleIds, c.name)}-[hash].js`,
    assetFileNames: (a) => `assets/${whose(a.originalFileNames, '[name]')}-[hash][extname]`,
  } } },
  server: { port: +(process.env.SITE_PORT || 5317), strictPort: true, hmr: false },
  preview: { port: 5318, strictPort: true },
})
