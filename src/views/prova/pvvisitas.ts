// For testing the visitors, only while developing (/prova/visitas): choose somebody and a room, and they turn up there, without the
// limits of data/visits.ts. While it is on, in this tab only, nobody else comes. Frame in ui/visitor.ts, errands in views/visitors.ts.
import { goPage } from '../../address'
import './pvvisitas.css'
import type { View } from '../../router'
import { room, tr } from '../../ui/room'
import { isCalm } from '../../ui/calm'
import { setHere } from '../../ui/here'
import { tab } from '../../store'
import { rooms } from '../../data/rooms'

const FOLK: [string, ReturnType<typeof tr>, ReturnType<typeof tr>][] = [
  ['920', tr('Mr. Lost', 'Sr. Perdido'), tr('looking for the address you got wrong', 'procura o endereço que você digitou errado')],
  ['529', tr('Josie', 'Josie'), tr('half a cat, wants to be stroked', 'meia gata, quer carinho')],
  ['871', tr('The cake', 'O bolo'), tr('if it is left over, tomorrow there are two', 'se sobrar, amanhã são dois')],
  ['106', tr('The rust', 'A ferrugem'), tr('came with you from SCP-106', 'veio com você do SCP-106')],
]
const PLACES = ['/cameras', '/files', '/board', '/mtf', '/depot', '/compare', '/timeline', '/trails', '/factions', '/site/43', '/credits', '/support']
export const view = (): View => {
  setHere(tr('Choose who comes and a room. They turn up there a few seconds later.', 'Escolha quem vem e uma sala. Alguns segundos depois, a visita chega lá.'))
  return room('pv-visitas', tr('Who came to this page', 'Quem veio a esta página'), (main, L) => {
    const pt = L !== 'en'
    const draw = () => {
      const who = tab.get('visitas') || '920'
      tab.set('visitas', who)
      main.innerHTML = `<div class="vz"><h1>${pt ? 'Quem veio, e por quê' : 'Who came, and what for'}</h1><p>${pt ? 'Escolha a visita e depois uma sala. Ela chega em alguns segundos. Se a sala não tiver um canto livre, ela espera no fim da página, que é o que acontece quase sempre no celular.' : 'Choose the visitor, then a room. They arrive in a few seconds. If the room has no free corner they wait at the end of the page, which is what nearly always happens on a phone.'}</p>
        ${isCalm() ? `<p class="vz-c">${pt ? 'O modo calmo está ligado. Nele ninguém aparece: desligue para testar.' : 'Calm mode is on, and nobody turns up in it. Switch it off to try this.'}</p>` : ''}
        <div class="vz-f" role="group" aria-label="${pt ? 'Quem vem' : 'Who comes'}">${FOLK.map(([k, n, d]) => `<button type="button" data-w="${k}" aria-pressed="${k === who}"><b>${n[L]}</b> ${d[L]}</button>`).join('')}</div>
        <ul>${PLACES.map((h) => `<li><a href="${h}">${rooms.find((r) => r.href === h)?.name[L] ?? (h === '/credits' ? (pt ? 'Créditos' : 'Credits') : pt ? 'Apoiar' : 'Support')}</a></li>`).join('')}</ul>
        <p>${pt ? 'Neste teste a visita vem em todas as páginas, enquanto esta aba estiver aberta. Nas páginas de verdade são no máximo três por dia, com meia hora ou mais entre uma e outra.' : 'In this trial somebody comes on every page for as long as this tab is open. In the real pages it is three a day at most, at least half an hour apart.'}</p>
        <p><button type="button" class="vz-o">${pt ? 'Desligar o teste e voltar às visitas de verdade' : 'Switch the trial off and go back to the real visits'}</button></p></div>`
    }
    draw()
    main.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('button')
      if (b?.dataset.w) { tab.set('visitas', b.dataset.w); draw(); main.querySelector<HTMLElement>(`[data-w="${b.dataset.w}"]`)!.focus() }
      else if (b?.matches('.vz-o')) { tab.del('visitas'); goPage('/rooms') }
    })
  })
}
