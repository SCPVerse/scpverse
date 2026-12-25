// Cloudflare's Turnstile, on the gatehouse sheet. The script only comes from Cloudflare when the owner has turned it on.
interface Api { render: (at: HTMLElement, o: Record<string, unknown>) => string; reset: (id: string) => void }
const api = () => (window as unknown as { turnstile?: Api }).turnstile
let coming: Promise<void> | null = null
const script = () => (coming ??= new Promise((ok, no) => {
  const s = document.createElement('script')
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  s.onload = () => ok()
  s.onerror = () => { coming = null; no(new Error('turnstile')) }
  document.head.append(s)
}))
export async function person(at: HTMLElement, sitekey: string, language: string): Promise<{ token: string; reset: () => void }> {
  await script()
  const p = { token: '', reset: () => api()!.reset(id) }
  const id = api()!.render(at, { sitekey, language: language.toLowerCase(), theme: 'light', callback: (t: string) => (p.token = t), 'expired-callback': () => (p.token = '') })
  return p
}
