// SCP-3008, rebuilt: the same three days as something to read, for a screen reader, a keyboard, a browser without 3D
// or a person who would rather not walk. Same places, same words, same ways to end.
import { at, SAY, T } from './pv3008-words'
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
import type { End } from './pv3008-game'
import type { Eve } from './pv3008-dinner-words'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
type Pick2 = { t: Text; to: string | ((m: Mem) => string); do?: (m: Mem) => void; if?: (m: Mem) => boolean }
export interface Mem { fed: boolean; front: Text[]; side: number; folded: boolean; slips: number; calm?: boolean; eve?: Eve }
export interface Node2 { p: Text[]; c: Pick2[]; night?: boolean; end?: End | 'dinner'; saw?: boolean }
export const says = (k: keyof typeof SAY): Text => x(`“${SAY[k][1]}”`, `“${SAY[k][2]}”`)
const paper = (k: 'note' | 'p1' | 'p2' | 'p3'): Text => x(T.en[k].join(' '), T['pt-BR'][k].join(' '))
export const go = (t: Text, to: Pick2['to'], o: Partial<Pick2> = {}): Pick2 => ({ t, to, ...o })
const SIDES = [x('on the left', 'da esquerda'), x('in the middle', 'do meio'), x('on the right', 'da direita')]
const lean = (next: string, bad: string): Pick2[] => SIDES.map((s, i) => go(x(`Lean on the piece ${s.en}`, `Encostar na peça ${s['pt-BR']}`), (m) => {
  if (i === m.side) return next
  return ++m.slips > 1 ? bad : `${next}-slip`
}))
const front = (t: Text): Pick2 => go(x(`Drag ${t.en} to the front`, `Arrastar ${t['pt-BR']} para a frente`), 'room2', { do: (m) => void m.front.push(t), if: (m) => m.front.length < 3 && !m.front.some((f) => f.en === t.en) })

