// What goes into SCP-914 and what comes out. Six pieces of this very site, five settings each, and four things more
// in scp914-more.ts, some of them out of the experiment log. These six and their outputs are SCPVerse's own.
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
import { svgOf } from '../../data/insignias'
import { icons } from '../../ui/icons'
import { MORE } from './scp914-more'

export type Fx = 'none' | 'lights' | 'stamp' | 'gauge' | 'ghost' | 'title' | 'flee' | 'auto' | 'musicbox' | 'waves' | 'hush' | 'cycle' | 'click'
export interface Out {
  name: Text
  say: Text
  html: (L: Lang) => string
  fx?: Fx
}
export interface Item {
  id: string
  name: Text
  html: (L: Lang) => string
  out: Out[]
}
const tr = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const seal = (c: 'safe' | 'euclid' | 'keter') => `<span class="o-seal is-${c}">${svgOf(c)}</span>`
const card = (n: string, bars = true, extra = '') => `<span class="o-card">SCP-${n}${bars ? '<i class="k"></i>' : '<i></i>'}<i></i>${bars ? '<i class="k"></i>' : '<i></i>'}<i></i><i style="width:60%"></i>${extra}</span>`
const btn = (l: string) => `<span class="o-btn">${l}</span>`
const arrowPath = 'M3 2v17l4.4-4.2 2.8 6.3 3-1.3-2.8-6.2H17z'
export const arrowSvg = `<svg viewBox="0 0 20 24" width="48" height="58" aria-hidden="true"><path d="${arrowPath}" fill="#f4efe3" stroke="#22110a" stroke-width="1.4"/></svg>`
const bits = (list: [number, number, number, string][]) => `<span class="o-bits">${list.map(([x, y, r, h]) => `<span style="left:${x}%;top:${y}%;transform:rotate(${r}deg)">${h}</span>`).join('')}</span>`
const open = (L: Lang) => (L === 'en' ? 'Open file' : 'Abrir ficha')

export const SETTINGS = ['Rough', 'Coarse', '1:1', 'Fine', 'Very Fine']

