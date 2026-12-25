// A17: the site as an app (install, work offline) and the address people can share (U16).
import { rooms } from '../data/rooms'
let ask: (Event & { prompt(): Promise<void> }) | null = null
export const canInstall = () => ask !== null
export async function install(): Promise<void> {
  await ask?.prompt()
  ask = null
}

/** The address with a preview picture. Those pages exist only in the built site (tools/pages.ts). */
export function shareUrl(): string {
  const path = location.hash.slice(1).split('?')[0]
  const root = new URL(import.meta.env.BASE_URL, location.href)
  // only rooms have such a page; everything else shares the plain address
  if (!import.meta.env.PROD || path === '/' || !rooms.some((r) => r.href === `#${path}`)) return location.origin + location.pathname + location.hash
  return new URL(`.${path}/`, root).href
}

export function bindApp(): void {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    ask = e as typeof ask
  })
  if (import.meta.env.PROD && 'serviceWorker' in navigator && window.isSecureContext)
    window.addEventListener('load', () => void navigator.serviceWorker.register(new URL('sw.js', new URL(import.meta.env.BASE_URL, location.href))).catch(() => {}))
}
