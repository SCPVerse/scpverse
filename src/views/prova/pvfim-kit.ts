// What the three ends share (#/scp/2295, #/scp/173 and #/scp/087): the page is mounted as it is, and only then
// its last block gives way to one that belongs to that file. Nothing in src/ui/scp-page.ts changes.
// ?fim=1 opens already scrolled to the end, for whoever is reviewing.
import type { View } from '../../router'
import { getLang, onLang, type Lang } from '../../i18n'

export type Two = [en: string, pt: string]
export const say = (t: Two, L: Lang) => (L === 'en' ? t[0] : t[1])

/** `dress` puts the new block in place and gives it back, with what has to be undone. It runs again on each language. */
export function trial(v: View, name: string, dress: (root: HTMLElement, L: Lang) => { el: HTMLElement; off?: () => void }): View {
  const root = v.el
  root.classList.add(`pv-${name}`)
  let off: () => void = () => {}
  let offLang = () => {}
  let alive = true
  let y = 0
  const seen = () => void (y = scrollY)
  const put = () => {
    off()
    const d = dress(root, getLang())
    off = d.off ?? (() => {})
    return d.el
  }
  return {
    ...v,
    el: root,
    mount() {
      v.mount()
      let el = put()
      addEventListener('scroll', seen, { passive: true })
      // registered after the page's own, so the page has already been written again when this runs
      offLang = onLang(() => {
        const at = y
        el = put()
        scrollTo({ top: at, behavior: 'instant' })
      })
      if (!new URLSearchParams(location.search).has('fim')) return
      // the page above goes on growing while fonts and drawings arrive: hold the place until the visitor moves
      let held = true
      const free = () => void (held = false)
      ;['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((e) => addEventListener(e, free, { once: true, passive: true }))
      const go = () => alive && held && el.isConnected && scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'instant' })
      ;[60, 300, 800, 1500].forEach((ms) => setTimeout(go, ms))
      void document.fonts?.ready.then(go)
    },
    unmount() {
      alive = false
      offLang()
      off()
      removeEventListener('scroll', seen)
      v.unmount?.()
    },
  }
}

/** The pieces of today's block that stay the same everywhere: moved, never written again. */
export function pieces(root: HTMLElement) {
  const old = root.querySelector<HTMLElement>('.sp-file')!
  const [credit, ours] = old.querySelectorAll<HTMLElement>('footer p')
  const links = [...old.querySelectorAll<HTMLElement>('.spf-a')]
  return { old, bar: old.querySelector<HTMLElement>('.acx')!, credit, ours, links }
}
