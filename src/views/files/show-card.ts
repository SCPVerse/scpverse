// I8: a picture of the badge to show to friends. It is made here, on the device; nothing is sent, and the secret code of the
// badge is not among what the picture is given.
import { getLang } from '../../i18n'
import { cardNow } from '../../data/person'
import { cardImage } from '../../ui/card'
import { earned } from '../../data/pieces-now'

const T = {
  en: { h: 'For your friends', p: 'The picture is made on this device. It shows the badge, the level and the site address, and nothing else about you.', save: 'Save the picture', share: 'Send', close: 'Close', wait: 'Drawing…', bad: 'This browser could not make the picture.', none: 'I have a badge at the Site', visit: 'I am visiting the Site', lv: 'Level' },
  'pt-BR': { h: 'Para os seus amigos', p: 'A imagem é feita neste aparelho. Ela mostra o crachá, o nível e o endereço do site, e mais nada sobre você.', save: 'Salvar a imagem', share: 'Mandar', close: 'Fechar', wait: 'Desenhando…', bad: 'Este navegador não conseguiu fazer a imagem.', none: 'Tenho um crachá no Sítio', visit: 'Estou visitando o Sítio', lv: 'Nível' },
}
export async function showFriends(): Promise<void> {
  const L = getLang()
  const t = T[L]
  const k = L === 'en' ? 'en' : 'pt'
  const c = cardNow(L)
  const from = document.activeElement as HTMLElement | null
  const box = document.createElement('dialog')
  box.className = 'bt-d sf'
  box.setAttribute('aria-labelledby', 'sf-h')
  box.innerHTML = `<form method="dialog"><h2 id="sf-h" tabindex="-1">${t.h}</h2><p>${t.p}</p><div class="sf-i"><p role="status">${t.wait}</p></div><div class="bt-a"><button type="button" class="bt-b" data-s hidden>${t.share}</button><a class="bt-b" data-d hidden>${t.save}</a><button class="bt-b is-l">${t.close}</button></div></form>`
  document.body.append(box)
  let url = ''
  box.addEventListener('close', () => { box.remove(); if (url) URL.revokeObjectURL(url); from?.focus({ preventScroll: true }) })
  box.addEventListener('click', (e) => { if (e.target === box) box.close() })
  box.showModal()
  box.querySelector<HTMLElement>('h2')!.focus()
  const piece = earned()[0]
  const lines = [piece ? piece.why[k].replace(/\.$/, '') : c.name ? t.none : t.visit, `${t.lv} ${c.level}, ${c.rank}`, c.sectorName ?? '', piece ? piece.name[k] : ''].filter(Boolean)
  const blob = await cardImage(c, L, lines)
  const slot = box.querySelector('.sf-i')!
  if (!blob) return void (slot.innerHTML = `<p role="status">${t.bad}</p>`)
  url = URL.createObjectURL(blob)
  slot.innerHTML = `<img src="${url}" alt="${lines.join('. ')}" width="1200" height="1200" />`
  const d = box.querySelector<HTMLAnchorElement>('[data-d]')!
  d.href = url
  d.download = `scpverse-${c.name?.toLowerCase() ?? 'visita'}.png`
  d.hidden = false
  const file = new File([blob], d.download, { type: 'image/png' })
  const s = box.querySelector<HTMLButtonElement>('[data-s]')!
  if (navigator.canShare?.({ files: [file] })) {
    s.hidden = false
    s.addEventListener('click', () => void navigator.share({ files: [file], text: 'scpverse.com' }).catch(() => {}))
  }
}
