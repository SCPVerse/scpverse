// The page that shows when another page does not load: without internet, most of the time. It ships with the first
// file, because it is needed exactly when nothing else can be fetched.
import '../styles/broken.css'
import { getLang } from '../i18n'
import type { View } from '../router'

const T = {
  en: ['This page did not arrive', 'It is not on this device, and the internet did not bring it. The pages you have already opened still work.', 'Try again', 'Back to the monitor'],
  'pt-BR': ['Esta página não chegou', 'Ela não está guardada neste aparelho, e a internet não trouxe. As páginas que você já abriu continuam funcionando.', 'Tentar de novo', 'Voltar ao monitor'],
}
export function brokenView(): View {
  const [h, p, again, home] = T[getLang() === 'en' ? 'en' : 'pt-BR']
  const el = document.createElement('main')
  el.id = 'main'
  el.tabIndex = -1
  el.className = 'brk'
  el.innerHTML = `<div><h1>${h}</h1><p>${p}</p><button type="button" class="brk-b">${again}</button><a href="#/">${home}</a></div>`
  const go = () => location.reload()
  return {
    el,
    title: () => `${h} · SCPVerse`,
    mount() {
      el.querySelector('button')!.addEventListener('click', go)
      window.addEventListener('online', go)
    },
    unmount() { window.removeEventListener('online', go) },
  }
}
