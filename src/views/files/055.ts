// A search that finds nothing. Under the message and the ways out there is one card with no number: SCP-055, the file that
// people keep finding and keep forgetting. Opening it leaves nothing in the head, only two more lines on its loan slip.
// From the file: whoever sees it forgets it soon after, all of it is found again now and then by chance readers, and only
// what it is NOT can be remembered. The slip and the gesture are ours. Nothing on the page waits for it.
import type { Lang } from '../../i18n'
import { getNote, setNote } from '../../store'
import { reducedMotion } from '../../ui/calm'
import { hush } from '../../audio/sound'
import { sfx } from '../../audio/samples'

const T = {
  en: { head: 'You have found this file before. You just don’t remember.', open: 'Open the file with no number', slip: 'Loan slip', out: 'taken out', back: 'returned', you: 'you', lost: 'date faded', not: 'Not round.',
    after: ['What were you looking for?', 'Have you opened it yet?', 'That looks like your handwriting on the slip.', 'Nothing here. Try another word up there.'],
    by: 'The card is SCP-055, by qntm and CptBellman, SCP Wiki, CC BY-SA 3.0. The loan slip is an SCPVerse creation.', page: 'Its page' },
  'pt-BR': { head: 'Você já achou esta ficha. Só não lembra.', open: 'Abrir a ficha sem número', slip: 'Lista de empréstimo', out: 'retirada', back: 'devolvida', you: 'você', lost: 'data apagada', not: 'Não é redondo.',
    after: ['O que você estava procurando?', 'Você já abriu?', 'Essa letra na lista parece a sua.', 'Aqui não tem nada. Tente outra palavra lá em cima.'],
    by: 'A ficha é o SCP-055, de qntm e CptBellman, SCP Wiki, CC BY-SA 3.0. A lista de empréstimo é criação do SCPVerse.', page: 'A página dela' },
}
const clock = (L: Lang, at: number) => new Intl.DateTimeFormat(L, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(at)

/** Draws the card in `host`, or takes it away. Safe to call at every key: while the search stays empty the same card stays. */
export function blankCard(host: HTMLElement, L: Lang, on: boolean): void {
  if (!on) return void host.replaceChildren()
  if (host.firstChild) return
  const t = T[L]
  // the times somebody opened it by hand, and before them the visits to its own page, whose dates nobody wrote down (never less than one: that is the joke)
  const log = () => getNote<number[]>('055.slip', []).filter((n) => typeof n === 'number')
  const old = Math.max(1, Math.min(2, Math.floor(getNote<Record<string, number>>('been', {})['/scp/055'] ?? 0)))
  const rows = () => {
    const l = log()
    const line = (d: string, w: string) => `<li><span>${d}</span><span>${w}</span><i>${t.you}</i></li>`
    return [...Array.from({ length: old }, () => line(t.lost, t.out)), ...l.slice(-2).flatMap((n) => [line(clock(L, n), t.out), line(clock(L, n), t.back)])].slice(-4).join('')
  }
  host.innerHTML = `<section class="b55"><button type="button" class="b55-c" aria-label="${t.open}"><span class="b55-f" aria-hidden="true"></span><span class="b55-k" aria-hidden="true">${'<i></i>'.repeat(9)}</span></button>
    <div class="b55-s"><p class="b55-h" role="status">${t.head}</p><h3>${t.slip}</h3><ol>${rows()}</ol><p class="b55-n"${log().length > 2 ? '' : ' hidden'}>${t.not}</p></div>
    <p class="b55-by">${t.by} <a href="/scp/055">${t.page}</a></p></section>`
  const q = <E extends HTMLElement>(s: string) => host.querySelector<E>(s)!
  const card = q<HTMLButtonElement>('.b55-c')
  let busy = false
  card.addEventListener('click', () => {
    if (busy) return
    busy = true
    card.classList.add('is-open')
    sfx('papel', { vol: 0.5 })
    window.setTimeout(() => {
      if (!card.isConnected) return
      card.classList.remove('is-open')
      hush({ f: 900, to: 260, q: 0.6, dur: 0.5, vol: 0.05 })
      const l = [...log(), Date.now()].slice(-9)
      setNote('055.slip', l)
      q('ol').innerHTML = rows()
      q('.b55-n').hidden = l.length < 3
      q('.b55-h').textContent = t.after[(l.length - 1) % t.after.length]
      busy = false
    }, reducedMotion() ? 700 : 1500)
  })
}
