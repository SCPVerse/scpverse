// The frame every plain room shares: top bar, main, redraw when the language changes.
import { applyI18n, getLang, onLang, type Lang } from '../i18n'
import type { View } from '../router'
import type { Text } from './scp-page'
import { bindTopbar, foot, topbar } from './topbar'

export const tr = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export const put = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(o[k]))

export function room(cls: string, title: Text, mount: (main: HTMLElement, L: Lang, end: (f: () => void) => void) => void): View {
  const root = document.createElement('div')
  root.className = cls
  root.innerHTML = `${topbar('none')}<main id="main" tabindex="-1"></main>${foot()}`
  const main = root.querySelector('main')!
  let ends: (() => void)[] = []
  let off: (() => void)[] = []
  const go = () => {
    ends.forEach((f) => f())
    ends = []
    main.innerHTML = ''
    mount(main, getLang(), (f) => ends.push(f))
  }
  return {
    el: root,
    title: () => `${title[getLang()]} · SCPVerse`,
    mount() {
      applyI18n(root)
      go()
      off = [bindTopbar(root), onLang(() => { applyI18n(root); go() })]
    },
    unmount() {
      ends.forEach((f) => f())
      off.forEach((f) => f())
    },
  }
}