const OURS: Item[] = [
  {
    id: 'file',
    name: tr('The SCP-173 file', 'A ficha do SCP-173'),
    html: () => card('173'),
    out: [
      { name: tr('Paper strips', 'Tiras de papel'), say: tr('Seven strips of paper and a bent paper clip.', 'Sete tiras de papel e um clipe torto.'), html: () => bits([0, 1, 2, 3, 4, 5, 6].map((i) => [8 + i * 12, 10 + ((i * 37) % 40), -40 + i * 15, '<i style="display:block;width:9px;height:62px;background:#f3f1ea;border-left:2px solid #1d1b18"></i>'])) },
      { name: tr('Paper and ink, apart', 'Papel e tinta, separados'), say: tr('A blank sheet, and beside it all the ink that was on it.', 'Uma folha em branco e, ao lado, toda a tinta que estava nela.'), html: () => bits([[4, 0, -4, '<span class="o-card" style="height:92px"></span>'], [66, 44, 0, '<svg width="42" height="50" viewBox="0 0 42 50" aria-hidden="true"><path d="M14 2h14v10l10 8v28H4V20l10-8z" fill="#d7e4df"/><path d="M4 26h34v22H4z" fill="#141210"/></svg>']]) },
      { name: tr('Another file, same size', 'Outra ficha do mesmo tamanho'), say: tr('It went in as SCP-173 and came out as SCP-999. Same paper, same weight, much better mood.', 'Entrou SCP-173 e saiu SCP-999. Mesmo papel, mesmo peso, humor bem melhor.'), html: () => card('999', false) },
      { name: tr('The file with nothing hidden', 'A ficha sem tarjas'), say: tr('The same file without one black bar. The hidden words were “the”, “of” and a lunch order.', 'A mesma ficha, sem nenhuma tarja. As palavras escondidas eram “de”, “que” e um pedido de almoço.'), html: () => card('173', false) },
      { name: tr('The file you will read next', 'A ficha que você vai ler depois'), say: tr('It already knows what you are going to open. You can prove it wrong.', 'Ela já sabe o que você vai abrir. Você pode provar que ela errou.'), html: (L) => `<a class="o-link" data-next href="#/">${open(L)}</a>` },
    ],
  },
  {
    id: 'button',
    name: tr('An “Open file” button', 'Um botão “Abrir ficha”'),
    html: (L) => btn(open(L)),
    out: [
      { name: tr('Loose letters', 'Letras soltas'), say: tr('Loose letters and red dust. One letter is missing.', 'Letras soltas e pó vermelho. Falta uma letra.'), html: (L) => bits([...open(L)].filter((c) => c !== ' ').slice(1).map((c, i) => [4 + i * 9, 20 + ((i * 53) % 50), (i * 47) % 90 - 45, `<b style="color:#ff8f7d;font-size:24px">${c}</b>`])) },
      { name: tr('Border, label and click', 'Borda, rótulo e clique'), say: tr('Taken apart: a border, a label and the click itself. The click still works.', 'Desmontado: a borda, o rótulo e o clique. O clique ainda funciona.'), fx: 'click', html: (L) => bits([[0, 0, -3, '<i style="display:block;width:92px;height:36px;border:3px solid #ff4a33"></i>'], [36, 40, 4, `<b>${open(L)}</b>`], [30, 64, 0, `<button type="button" class="o-link" data-click>${L === 'en' ? 'click' : 'clique'}</button>`]]) },
      { name: tr('A light switch', 'Um interruptor'), say: tr('One thing you press became another thing you press. It is wired to this room.', 'Uma coisa de apertar virou outra coisa de apertar. Está ligada a esta sala.'), fx: 'lights', html: (L) => `<button type="button" class="o-switch" data-lights aria-pressed="false" aria-label="${L === 'en' ? 'Lights in this room' : 'Luz desta sala'}"><i></i></button>` },
      { name: tr('A button that presses itself', 'Um botão que se aperta sozinho'), say: tr('It presses itself every two seconds, so you do not have to.', 'Ele se aperta sozinho a cada dois segundos, para você não precisar.'), fx: 'auto', html: (L) => `<span class="o-auto">${btn(open(L))}</span>` },
      { name: tr('A button nobody pressed', 'Um botão que ninguém apertou'), say: tr('Nobody has managed to press it with a mouse.', 'Ninguém conseguiu apertar com o mouse.'), fx: 'flee', html: (L) => `<button type="button" class="o-btn" data-flee>${open(L)}</button>` },
    ],
  },
  {
    id: 'seal',
    name: tr('The Keter seal', 'O selo Keter'),
    html: () => seal('keter'),
    out: [
      { name: tr('Lines and filings', 'Riscos e limalha'), say: tr('Nine short lines and red filings. They no longer mean anything.', 'Nove riscos curtos e limalha vermelha. Já não querem dizer nada.'), html: () => bits(Array.from({ length: 9 }, (_, i) => [8 + ((i * 29) % 80), 8 + ((i * 41) % 76), i * 40, '<i style="display:block;width:26px;height:4px;background:#ff7a63"></i>'])) },
      { name: tr('Fill and outline', 'Miolo e contorno'), say: tr('The red and the black, sorted into two piles.', 'O vermelho e o preto, separados em dois montes.'), html: () => `<span class="o-note"><span class="o-seal" style="--ins-d:transparent;--ins-l:#ff7a63">${svgOf('keter')}</span><span class="o-seal" style="--ins-d:#f4efe3;--ins-l:transparent">${svgOf('keter')}</span></span>` },
      { name: tr('The Euclid seal', 'O selo Euclid'), say: tr('A different class, exactly as heavy.', 'Outra classe, exatamente com o mesmo peso.'), html: () => seal('euclid') },
      { name: tr('A working stamp', 'Um carimbo que funciona'), say: tr('It stamps. Click anywhere on the machine to classify it.', 'Ele carimba. Clique em qualquer parte da máquina para classificá-la.'), fx: 'stamp', html: (L) => `<button type="button" data-stamp aria-label="${L === 'en' ? 'Stamp the machine' : 'Carimbar a máquina'}">${seal('keter')}</button>` },
      { name: tr('A seal that cannot decide', 'Um selo indeciso'), say: tr('Safe when you look, Keter when you look again.', 'Safe quando você olha, Keter quando olha de novo.'), fx: 'cycle', html: () => `<span data-cycle>${seal('safe')}</span>` },
    ],
  },
  {
    id: 'cursor',
    name: tr('Your pointer', 'O seu ponteiro'),
    html: () => arrowSvg,
    out: [
      { name: tr('White pixels', 'Pixels brancos'), say: tr('About three hundred white pixels. Your own pointer was a copy, so you still have it.', 'Uns trezentos pixels brancos. O seu ponteiro era uma cópia, então você ainda tem o original.'), html: () => bits(Array.from({ length: 34 }, (_, i) => [(i * 37) % 96, (i * 61) % 92, 0, '<i style="display:block;width:6px;height:6px;background:#f4efe3"></i>'])) },
      { name: tr('Tip and tail', 'Ponta e cabo'), say: tr('The tip here, the tail there.', 'A ponta de um lado, o cabo do outro.'), html: () => bits([[14, 10, 0, '<svg width="50" height="50" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 1v17L16 13z" fill="#f4efe3"/></svg>'], [66, 34, -20, '<i style="display:block;width:12px;height:36px;background:#f4efe3"></i>']]) },
      { name: tr('A pointing hand', 'Uma mãozinha'), say: tr('Another pointer. This one looks for links.', 'Outro ponteiro. Este procura links.'), html: () => '<svg width="58" height="66" viewBox="0 0 22 25" aria-hidden="true"><path d="M8 1.5c1.2 0 2 .8 2 2V10l7 1.6c1.5.4 2.4 1.5 2.2 3.1L18 21.5V24H8.5v-2.2L3 15.6c-1.4-1.8.6-3.6 2.2-2.2L6 14V3.5c0-1.2.8-2 2-2z" fill="#f4efe3" stroke="#22110a"/></svg>' },
      { name: tr('A precision sight', 'Uma mira de precisão'), say: tr('Your pointer on this page now measures where it is.', 'Agora o seu ponteiro, nesta página, mede onde está.'), fx: 'gauge', html: () => '<svg width="70" height="70" viewBox="0 0 32 32" fill="none" stroke="#f0a56a" stroke-width="2" aria-hidden="true"><path d="M16 1v11M16 20v11M1 16h11M20 16h11"/><circle cx="16" cy="16" r="7"/></svg>' },
      { name: tr('A second pointer', 'Um segundo ponteiro'), say: tr('There are two pointers on this page now. One of them is not yours.', 'Agora há dois ponteiros nesta página. Um deles não é seu.'), fx: 'ghost', html: () => arrowSvg },
    ],
  },
  {
    id: 'sound',
    name: tr('The sound icon', 'O ícone de som'),
    html: () => `<span class="o-ico">${icons.soundOn}</span>`,
    out: [
      { name: tr('Hiss', 'Chiado'), say: tr('Hiss. It is all still in there, in no order.', 'Chiado. Continua tudo ali dentro, fora de ordem.'), fx: 'hush', html: () => bits(Array.from({ length: 12 }, (_, i) => [i * 8, 50 - ((i * 53) % 40), 0, `<i style="display:block;width:4px;height:${14 + ((i * 53) % 60)}px;background:#b4cbc2"></i>`])) },
      { name: tr('Three notes', 'Três notas'), say: tr('The three waves came off. Each is one note.', 'As três ondas se soltaram. Cada uma é uma nota.'), fx: 'waves', html: (L) => `<span class="o-note">${(L === 'en' ? ['D', 'F', 'A'] : ['Ré', 'Fá', 'Lá']).map((n, i) => `<button type="button" data-wave="${i}">${n}</button>`).join('')}</span>` },
      { name: tr('A caption', 'Uma legenda'), say: tr('The same sound, for reading.', 'O mesmo som, para ler.'), html: (L) => `<b style="font-size:19px">[${L === 'en' ? 'gears turning' : 'engrenagens girando'}]</b>` },
      { name: tr('A music box', 'Uma caixinha de música'), say: tr('Wind it and it plays. Turn the sound on to hear it.', 'Dê corda e ela toca. Ligue o som para ouvir.'), fx: 'musicbox', html: (L) => `<button type="button" class="o-link" data-box>${L === 'en' ? 'Play' : 'Tocar'}</button>` },
      { name: tr('Four seconds of silence', 'Quatro segundos de silêncio'), say: tr('A piece of silence, four seconds long. The room is quieter around it.', 'Um pedaço de silêncio com quatro segundos. A sala fica mais quieta perto dele.'), html: () => '<span style="display:block;width:92px;height:92px;border-radius:50%;background:radial-gradient(#050d0b 40%,transparent 72%)"></span>' },
    ],
  },
  {
    id: 'word',
    name: tr('The title of this page', 'O título desta página'),
    html: () => '<span class="o-word">SCP-914</span>',
    out: [
      { name: tr('Straight and curved pieces', 'Pedaços retos e curvos'), say: tr('Straight pieces and curved pieces. There were more curved ones than expected.', 'Pedaços retos e pedaços curvos. Havia mais curvos do que se esperava.'), html: () => bits(Array.from({ length: 10 }, (_, i) => [(i * 31) % 86, (i * 47) % 74, i * 50, i % 2 ? '<i style="display:block;width:24px;height:24px;border:7px solid transparent;border-top-color:#f4efe3;border-radius:50%"></i>' : '<i style="display:block;width:8px;height:26px;background:#f4efe3"></i>'])) },
      { name: tr('Sorted letters', 'Letras em ordem'), say: tr('The same seven characters, put in order.', 'Os mesmos sete caracteres, postos em ordem.'), html: () => '<span class="o-word">-149CPS</span>' },
      { name: tr('SCP-915', 'SCP-915'), say: tr('A title of the same size. That one is somebody else’s file.', 'Um título do mesmo tamanho. Essa ficha é de outra pessoa.'), html: () => '<span class="o-word">SCP-915</span>' },
      { name: tr('Its real name', 'O nome dele'), say: tr('It came out knowing what it is called.', 'Saiu sabendo como se chama.'), html: (L) => `<span class="o-word" style="white-space:normal">${L === 'en' ? 'THE CLOCKWORKS' : 'A MÁQUINA DE ENGRENAGENS'}</span>` },
      { name: tr('A title with gears', 'Um título com engrenagens'), say: tr('Look at the top of the page. The title turns when you pass over it.', 'Olhe o topo da página. O título gira quando você passa por ele.'), fx: 'title', html: () => '<span class="o-word">SCP-914</span>' },
    ],
  },
]
/** Only ever add at the end: what visitors found is kept by position. */
export const ITEMS: Item[] = [...OURS, ...MORE]