const NODES: Record<string, Node2> = {
  start: { p: [x('The lamp you came for is on a small table, already lit. The aisle behind it has no end that you can see.', 'A luminária que você veio comprar está numa mesinha, já acesa. O corredor atrás dela não tem fim, até onde você enxerga.')], c: [go(x('Take the lamp', 'Pegar a luminária'), 'door')] },
  door: { p: [x('You go back to the door. Where it was, there is a row of bookcases. The ceiling speaks:', 'Você volta para a porta. No lugar dela tem uma fileira de estantes. O teto fala:'), says('lost')], c: [go(x('Follow the arrows', 'Seguir as setas'), 'aisle'), go(x('Ask a member of staff', 'Perguntar a um funcionário'), 'staff')] },
  staff: { p: [x('He is more than two metres tall and his hands reach below his knees. When he turns to you there is no face, only skin. He walks on as if you were not there.', 'Ele tem mais de dois metros e as mãos passam dos joelhos. Quando ele se vira, não tem rosto, só pele. Segue andando como se você não estivesse ali.')], c: [go(x('Follow the arrows', 'Seguir as setas'), 'aisle')] },
  aisle: { p: [x('You pass a restaurant with hot meatballs and nobody in the kitchen. Further on, a telephone rings on a pillar.', 'Você passa por um restaurante com almôndegas quentes e ninguém na cozinha. Mais adiante, um telefone toca numa coluna.')], c: [go(x('Eat', 'Comer'), 'aisle2', { do: (m) => void (m.fed = true) }), go(x('Answer the telephone', 'Atender o telefone'), 'phone1'), go(x('Keep walking', 'Continuar andando'), 'room')] },
  aisle2: { p: [SAY_('ate')], c: [go(x('Answer the telephone', 'Atender o telefone'), 'phone1'), go(x('Keep walking', 'Continuar andando'), 'room')] },
  phone1: { p: [says('phone1'), SAY_('words')], c: [go(x('Keep walking', 'Continuar andando'), 'room')] },
  room: { p: [x('The aisle ends in a room with three walls: a made bed, a clock, a note on the wall. The fourth side is open. There is chalk on the floor there, three outlines of furniture.', 'O corredor termina num quarto de três paredes: uma cama arrumada, um relógio, um bilhete na parede. O quarto lado é aberto. No chão, ali, três contornos de móvel feitos com giz.'), paper('note')], c: [front(x('the bookcase', 'a estante')), front(x('the sofa', 'o sofá')), front(x('the wardrobe', 'o guarda-roupa')), front(x('the dresser', 'a cômoda'))] },
  room2: { p: [x('It scrapes along the floor and stops on the chalk.', 'Ele arranha o chão e para em cima do giz.')], c: [front(x('the bookcase', 'a estante')), front(x('the sofa', 'o sofá')), front(x('the wardrobe', 'o guarda-roupa')), front(x('the dresser', 'a cômoda')), go(x('Lie down and wait', 'Deitar e esperar'), 'dusk')] },
  dusk: { p: [says('five'), x('At ten there is a bang, far away, and a row of lights goes off. Then another, closer. The last one goes off above your head. You light the lamp.', 'Às dez vem um estrondo, longe, e uma fileira de luzes apaga. Depois outra, mais perto. A última apaga em cima da sua cabeça. Você acende a luminária.'), x('Between the furniture you see them at the end of the aisle, standing still, turned towards you.', 'Entre os móveis você vê eles no fim do corredor, em pé, parados, virados para você.')], c: [go(x('Wait', 'Esperar'), (m) => (m.front.length > 1 ? 'n1' : 'n1open'))], night: true, saw: true },
  n1open: { p: [x('One piece does not close the front. They walk around it, in no hurry.', 'Uma peça só não fecha a frente. Eles dão a volta nela, sem pressa.'), says('closed')], c: [go(x('Wake up', 'Acordar'), 'wake1')], night: true },
  n1: { p: [says('closed'), x('The pounding begins. The piece {side} slides in a little with each blow.', 'As batidas começam. A peça {side} escorrega um pouco a cada pancada.')], c: lean('n1b', 'n1bad'), night: true, saw: true },
  'n1b-slip': { p: [x('Wrong side. The piece {side} is already leaning over you.', 'Lado errado. A peça {side} já está inclinada para cima de você.')], c: lean('n1b', 'n1bad'), night: true },
  n1b: { p: [x('You put your back to it and push. It returns to the chalk. They stop, talk in low voices, always the same sentence, and start on the piece {side}.', 'Você encosta as costas e empurra. Ela volta para o giz. Eles param, falam baixo, sempre a mesma frase, e começam na peça {side}.')], c: lean('dawn1', 'n1bad'), night: true, saw: true },
  'dawn1-slip': { p: [x('The other one. The piece {side} creaks.', 'É a outra. A peça {side} está rangendo.')], c: lean('dawn1', 'n1bad'), night: true },
  n1bad: { p: [x('It gave way with nobody leaning on it. They came in through there. Long arms close around you, almost gently.', 'Ela cedeu sem ninguém encostado. Eles entraram por ali. Braços compridos se fecham em volta de você, quase com cuidado.')], c: [go(x('Wake up', 'Acordar'), 'wake1')], night: true },
  wake1: { p: [x(T.en.woke.replace('{h}', at('n1')), T['pt-BR'].woke.replace('{h}', at('n1'))), x(T.en.mark[0], T['pt-BR'].mark[0])], c: [go(x('Get up and move the furniture', 'Levantar e arrastar os móveis'), 'room2', { do: (m) => void ((m.front = []), (m.slips = 0)) })] },
  dawn1: { p: [SAY_('dawn'), x('Under the pillow there is a notebook.', 'Embaixo do travesseiro tem um caderno.'), paper('p1'), x('Far away, somebody is hammering.', 'Longe, alguém está martelando.')], c: [go(x('Go towards the hammer', 'Ir na direção do martelo'), 'fork')], saw: true },
  fork: { p: [x('The shop has changed in the night. At a crossing, a board painted by hand says “Exchange, this way”. To the other side the store’s own arrows go to a telephone, ringing.', 'A loja mudou durante a noite. Num cruzamento, uma placa pintada à mão diz “Trocas, por aqui”. Para o outro lado, as setas da loja vão até um telefone, que está tocando.')], c: [go(x('Follow the painted board', 'Seguir a placa pintada'), 'gate'), go(x('Answer the telephone', 'Atender o telefone'), 'phones')] },
  phones: { p: [says('phone2'), x('Another one rings further on. And another.', 'Outro toca mais adiante. E outro.'), says('phone3'), SAY_('late')], c: [go(x('Run towards the light above the shelves', 'Correr para a luz por cima das estantes'), 'run'), go(x('Get into a wardrobe', 'Entrar num guarda-roupa'), 'hide')] },
  hide: { p: [x('The lights go off row by row while you close the door. All night they walk past, saying that the store is closed. In the morning you hear the hammer again.', 'As luzes apagam fileira por fileira enquanto você fecha a porta. A noite inteira eles passam, dizendo que a loja está fechada. De manhã você ouve o martelo de novo.')], c: [go(x('Go to the hammer', 'Ir até o martelo'), 'gate')], night: true },
  run: { p: [x('Behind you the bangs come closer and the dark comes with them. Steps, heavy ones, in the side aisles. Ahead there is a wall of shelves full of light bulbs, and somebody waving.', 'Atrás de você os estrondos chegam mais perto, e o escuro vem junto. Passos pesados nos corredores do lado. Na frente tem um muro de estantes cheio de lâmpadas, e alguém acenando.'), says('here')], c: [go(x('Get in', 'Entrar'), 'siege', { do: (m) => void (m.slips = 0) })], night: true },
  gate: { p: [x('A wall three metres high, made of shelves, beds and wardrobes. There is a hole at the height of your eyes.', 'Um muro de três metros, feito de estantes, camas e guarda-roupas. Tem um buraco na altura dos seus olhos.'), says('stop')], c: [go(x('Show your face', 'Mostrar o rosto'), 'town')] },
  town: { p: [says('eyes'), says('town'), says('cook'), says('shelf'), says('holes')], c: [go(x('Help to thicken the wall and wait for the night', 'Ajudar a engrossar o muro e esperar a noite'), 'siege', { do: (m) => void (m.slips = 0) })] },
  siege: { p: [x('At ten they come out of all the aisles at once. Everybody takes a wall. The piece {side} is giving way.', 'Às dez eles saem de todos os corredores ao mesmo tempo. Cada um vai para uma parede. A peça {side} está cedendo.')], c: [...lean('dawn2', 'sbad'), go(x('Push them with the broom through the hole', 'Empurrar com a vassoura pelo buraco'), 'broom', { if: (m) => !m.folded })], night: true, saw: true },
  'dawn2-slip': { p: [says('help2'), x('It is the piece {side}.', 'É a peça {side}.')], c: lean('dawn2', 'sbad'), night: true },
  broom: { p: [x('It folds at the knees, at the waist and at the neck, with the sound of cardboard, and stays there like a parcel. The others turn towards it.', 'Ele dobra nos joelhos, na cintura e no pescoço, com barulho de papelão, e fica ali, feito um pacote. Os outros se viram para ele.'), says('folded'), x('More are coming. The piece {side} moves.', 'Vêm mais. A peça {side} se mexe.')], c: lean('dawn2', 'sbad'), night: true, saw: true },
  sbad: { p: [x('The wall opened where nobody was leaning. The last thing you hear is a polite voice.', 'O muro abriu onde não tinha ninguém encostado. A última coisa que você ouve é uma voz educada.')], c: [go(x('Wake up', 'Acordar'), 'wake2')], night: true },
  wake2: { p: [x(T.en.wokeT.replace('{h}', at('n2')), T['pt-BR'].wokeT.replace('{h}', at('n2'))), x(T.en.mark[1], T['pt-BR'].mark[1])], c: [go(x('Get up', 'Levantar'), 'siege', { do: (m) => void ((m.slips = 0), (m.folded = false)) })] },
  dawn2: { p: [says('held'), x('Nair gives you the rest of the notebook.', 'Nair entrega a você o resto do caderno.'), paper('p2'), says('carry')], c: [go(x('Carry the folded ones with her', 'Levar os dobrados com ela'), 'pile')], saw: true },
  pile: { p: [x('It takes all day. At Pickup there is a hill of them, all with the same shirt, folded. You put yours down. There is a page lying there.', 'Leva o dia inteiro. Na Retirada tem um morro deles, todos com a mesma camisa, dobrados. Você deixa o seu. Tem uma página caída ali.'), paper('p3')], c: [go(x('Look down the aisle', 'Olhar para o corredor'), 'exit')] },
  exit: { p: [x('At the far end, behind the checkouts, there is a white door, open, with daylight behind it.', 'Lá no fim, atrás dos caixas, tem uma porta branca, aberta, com luz de dia do outro lado.'), says('choose'), says('bye')], c: [go(x('Walk to the door without looking away', 'Andar até a porta sem tirar os olhos dela'), 'steps', { do: (m) => void (m.slips = 0) }), go(x('Go back to Exchange with her', 'Voltar para as Trocas com ela'), 'home')] },
  steps: { p: [x('The lights begin to go off behind you. Bang. Bang. There are steps on your heels, and a polite voice very close to your ear.', 'As luzes começam a apagar atrás de você. Um estrondo, outro. Tem passos no seu calcanhar e uma voz educada muito perto do seu ouvido.')], c: [go(x('Keep looking at the door', 'Continuar olhando para a porta'), 'out'), go(x('Look back', 'Olhar para trás'), 'look')], night: true },
  look: { p: [x('He is one step away. He tilts his head. You turn to the door again, and there are bookcases.', 'Ele está a um passo. Inclina a cabeça. Você vira de novo para a porta, e são estantes.')], c: [go(x('Run to the light of Exchange', 'Correr para a luz das Trocas'), 'home'), go(x('Stand still', 'Não sair do lugar'), 'kept')], night: true },
  home: { p: [says('back'), says('yours'), x('Weeks go by. One afternoon there are steps on the other side of the wall, small ones.', 'Passam semanas. Uma tarde tem passos do outro lado do muro, passos pequenos.'), says('newone')], c: [go(x('“Show your face.”', '“Mostra o rosto.”'), 'end-town')] },
  out: { p: [], c: [], end: 'out' },
  'end-town': { p: [], c: [], end: 'town' },
  kept: { p: [], c: [], end: 'staff' },
}
export function SAY_(k: keyof typeof SAY): Text {
  return x(SAY[k][1], SAY[k][2])
}

