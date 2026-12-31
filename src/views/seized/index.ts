// S27. Seized papers (/seized): nine documents the groups wrote about themselves. Each one is a real page of the
// SCP Wiki, credited and linked; what is on the table here is our summary, laid out by us in that group's manner.
import './seized.css'
import { gsap } from 'gsap'
import type { View } from '../../router'
import { room, tr } from '../../ui/room'
import { esc, newTab, type Text } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { icons } from '../../ui/icons'
import { hush, note, stampSound } from '../../audio/sound'

interface Doc { id: string; group: string; title: string; by: string; url: string; why: Text; html: (p: (en: string, pt: string) => string) => string }
const pill = `<svg viewBox="0 0 120 54" aria-hidden="true"><rect x="4" y="6" width="112" height="42" rx="21" fill="#e9dfc6"/><path d="M60 6H95A21 21 0 0 1 95 48H60Z" fill="#8f1322"/><path d="M24 16Q40 10 54 15" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`
const clown = `<svg viewBox="0 0 300 250" aria-hidden="true"><rect width="300" height="250" fill="#8fd0f0"/><circle cx="62" cy="96" r="34" fill="#f0502e"/><circle cx="238" cy="96" r="34" fill="#f0502e"/><circle cx="50" cy="126" r="25" fill="#f0502e"/><circle cx="250" cy="126" r="25" fill="#f0502e"/><path d="M80 250Q84 206 150 204T220 250Z" fill="#ffcf3a"/><circle cx="110" cy="226" r="9" fill="#2f7fd0"/><circle cx="190" cy="226" r="9" fill="#2f7fd0"/><circle cx="150" cy="122" r="84" fill="#fff"/><path d="M96 160Q150 222 204 160Q150 182 96 160Z" fill="#d8262c"/><path d="M112 88L120 62L128 88M172 88L180 62L188 88" fill="#2f7fd0"/><circle cx="120" cy="104" r="11" fill="#1c1c1c"/><circle cx="180" cy="104" r="11" fill="#1c1c1c"/><circle cx="116" cy="100" r="4" fill="#fff"/><circle cx="176" cy="100" r="4" fill="#fff"/><circle class="nose" cx="150" cy="134" r="20" fill="#d8262c"/><path d="M126 34L150 -8L176 34Z" fill="#7d3fb0"/><circle cx="150" cy="4" r="11" fill="#ffcf3a"/></svg>`
const head = `<svg viewBox="0 0 300 230" aria-hidden="true"><path d="M150 6L300 230H0Z" fill="#ffdf8c" opacity="0.4"/><path d="M96 176H204L216 230H84Z" fill="#3a1020"/><path d="M84 178Q150 156 216 178L212 196Q150 178 88 196Z" fill="#c9283a"/><path d="M92 170Q82 66 150 58T208 170Q190 178 188 130Q160 122 132 100Q112 112 110 132Q112 176 92 170Z" fill="#5b2a18"/><path d="M108 116Q110 84 150 82T192 116Q194 164 150 176Q106 164 108 116Z" fill="#f4cfa9"/><path d="M106 124Q116 98 140 92Q168 108 194 118Q188 76 150 74T106 124Z" fill="#5b2a18"/><path d="M124 126Q132 119 140 126M160 126Q168 119 176 126" stroke="#2a1008" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="132" cy="131" r="4" fill="#2a1008"/><circle cx="168" cy="131" r="4" fill="#2a1008"/><path d="M134 152Q150 164 166 152" stroke="#b01e2e" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`
const pinata = `<svg viewBox="0 0 320 190" aria-hidden="true">${['#ff4f8b', '#ffd23a', '#35c2a0', '#3f8fe8', '#ff7a35'].map((c, i) => `<path d="M58 ${62 + i * 15}H214V${78 + i * 15}l-6.5 7-6.5-7-6.5 7-6.5-7-6.5 7-6.5-7-6.5 7-6.5-7-6.5 7-6.5-7-6.5 7-6.5-7-6.5 7-6.5-7-6.5 7-6.5-7-6.5 7-6.5-7-6.5 7-6.5-7-6.5 7-6.5-7-6.5 7-6.5-7H58Z" fill="${c}"/>`).join('')}<path d="M66 136V182H84V136M100 136V182H118V136M156 136V182H174V136M190 136V182H208V136" fill="#ffd23a"/><path d="M196 66L228 20L278 34L286 62L238 72L216 92Z" fill="#ff4f8b"/><path d="M226 22L222 0L236 18M244 24L246 2L256 26" fill="#35c2a0"/><circle cx="250" cy="42" r="6" fill="#101820"/><path d="M58 70Q30 74 34 112" stroke="#3f8fe8" stroke-width="10" fill="none" stroke-linecap="round"/></svg>`
const falcon = `<svg viewBox="0 0 120 130" aria-hidden="true"><path d="M60 10Q94 12 92 56Q92 104 60 122Q28 104 28 56Q26 12 60 10Z" fill="#27a7d8"/><path d="M60 40Q80 42 78 78Q74 104 60 110Q46 104 42 78Q40 42 60 40Z" fill="#eafaff"/><circle cx="46" cy="38" r="11" fill="#fff"/><circle cx="74" cy="38" r="11" fill="#fff"/><circle cx="48" cy="39" r="5" fill="#0c2430"/><circle cx="72" cy="39" r="5" fill="#0c2430"/><path d="M52 48H68L60 64Z" fill="#ffb21f"/><path d="M28 60Q4 66 8 98Q26 94 32 78M92 60Q116 40 114 18Q96 24 88 44" fill="#1b80aa"/></svg>`

