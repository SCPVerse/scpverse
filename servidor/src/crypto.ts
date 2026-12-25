const enc = new TextEncoder()
const hex = (b: ArrayBuffer | Uint8Array): string => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')
export const b64url = (b: Uint8Array): string => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
export const fromB64url = (s: string): Uint8Array => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

export const random = (bytes = 32): string => b64url(crypto.getRandomValues(new Uint8Array(bytes)))
/** A fair draw from 0 to n-1 (n up to 65536). */
export function draw(n: number): number {
  const top = Math.floor(65536 / n) * n
  for (;;) {
    const v = crypto.getRandomValues(new Uint16Array(1))[0]
    if (v < top) return v % n
  }
}
export const sha256 = async (s: string): Promise<Uint8Array> => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)))
export const sha256hex = async (s: string): Promise<string> => hex(await sha256(s))
export async function hmac(key: string, s: string): Promise<string> {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(s)))
}
/** Compares without telling, by the time it takes, how much was right. */
export async function same(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([sha256(a), sha256(b)])
  let d = 0
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i]
  return d === 0
}
