// SCP-3003 to read: strips of a crowd in profile cross the page from edge to edge, everybody the same way, and the signed notes of the file
// stand between them (crowd.ts draws, text.ts speaks). Whoever writes walks against it, in the only red of the page. One single
// time somebody stops, turns round and talks. Not before the elevator: that the microbe thinks.
import './style.css'
import type { Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { crowd } from './crowd'
import * as T from './text'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** The beetle, about its real size, seen from above and heading for the edge of the page. */
const beetle = `<svg class="h-beetle" viewBox="0 0 110 74" aria-hidden="true"><g fill="none" stroke="#1b1712" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M40 22 32 9 22 6M58 18 60 5 70 2M76 21 88 10 99 11M40 52 32 65 22 68M58 56 60 69 70 72M76 53 88 64 99 63M16 31 5 22M16 43 5 52"/></g><ellipse cx="22" cy="37" rx="11" ry="10" fill="#1b1712"/><path d="M30 22Q46 16 48 37Q46 58 30 52Q24 37 30 22z" fill="#23402f"/><path d="M46 37Q46 14 72 15Q100 18 104 36.4H46z" fill="#3a7355"/><path d="M46 37.6H104Q100 56 72 59Q46 60 46 37.6z" fill="#2b5a42"/><path d="M52 29Q74 22 96 30M52 45Q74 52 96 44" fill="none" stroke="#173426" stroke-width="1.6"/><path d="M56 21Q70 17 84 22" fill="none" stroke="#a9d3ba" stroke-width="2.4" stroke-linecap="round"/></svg>`
/** The panel off the wall of the elevator, with its wires out. */
const panel = '<svg class="h-panel" viewBox="0 0 120 150" aria-hidden="true"><rect x="22" y="6" width="76" height="92" rx="4" fill="#17130f"/><g fill="none" stroke-width="5" stroke-linecap="round"><path d="M42 20Q34 70 50 104T38 142" stroke="#c9a24a"/><path d="M58 18Q70 60 58 92T70 128" stroke="#7fa08c"/><path d="M78 22Q66 58 84 88T80 118" stroke="#d9cdb4"/></g><g fill="#6e6354"><circle cx="28" cy="12" r="2.4"/><circle cx="92" cy="12" r="2.4"/><circle cx="28" cy="92" r="2.4"/><circle cx="92" cy="92" r="2.4"/></g></svg>'

export const view = () => readPage({
  id: '3003',
  name: x('The End of History', 'O Fim da História'),
  hook: x('On a planet 208 light years away, thirty billion people live to look after a beetle.', 'Num planeta a 208 anos-luz, trinta bilhões de pessoas vivem para cuidar de um besouro.'),
  author: 'Akumeoy',
  acs: {
    contain: 'keter', origin: 'ours',
    why: {
      disrupt: x('A whole planet already belongs to it, and the next one could be Earth.', 'Um planeta inteiro já é dele, e o próximo pode ser a Terra.'),
      risk: x('Whoever gets the microbe starts to live for the beetle. Once the microbe has died out, full recovery takes up to two years.', 'Quem recebe o micróbio passa a viver para o besouro. Depois que o micróbio morre, a recuperação completa leva até dois anos.'),
    },
  },
  ours: x('The crowd, the walk against it, the other drawings and the order of the notes are SCPVerse creations. In the file only Marino mentions a red bandana: here all four wear one. In the elevator, we changed one of the three reasons that Shah gives for saying no.', 'A multidão, a contramão, os outros desenhos e a ordem das notas são criação do SCPVerse. Na ficha, só Marino fala de uma bandana vermelha: aqui, os quatro usam. No elevador, trocamos uma das três razões que Shah dá para dizer não.'),
  left: [
    x('The planet itself: days of thirty hours, life that seems to have come about there by itself, people included, and land of which about 30% is for the beetle.', 'O planeta em si: dias de trinta horas, uma vida que parece ter surgido lá mesmo, gente incluída, e terra firme em que uns 30% são do besouro.'),
    x('A subject that makes them hostile. They say they have made real artificial intelligence, let nobody use it and will not say why.', 'Um assunto que os deixa hostis. Dizem que já fizeram inteligência artificial de verdade, não deixam ninguém usar e não contam o motivo.'),
    x('The machine that opens the portals, close to one of the poles. Each use takes twice the energy that Earth spends in a year.', 'A máquina que abre os portais, perto de um dos polos. Cada uso gasta o dobro da energia que a Terra gasta em um ano.'),
    x('The Foundation staff planted in their research to slow it down, and what is said to astronomers on Earth: that this star has no planets.', 'Os infiltrados da Fundação nas pesquisas deles, para atrasar tudo, e o que se diz aos astrônomos da Terra: que aquela estrela não tem planetas.'),
  ],
  kin: [
    { id: '610', name: x('The Flesh that Hates', 'A Carne que Odeia'), why: x('Another infection that took a whole region for itself.', 'Outra infecção que tomou uma região inteira para si.') },
  ],
  next: { id: '1000', name: x('Bigfoot', 'Pé-grande'), why: x('Another people a lot like us, and one more truth that is kept hidden.', 'Outro povo bem parecido com o nosso, e mais uma verdade que se esconde.') },
  body: (L, p) => {
    const t = (k: Text) => k[L]
    const line = ([f, k]: T.Line, cls = '') => `<p${cls ? ` class="${cls}"` : ''} data-f="${f}">${t(k)}</p>`
    const all = (a: readonly T.Line[], cls = '') => a.map((l) => line(l, cls)).join('')
    const sign = (k: Text) => `<p class="h-sign">${t(k)}</p>`
    const strip = (k: string) => `<canvas class="h-strip is-${k}" data-crowd="${k}" aria-hidden="true"></canvas>`
    const part = (c: string, inner: string) => `<section class="h-part is-${c}">${inner}</section>`
    const talk = (a: readonly T.Say[]) => a.map(([who, f, k]) => `<div class="h-say is-${who === 'i' ? 'it' : 'shah'}${who === 'S' ? ' is-late' : ''}"><b>${who === 'i' ? t(x('It', 'Ele')) : 'Shah'}</b><p${f ? ` data-f="${f}"` : ''}>${t(k)}</p></div>`).join('')
    return `
    ${part('open', `<h1>SCP-3003 <span>${t(x('The End of History', 'O Fim da História'))}</span></h1><div class="h-first">${line(T.LEAD, 'h-lead')}${line(T.WHAT, 'h-what')}</div>`)}
    ${strip('open')}
    ${part('cable', `<div class="h-three">${all(T.CABLE)}</div>${sign(T.SIGN.cable)}<p class="h-who">${t(T.WHO)}</p>`)}
    ${part('beetle', `${beetle}<div>${all(T.BEETLE)}</div>`)}
    ${strip('decks')}
    ${part('city', all(T.CITY))}
    ${strip('tight')}
    ${part('streets', `${all(T.STREETS)}${sign(T.SIGN.streets)}`)}
    ${part('lumps', `${all(T.LUMPS)}${sign(T.SIGN.lumps)}`)}
    ${strip('feet')}
    ${part('life', all(T.LIFE))}
    ${part('rant', `<div>${all(T.RANT)}</div><div class="h-loves">${all(T.LOVES)}</div><div class="h-next">${line(T.MORNING)}${sign(T.SIGN.rant)}</div>`)}
    ${strip('far')}
    ${part('price', `<div>${all(T.PEACE)}</div><div class="h-boone">${all(T.PRICE)}${sign(T.SIGN.price)}</div>`)}
    ${part('past', all(T.PAST))}
    ${strip('many')}
    ${part('joined', all(T.JOINED))}
    ${strip('join')}
    ${part('secret', `<h2 data-f="${T.RULE[0]}">${t(T.RULE[1])}</h2><div class="h-two">${all(T.SECRET)}</div>`)}
    ${strip('still')}
    ${part('ahead', all(T.AHEAD))}
    <section class="h-lift">
      <div class="h-in"><p class="h-half">${t(T.HALF)}</p>${all(T.STOP)}</div>
      <div class="h-shaft">
        <div class="h-both" aria-hidden="true"><canvas data-pair="both"></canvas>${panel}</div>
        <div class="h-side" aria-hidden="true"><canvas data-pair="s"></canvas></div>
        <div class="h-talk">${talk(T.SAY)}${line(T.HUSH, 'h-hush')}${talk(T.SAY2)}${line(T.END, 'h-end')}</div>
        <div class="h-side" aria-hidden="true">${panel}<canvas data-pair="i"></canvas></div>
      </div>
      <div class="h-in is-out">${line(T.DOORS)}</div>
    </section>
    ${strip('last')}
    ${part('gone', `${line(T.GONE, 'h-gone')}${sign(T.SIGN.end)}`)}
    <footer class="h-foot"><div class="h-cols"><div>${p.bar}</div><div><p class="h-nextname">${t(x('Next file', 'Próxima ficha'))}</p>${p.next}${p.left}</div></div>
      <div class="h-small"><p>${p.credit}</p><p>${p.ours}</p><p class="h-links">${p.licence}${p.source}</p></div></footer>`
  },
  mount: crowd,
})