const DOCS: Doc[] = [
  { id: 'mcd', group: 'Marshall, Carter & Dark', title: 'A Second Chance At Today', by: 'Gabriel Jade', url: 'a-second-chance-at-today', why: tr('A catalogue for people who can buy anything. The stock book says more than the advert.', 'Um catálogo para quem pode comprar qualquer coisa. O livro de estoque conta mais que o anúncio.'),
    html: (p) => `<p class="m-c">IZ229 / AN78A / GI753</p>${pill}<h2>${p('A second chance at today', 'Uma segunda chance para hoje')}</h2><p>${p('Lost millions at cards? Take one before bed and wake up on the morning of the same day.', 'Perdeu milhões no jogo? Tome um antes de dormir e acorde na manhã do mesmo dia.')}</p><p class="m-p">US$ ${p('2,500,000', '2.500.000')} <small>${p('per pill', 'por comprimido')}</small></p><p class="m-s"><b data-stock>119</b> ${p('in stock', 'em estoque')}</p><ol class="m-l" aria-live="polite"></ol><button type="button" data-do="stock">${p('Next line of the stock book', 'Próxima linha do livro')}</button>` },
  { id: 'wil', group: 'Wilson’s Wildlife Solutions', title: 'Adoption Poster: Bonzo!', by: 'DrGooday', url: 'adoption-poster-bonzo', why: tr('A shelter that treats every anomaly as an animal that needs a home. Even this one.', 'Um abrigo que trata toda anomalia como bicho que precisa de casa. Até esta.'),
    html: (p) => `<h2>${p('Hi, I’m Bonzo!', 'Oi, eu sou o Bonzo!')}</h2><button type="button" class="w-c" data-do="honk" aria-label="${p('Press the nose', 'Apertar o nariz')}">${clown}</button><p><b>${p('Common white-faced clown.', 'Palhaço comum de cara branca.')}</b> ${p('I don’t talk, I honk. I’m good with children and with other clowns. One bath a month. Vacuum cleaners and dogs scare me.', 'Não falo, buzino. Me dou bem com crianças e com outros palhaços. Um banho por mês. Tenho medo de aspirador e de cachorro.')}</p><p>${p('I eat cake and corn dogs. Never chocolate!', 'Como bolo e salsicha no palito. Chocolate, nunca!')}</p><div class="w-t">${Array.from({ length: 6 }, (_, i) => `<button type="button" data-do="tear" aria-label="${p('Tear off a strip', 'Arrancar uma tirinha')} ${i + 1}"><span>Bonzo</span></button>`).join('')}</div>` },
  { id: 'uiu', group: 'Unusual Incidents Unit, FBI', title: 'UIU Location Dossier: “Site 19”', by: 'ubergoober', url: 'site-19-dossier', why: tr('What the FBI thinks the Foundation is: a small cleaning company. It believed everything.', 'O que o FBI acha que a Fundação é: uma empresinha de limpeza. Acreditou em tudo.'),
    html: (p) => `<p class="u-hd">FEDERAL BUREAU OF INVESTIGATION<br>UNUSUAL INCIDENTS UNIT</p><h2>“SITE 19”</h2><p>${p('Storage and cleaning company in Pierre, South Dakota. Thirteen employees. Six checked.', 'Empresa de depósito e limpeza em Pierre, Dakota do Sul. Treze funcionários. Seis verificados.')}</p><div class="u-p" aria-hidden="true">${Array.from({ length: 13 }, (_, i) => `<i class="${i < 6 ? 'ok' : ''}"></i>`).join('')}</div><p>${p('Holds four anomalies, perhaps five. They could not contain even half a cat.', 'Guarda quatro anomalias, talvez cinco. Não conseguiram conter nem meio gato.')}</p><p>${p('Plumbing: bad. Wiring: bad. The sculpture lives in a dirty container; a drain is recommended.', 'Encanamento: ruim. Fiação: ruim. A escultura mora num contêiner sujo; recomenda-se um ralo.')}</p><p class="u-r">${p('Rating: 4 out of 10. Cut the budget.', 'Nota: 4 de 10. Reduzir a verba.')}</p>` },
  { id: 'pro', group: 'Prometheus Labs', title: 'Grant request for a replacement keyboard because the caps lock on this one is broken', by: 'Weryllium', url: 'grant-request-for-a-replacement-keyboard-because-the-caps-lo', why: tr('The laboratory that wanted to sell miracles filled in the same forms as everybody.', 'O laboratório que queria vender milagres preenchia os mesmos formulários que todo mundo.'),
    html: (p) => `<p class="p-h">Prometheus Labs</p><h2>${p('Request for a new keyboard because the caps lock on this one broke', 'Pedido de teclado novo porque o caps lock deste quebrou')}</h2><p>${p('Until I can type with my brain, I depend on this keyboard. The key is stuck and so is my patience. Carlos’s and Laura’s have broken too. Doug from logistics accepts doughnuts.', 'Até eu poder digitar com o cérebro, dependo deste teclado. A tecla travou e a minha paciência também. O do Carlos e o da Laura também quebraram. O Doug da logística aceita rosquinhas.')}</p><p class="p-v">${p('Amount requested', 'Valor solicitado')}: US$ ${p('1,500,000', '1.500.000')}</p><button type="button" class="p-k" data-do="caps" aria-pressed="true"><i></i>caps lock</button>` },
  { id: 'cir', group: 'Herman Fuller’s Circus', title: 'The Living Head', by: 'Crayne', url: 'the-living-head', why: tr('Every poster of the circus comes with the page of a book where the artist tells the rest.', 'Todo cartaz do circo vem com a página de um livro em que o artista conta o resto.'),
    html: (p) => `<div class="c-a"><p>${p('Tonight only! 8 p.m.!', 'Só hoje! Às 20h!')}</p><h2>${p('The living head', 'A cabeça viva')}</h2>${head}<p>${p('Lady Elisa, from faraway Yugoslavia! She has no body, and she feels it!', 'Lady Elisa, da distante Iugoslávia! Não tem corpo, e sente!')}</p></div><div class="c-b" hidden><h2>${p('What she tells', 'O que ela conta')}</h2><p>${p('My name is Edith and I was born in Boston in 1878. They left me on the steps of an orphanage, all the pieces. The body works; it just does not hold together.', 'Meu nome é Edith e eu nasci em Boston em 1878. Me deixaram na escada de um orfanato, com todas as partes. O corpo funciona, só não fica junto.')}</p><p>${p('They tried to fire me from a cannon. The audience fainted. They tried croquet. In the end I got a pedestal with a cushion.', 'Tentaram me disparar de um canhão. O público desmaiou. Tentaram croqué com a minha cabeça. No fim ganhei um pedestal com almofada.')}</p></div><button type="button" data-do="flip" data-a="${p('Turn the poster over', 'Virar o cartaz')}" data-b="${p('See the poster', 'Ver o cartaz')}">${p('Turn the poster over', 'Virar o cartaz')}</button>` },
  { id: 'awc', group: 'Are We Cool Yet?', title: 'Project Proposal 1994-357: “A Still Life”', by: 'Toa_Vine', url: 'project-proposal-1994-357-a-still-life', why: tr('An art proposal that begins with tricks and ends up saying what it is about.', 'Uma proposta de arte que começa cheia de pose e acaba dizendo do que se trata.'),
    html: (p) => `<p>1994-357</p><h2>${p('A still life', 'Natureza-morta')}</h2><p>${p('Materials: a house, a person (I already have one), a collection of books, a way for nobody to age inside.', 'Materiais: uma casa, uma pessoa (já tenho), uma coleção de livros, um jeito de ninguém envelhecer lá dentro.')}</p><p>${p('Intention: I would rather not say.', 'Intenção: prefiro não dizer.')}</p><p class="a-n">${p('It has no heart. You did better in 1984. What is this really?', 'Falta coração. Você fez melhor em 1984. O que é isto de verdade?')}</p><p>${p('It is her. What use is art if it saves nobody?', 'É ela. Para que serve a arte se não salva ninguém?')}</p><p class="a-n">${p('Approved. I add one material: a weekly visit from the grandchild.', 'Aprovado. Acrescento um material: visita semanal de quem ela criou.')}</p>` },
  { id: 'amb', group: 'Ambrose Restaurants', title: 'Ambrose Vienna: An Out-of-Mind Experience', by: 'Croquembouche', url: 'ambrose-vienna', why: tr('A restaurant review by somebody who cannot swear that lunch happened.', 'Uma crítica de restaurante escrita por quem não pode jurar que o almoço aconteceu.'),
    html: (p) => `<p class="r-h">Ambrose Wien</p><h2>${p('A lunch outside my head', 'Um almoço fora da minha cabeça')}</h2><p>${p('Glass door, dark hall, a single host. Before the menu he offers me a dose of something and asks me to believe what he says.', 'Porta de vidro, salão escuro, um só anfitrião. Antes do cardápio, ele me oferece uma dose e pede que eu acredite no que disser.')}</p><p class="r-m">${p('Penne in tomato sauce. I am sitting at the bottom of the sea. I understand everything, everyone I ever met is here', 'Penne ao molho de tomate. Estou no fundo do mar. Entendo tudo, todo mundo que eu já conheci está aqui')}</p><p>${p('There were broken plates and nobody in the restaurant. I went out and had a sausage in the street. It took something from me and I would go back tomorrow.', 'Havia pratos quebrados e ninguém no restaurante. Saí e comi uma salsicha na rua. Aquilo tirou alguma coisa de mim, e eu voltaria amanhã.')}</p>` },
  { id: 'and', group: 'Anderson Robotics', title: 'Your New Alpha Series Anderson Ancestor!', by: 'realsquirrel', url: 'anderson-ancestor', why: tr('A cheerful manual for a robot that brings your dead back. At the end somebody forgot to delete the chat.', 'Um manual animado de um robô que traz de volta quem você perdeu. No fim, alguém esqueceu de apagar a conversa.'),
    html: (p) => `<div class="n-t">${falcon}<div><p>${p('Finn the Falcon explains', 'O falcão Finn explica')}</p><h2>${p('Your new Ancestor', 'Seu novo Antepassado')}</h2></div></div><ol><li>${p('Take the body out of the box and clean it.', 'Tire o corpo da caixa e limpe.')}</li><li>${p('Put on the face you ordered.', 'Vista o rosto que você encomendou.')}</li><li>${p('Leave photos and keepsakes beside it.', 'Deixe fotos e lembranças ao lado.')}</li><li>${p('Charge overnight. It will wake up a little confused.', 'Carregue a noite inteira. Vai acordar um pouco confuso.')}</li></ol><p><b>${p('Do not ask what it was like over there.', 'Não pergunte como era do outro lado.')}</b></p><button type="button" data-do="chat">${p('Open the last page', 'Abrir a última página')}</button><div class="n-c" hidden><p>${p('We both know it is a copy. Nobody comes back.', 'A gente sabe que é uma cópia. Ninguém volta.')}</p><p>${p('The customers do not. Leave it like that.', 'Os clientes não sabem. Deixa assim.')}</p></div>` },
  { id: 'goc', group: 'Global Occult Coalition', title: 'KTE-0154-Blackwood-Gorgon', by: 'SynthPanda_', url: 'kte-0154-blackwood-gorgon', why: tr('The Coalition does not contain, it destroys. The form is made for that.', 'A Coalizão não contém, destrói. O formulário é feito para isso.'),
    html: (p) => `<p class="g-h">KTE-0154 <span>${p('Response level', 'Nível de resposta')} 4</span></p>${pinata}<h2>${p('Vengeful piñata', 'Pinhata vingativa')}</h2><dl><div><dt>${p('Distance', 'Distância')}</dt><dd>${p('No children within 30 metres.', 'Nenhuma criança a menos de 30 metros.')}</dd></div><div><dt>${p('Use', 'Usar')}</dt><dd>${p('Flamethrower, on sight.', 'Lança-chamas, assim que avistar.')}</dd></div><div><dt>${p('Never', 'Nunca')}</dt><dd>${p('Explosives. The sweets survive.', 'Explosivos. Os doces sobrevivem.')}</dd></div></dl>` },
]
/** The stock book of the pills, summed up: dates and numbers from the original. */
const STOCK: [string, number, Text][] = [
  ['25/06/1996', 118, tr('One taken by a member of staff, to test. It works.', 'Uma pessoa da equipe tomou um para testar. Funciona.')],
  ['19/07/1996', 117, tr('Sold at auction.', 'Vendido em leilão.')],
  ['28/08/1998', 116, tr('Sold at auction.', 'Vendido em leilão.')],
  ['29/11/1999', 111, tr('Five sold.', 'Cinco vendidos.')],
  ['18/12/1999', 0, tr('The rest was stolen. The security desk has three reports from that same day about the same person. Each one ends with a pill swallowed and somebody asleep.', 'O resto foi roubado. A segurança tem três relatórios daquele mesmo dia sobre a mesma pessoa. Todos acabam com um comprimido engolido e alguém dormindo.')],
]
const T = {
  en: { h: 'Seized papers', lead: 'Nine papers taken from other groups. They see the same world as the Foundation, and want something else from it.', ours: 'Each one is our summary, laid out by us, of a real page of the SCP Wiki. The original is always better: it is linked below each paper.', by: 'by', read: 'Read the original', back: 'Back to the corridor' },
  'pt-BR': { h: 'Documentos apreendidos', lead: 'Nove papéis tirados de outros grupos. Eles veem o mesmo mundo que a Fundação e querem outra coisa dele.', ours: 'Cada um é um resumo nosso, montado por nós, de uma página real da SCP Wiki. O original é sempre melhor: o link está embaixo de cada papel.', by: 'de', read: 'Ler o original, em inglês', back: 'Voltar ao corredor' },
}