export function tale(host: HTMLElement, L: Lang, o: { calm: boolean; from?: string; sound(night: boolean): void; end(e: End): void; /** The scenes of a chapter, and what happens after its last one. */ more?: Record<string, Node2>; close?(e: Eve): void; eve?: Eve }): void {
  const mem: Mem = { fed: false, front: [], side: 0, folded: false, slips: 0, calm: o.calm, eve: o.eve && { ...o.eve } }
  const all = { ...NODES, ...o.more }
  const show = (id: string) => {
    const n = all[id]
    if (n.end) return n.end === 'dinner' ? o.close?.(mem.eve ?? { at: 0 }) : o.end(n.end)
    if (id === 'broom') mem.folded = true
    if (n.saw) mem.side = Math.floor(Math.random() * 3)
    o.sound(!!n.night)
    host.classList.toggle('is-night', !!n.night)
    const art = document.createElement('div')
    art.className = 'lj-tx'
    art.tabIndex = -1
    for (const p of n.p) {
      const e = document.createElement('p')
      e.textContent = p[L].replace('{side}', SIDES[mem.side][L])
      art.append(e)
    }
    const ul = document.createElement('div')
    ul.className = 'lj-tc'
    for (const c of n.c) {
      if (c.if && !c.if(mem)) continue
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = c.t[L]
      b.addEventListener('click', () => {
        c.do?.(mem)
        // calm: the night is only heard
        let to = typeof c.to === 'function' ? c.to(mem) : c.to
        if (o.calm && to === 'n1') to = 'dawn1'
        show(to)
      })
      ul.append(b)
    }
    host.replaceChildren(art, ul)
    host.scrollTop = 0
    art.focus({ preventScroll: true })
  }
  show(o.from && all[o.from] ? o.from : 'start')
}
