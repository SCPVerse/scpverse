// A17: the site as an app (install, work offline) and the address people can share (U16).
import { inLang, pageAt } from '../address'
let ask: (Event & { prompt(): Promise<void> }) | null = null
export const canInstall = () => ask !== null
export async function install(): Promise<void> {
  await ask?.prompt()
  ask = null
}

/** The address to pass on. In the built site it has a title and a picture of its own (tools/pages.ts). */
export function shareUrl(): string {
  return location.origin + inLang(pageAt())
}

export function bindApp(): void {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    ask = e as typeof ask
  })
  if (import.meta.env.PROD && 'serviceWorker' in navigator && window.isSecureContext)
    window.addEventListener('load', () => void navigator.serviceWorker.register(new URL('sw.js', new URL(import.meta.env.BASE_URL, location.href))).catch(() => {}))
}