export function seizedView(): View {
  return room('sz', tr('Seized papers', 'Documentos apreendidos'), (main, L, end) => {
    const t = T[L]
    const calm = reducedMotion()
    const p = (en: string, pt: string) => esc(L === 'en' ? en : pt)
    main.innerHTML = `<header class="sz-h"><a class="sz-bk" href="/factions">${icons.arrow}${t.back}</a><h1>${t.h}</h1><div><p>${t.lead}</p><p>${t.ours}</p></div></header>
      <div class="sz-t">${DOCS.map((d, i) => `<figure class="ev"><div class="dc dc-${d.id}">${d.html(p)}</div><figcaption><i aria-hidden="true">${i + 1}</i><div><b>${esc(d.group)}</b><p>${esc(d.why[L])}</p><p class="cr"><a href="https://scp-wiki.wikidot.com/${d.url}" target="_blank" rel="noopener noreferrer">${t.read}${newTab()}</a><br><span lang="en">${esc(d.title)}</span>, ${t.by} ${esc(d.by)}. <span class="nw">CC BY-SA 3.0</span></p></div></figcaption></figure>`).join('')}</div>`
    let line = 0
    const ears = new AbortController()
    end(() => ears.abort()) // <main> outlives a change of language
    main.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-do]')
      if (!b) return
      const doc = b.closest('.dc')!
      const act = b.dataset.do
      if (act === 'stock') {
        const [day, left, text] = STOCK[line++]
        const n = doc.querySelector<HTMLElement>('[data-stock]')!
        const c = { v: Number(n.textContent) }
        if (calm) n.textContent = String(left)
        else gsap.to(c, { v: left, duration: left ? 0.3 : 1.2, ease: left ? 'none' : 'power2.in', onUpdate: () => { n.textContent = String(Math.round(c.v)) } })
        doc.querySelector('ol')!.insertAdjacentHTML('beforeend', `<li>${day ? `<b>${day}</b> ` : ''}${esc(text[L])}</li>`)
        note({ f: 880, dur: 0.12, vol: 0.06 })
        if (line >= STOCK.length) b.remove()
      } else if (act === 'honk') {
        note({ f: 330, to: 250, type: 'sawtooth', dur: 0.13, vol: 0.09 })
        note({ f: 420, to: 300, type: 'sawtooth', dur: 0.2, vol: 0.09, at: 0.16 })
        if (!calm) gsap.fromTo(b.querySelector('.nose'), { scale: 0.6, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.7, ease: 'elastic.out(1.4, 0.35)' })
      } else if (act === 'tear') {
        b.disabled = true
        hush({ f: 3200, to: 1200, dur: 0.22, vol: 0.12 })
        if (calm) b.classList.add('is-off')
        else gsap.to(b, { y: 130, rotation: 18, opacity: 0, duration: 0.8, ease: 'power2.in' })
      } else if (act === 'caps') {
        const on = b.getAttribute('aria-pressed') !== 'true'
        b.setAttribute('aria-pressed', String(on))
        doc.classList.toggle('is-low', !on)
        note({ f: on ? 700 : 420, type: 'square', dur: 0.03, vol: 0.06 })
      } else if (act === 'flip') {
        const a = doc.querySelector<HTMLElement>('.c-a')!
        const z = doc.querySelector<HTMLElement>('.c-b')!
        const turn = () => { a.hidden = !a.hidden; z.hidden = !z.hidden; doc.classList.toggle('is-back', a.hidden); b.textContent = (a.hidden ? b.dataset.b : b.dataset.a)! }
        hush({ f: 900, to: 1700, dur: 0.25, vol: 0.08 })
        if (calm) turn()
        else gsap.timeline().to(doc, { scaleX: 0, duration: 0.18, ease: 'power2.in' }).add(turn).to(doc, { scaleX: 1, duration: 0.3, ease: 'power2.out' })
      } else if (act === 'chat') {
        doc.querySelector<HTMLElement>('.n-c')!.hidden = false
        b.remove()
        stampSound()
      }
    }, { signal: ears.signal })
    end(() => gsap.killTweensOf('.dc'))
  })
}
