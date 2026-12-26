// B1: the tag beside the name of the site, and the plate it opens. The words are the owner's.
import { getLang } from '../i18n'
import { foundingMedal } from '../data/founding'
import { session } from '../session'

const T = {
  en: { h: 'The Site is still under construction', a: 'SCPVerse is just getting started. Pages, games and interactions will change, and something may break. If it does, tell us.', b: 'Anyone who gets a badge now earns a medal that will not come back.', m: 'Cornerstone', go: 'Report a problem', badge: 'Get a badge', close: 'Close' },
  'pt-BR': { h: 'O Sítio ainda está em obras', a: 'O SCPVerse está no começo. Páginas, jogos e interações vão mudar, e alguma coisa pode falhar. Se algo quebrar, conte para nós.', b: 'Quem cria o crachá nesta fase ganha uma medalha que não volta depois.', m: 'Pedra Fundamental', go: 'Contar um problema', badge: 'Fazer o crachá', close: 'Fechar' },
}
let box: HTMLDialogElement | null = null
function open(from: HTMLElement): void {
  const t = T[getLang()]
  box?.remove()
  box = document.createElement('dialog')
  box.className = 'bt-d'
  box.setAttribute('aria-labelledby', 'bt-h')
  const has = !!session().account
  box.innerHTML = `<i class="bt-r" aria-hidden="true"></i><form method="dialog"><h2 id="bt-h" tabindex="-1">${t.h}</h2><p>${t.a}</p>
    <div class="bt-m">${foundingMedal()}<p><b>${t.m}</b>${t.b}</p></div>
    <div class="bt-a"><a class="bt-b" href="#/contact">${t.go}</a>${has ? '' : `<button type="button" class="bt-b is-l" data-get>${t.badge}</button>`}<button class="bt-b is-l">${t.close}</button></div></form><i class="bt-r" aria-hidden="true"></i>`
  document.body.append(box)
  box.addEventListener('close', () => { box?.remove(); box = null; if (from.isConnected) from.focus({ preventScroll: true }) })
  box.addEventListener('click', (e) => {
    const at = e.target as HTMLElement
    if (at === box || at.closest('a, [data-get]')) box?.close()
    if (at.closest('[data-get]')) void import('./sign').then((m) => m.openSign())
  })
  box.showModal()
  box.querySelector<HTMLElement>('h2')!.focus()
}
export function bindBeta(): void {
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-beta]')
    if (b) open(b)
  })
}
