// SCP-999, the people in its corridor and how they are drawn. Everybody here is ours.
// Units: a wall 400 high, the floor line at FLOOR. now = 0 draws the still, calm version.
import type { Text } from '../../ui/scp-page'

export const FLOOR = 330

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Way = 'hug' | 'sweet' | 'tickle' | 'play' | 'quiet' | 'smell'
export const WAYS: Record<Way, { label: Text; no: Text }> = {
  hug: { label: x('Hug', 'Abraçar'), no: x('It opens its arms, or something like arms. The person takes half a step back, and it waits.', 'Ele abre os braços, ou algo parecido. A pessoa dá meio passo para trás, e ele espera.') },
  sweet: { label: x('Share a sweet', 'Dividir um doce'), no: x('It offers a sweet, a little licked. The person thanks it and puts it in a pocket.', 'Ele oferece um doce, já meio lambido. A pessoa agradece e guarda no bolso.') },
  tickle: { label: x('Tickle', 'Fazer cócegas'), no: x('One small tickle. The person smiles out of politeness, and it stops at once.', 'Uma cócega de leve. A pessoa sorri por educação, e ele para na hora.') },
  play: { label: x('Play', 'Brincar'), no: x('It hops twice. The person watches, but their mind is somewhere else.', 'Ele dá dois pulinhos. A pessoa olha, mas está com a cabeça longe.') },
  quiet: { label: x('Stay close, quietly', 'Ficar perto, em silêncio'), no: x('It settles down and waits. The person looks at it as if there were something missing.', 'Ele se acomoda e espera. A pessoa olha para ele como se faltasse alguma coisa.') },
  smell: { label: x('Change its smell', 'Mudar de cheiro'), no: x('Now it smells of roses. The person says “how nice”, and goes back to their thoughts.', 'Agora ele cheira a rosas. A pessoa diz “que bom” e volta para os próprios pensamentos.') },
}
/** When it bumps into somebody injured. */
export const HURT = x('It brushed the bad arm. At once it backs away, shrinks into a trembling mound and whimpers. It is saying sorry.', 'Encostou no braço machucado. Na mesma hora ele recua, vira um montinho trêmulo e geme. Está pedindo desculpa.')
/** gift: what this person leaves by the pen, and the line that says so. */
export interface Person { id: string; way: Way; name: Text; see: Text; more: [Text, Text]; yes: Text; coat: string; hair: string; skin: string; sit?: boolean; gift: Text }
export const PEOPLE: Person[] = [
  { id: 'clean', way: 'smell', name: x('Cleaning, night shift', 'Limpeza, turno da noite'), coat: '#3f7f86', hair: '#5c5650', skin: '#a9744f', see: x('Mopping the same bit of floor for ten minutes. Everything here smells of disinfectant.', 'Passa pano no mesmo pedaço de chão há dez minutos. Tudo aqui cheira a desinfetante.'), more: [x('“Twenty years of this. I can’t smell anything else any more.”', '“Vinte anos nisso. Não sinto mais cheiro de nada além disto.”'), x('“At my grandmother’s, Sundays smelt of orange cake.”', '“Na casa da minha avó, domingo cheirava a bolo de laranja.”')], yes: x('SCP-999 now smells of orange cake. The mop falls to the floor, and nobody picks it up for a while.', 'O SCP-999 agora cheira a bolo de laranja. O esfregão cai no chão, e por um tempo ninguém pega.'), gift: x('The night cleaner leaves a slice of orange cake.', 'Alguém da limpeza deixa uma fatia de bolo de laranja.') },
  { id: 'guard', way: 'sweet', name: x('Guard with a sling', 'Guarda de tipoia'), coat: '#39465c', hair: '#241c18', skin: '#7b4d33', see: x('An arm in a sling, and a look at the sweets jar on the shelf, out of reach. Pulls back when anything comes near.', 'Um braço na tipoia e o olho no pote de balas da prateleira, alto demais. Recua quando algo chega perto.'), more: [x('“Careful with the arm. Please.”', '“Cuidado com o braço. Por favor.”'), x('“They told me to eat something. With one hand I can’t even open the jar.”', '“Mandaram eu comer alguma coisa. Com uma mão só, nem o pote eu abro.”')], yes: x('It climbs the wall, opens the jar and comes down with two sweets. It hands over one. Then, after some thought, the other.', 'Ele sobe pela parede, abre o pote e desce com duas balas. Entrega uma. Depois pensa um pouco e entrega a outra.'), gift: x('The guard with the sling leaves a sweet. Unwrapped, this time.', 'Quem está de tipoia deixa uma bala, já sem o papel.') },
  { id: 'dclass', way: 'hug', name: x('Class-D, on a bench', 'Classe-D, num banco'), coat: '#e0702a', hair: '#2f2622', skin: '#c98f68', sit: true, see: x('Orange overalls. Arms wrapped tight around their own body, though it is not cold.', 'Macacão laranja. Os braços apertados em volta do próprio corpo, e nem está frio.'), more: [x('“In here people only touch us with gloves on.”', '“Aqui, só encostam na gente de luva.”'), x('“It’s been seven months.” The arms close a little tighter.', '“Faz sete meses.” Os braços apertam mais um pouco.')], yes: x('It wraps itself round the person, slowly, up to the shoulders. They laugh, then cry, then laugh. Nobody is in a hurry.', 'Ele envolve a pessoa devagar, até os ombros. Ela ri, depois chora, depois ri. Ninguém tem pressa.'), gift: x('The person in orange leaves a drawing. It is mostly orange too.', 'A pessoa de macacão laranja deixa um desenho. Também quase todo laranja.') },
  { id: 'chess', way: 'play', name: x('Researcher with a board', 'Alguém da pesquisa, com um tabuleiro'), coat: '#f3f3ee', hair: '#8c4a24', skin: '#e2b48e', sit: true, see: x('A chessboard set up for two. The other chair is empty.', 'Um tabuleiro de xadrez montado para dois. A outra cadeira está vazia.'), more: [x('“The person I played with was transferred to another site.”', '“Quem jogava comigo foi transferido para outro Sítio.”'), x('White has already moved. “It’s your turn, if you like.”', 'As brancas já jogaram. “É a sua vez, se quiser.”')], yes: x('SCP-999 pushes a pawn. Then it swallows a bishop, finds out it is not a sweet and hands it back, sticky. The researcher laughs so hard that they lose the game.', 'O SCP-999 empurra um peão. Depois engole um bispo, descobre que não é doce e devolve, grudento. A pessoa ri tanto que perde a partida.'), gift: x('From the research floor comes a chess piece, still a little sticky.', 'Da pesquisa chega uma peça de xadrez, ainda meio grudenta.') },
  { id: 'stairs', way: 'quiet', name: x('Someone on the stairs', 'Alguém na escada'), coat: '#75608e', hair: '#1d1a1d', skin: '#d3a27c', sit: true, see: x('Sitting on a step, face in hands. Without looking up: “I don’t want to talk.”', 'Está num degrau, com o rosto nas mãos. Sem olhar: “Não quero conversar.”'), more: [x('“No games today. Sorry.”', '“Hoje não dá para brincar. Desculpa.”'), x('Moves over a little. There is room for one more on the step.', 'Chega um pouco para o lado. Cabe mais alguém no degrau.')], yes: x('It sits on the step and does nothing at all. After a while, a hand comes to rest on it.', 'Ele se senta no degrau e não faz nada. Depois de um tempo, uma mão pousa nele.'), gift: x('The person from the stairs says nothing, and leaves a flower.', 'Quem estava na escada não diz nada e deixa uma flor.') },
  { id: 'trainee', way: 'tickle', name: x('First day at work', 'Primeiro dia de trabalho'), coat: '#f3f3ee', hair: '#d2a648', skin: '#f0cba8', see: x('Very straight back, badge upside down, and a serious face practised in the mirror.', 'Costas muito retas, crachá de cabeça para baixo e uma cara séria ensaiada no espelho.'), more: [x('The corner of the mouth trembles each time SCP-999 wobbles.', 'O canto da boca treme cada vez que o SCP-999 balança.'), x('“I’m not allowed to laugh on duty.” Nearly laughing already.', '“Não posso rir em serviço.” Falta pouco.')], yes: x('It takes three seconds. The laugh is heard on the floor above, and somebody up there laughs too.', 'Leva três segundos. A risada chega ao andar de cima, e alguém lá ri também.'), gift: x('The first-day badge stays here, the right way up.', 'O crachá do primeiro dia fica aqui, agora de cabeça para cima.') },
  { id: 'cook', way: 'sweet', name: x('Kitchen, with a cake', 'Cozinha, com um bolo'), coat: '#fbf7ee', hair: '#6a3420', skin: '#b67c55', see: x('A birthday cake, on the floor, upside down. Someone from the kitchen is looking at it.', 'Um bolo de aniversário no chão, de cabeça para baixo. Alguém da cozinha olha para ele.'), more: [x('“Three hours. And now nobody will want it.”', '“Três horas de trabalho. E agora ninguém vai querer.”'), x('“It was carrot, with chocolate icing.” SCP-999 leans towards the cake.', '“Era de cenoura, com cobertura de chocolate.” O SCP-999 se inclina para o bolo.')], yes: x('It eats half, pushes the other half over and looks up. The cook tries it with a finger. It was very good.', 'Ele come metade, empurra a outra metade e olha para cima. A pessoa prova com o dedo. Tinha ficado muito bom.'), gift: x('The kitchen sends a small carrot cake, right side up.', 'Da cozinha vem um bolinho de cenoura, inteiro.') },
  { id: 'archive', way: 'hug', name: x('Last day at the archive', 'Último dia no arquivo'), coat: '#8a6b45', hair: '#d9d6cf', skin: '#dcae8a', see: x('A cardboard box with thirty years inside. Stops at the door and does not go through it.', 'Uma caixa de papelão com trinta anos dentro. Para na porta e não passa.'), more: [x('“Thirty years, and they gave me a handshake.”', '“Trinta anos, e me deram um aperto de mão.”'), x('“I came to see you every Thursday. Do you remember?” Puts the box down.', '“Eu vinha ver você toda quinta. Você lembra?” Põe a caixa no chão.')], yes: x('It remembers. It wraps round the person, the coat and part of the box. The door can wait.', 'Ele lembra. Envolve a pessoa, o casaco e um pedaço da caixa. A porta pode esperar.'), gift: x('The archive leaves a pot plant that lived there for thirty years.', 'Do arquivo vem um vaso de planta que morou lá por trinta anos.') },
]

export const pill = (c: CanvasRenderingContext2D, px: number, py: number, w: number, h: number, r: number) => {
  c.beginPath()
  c.roundRect(px, py, w, h, r)
  c.fill()
}
/** A person: sad they fold over themselves, better they stand up. m goes from 0 to 1. */
export const person = (c: CanvasRenderingContext2D, p: Person, px: number, m: number, now: number, bare = false, wave = 0) => {
  // now = 0 means calm: nobody sways
  const bob = m && now ? Math.sin(now / 260 + px) * 2 * m : 0
  const sit = p.sit && !bare
  const foot = FLOOR + 14
  c.save()
  c.translate(px, foot)
  c.fillStyle = 'rgb(60 30 10 / 0.16)'
  c.beginPath()
  c.ellipse(0, 0, 44, 8, 0, 0, 7)
  c.fill()
  const hip = sit ? -50 : -72
  c.strokeStyle = p.id === 'dclass' ? p.coat : '#3d4350'
  c.lineWidth = 17
  c.lineCap = c.lineJoin = 'round'
  c.beginPath()
  for (const d of [-1, 1]) {
    c.moveTo(d * 9, hip)
    if (sit) c.lineTo(-24 + d * 7, hip + 4)
    c.lineTo(sit ? -26 + d * 8 : d * 10, -8)
  }
  c.stroke()
  const lean = (1 - m) * (sit ? -0.24 : -0.1)
  c.translate(0, hip)
  c.rotate(lean)
  c.fillStyle = p.coat
  pill(c, -23, -68 + bob, 46, 78 - bob, 18)
  c.fillStyle = 'rgb(40 20 10 / 0.1)'
  pill(c, 5, -64 + bob, 18, 70 - bob, 12)
  // the head hangs, then lifts
  const hy = -92 + bob + (1 - m) * 9
  const hx = -(1 - m) * 9
  c.fillStyle = p.skin
  c.fillRect(hx - 6, hy + 12, 13, 18)
  c.save()
  c.translate(hx, hy)
  c.rotate((1 - m) * -0.34)
  c.beginPath()
  c.ellipse(0, 0, 21, 23, 0, 0, 7)
  c.fill()
  c.fillStyle = p.hair
  c.beginPath()
  c.arc(1, -5, 22.5, Math.PI * 0.98, Math.PI * 2.12)
  c.quadraticCurveTo(10, -10, -8, -13)
  c.fill()
  if (p.id === 'clean' || p.id === 'cook') {
    c.fillStyle = p.id === 'cook' ? '#fff' : '#e8c04a'
    pill(c, -21, -32, 43, 17, 8)
  }
  c.strokeStyle = c.fillStyle = '#3a1a08'
  c.lineWidth = 2.6
  for (const e of [-11, 3]) {
    c.beginPath()
    if (m > 0.6) c.arc(e, 1, 3.6, Math.PI, 0)
    else c.arc(e, 1, 3.6, 0.2, Math.PI - 0.2)
    c.stroke()
  }
  c.beginPath()
  if (m > 0.6) c.arc(-4, 7, 6, 0.2, Math.PI - 0.2)
  else c.arc(-4, 14, 4.6, Math.PI + 0.4, -0.4)
  c.stroke()
  c.restore()
  // arms say the rest
  c.strokeStyle = p.coat
  c.lineWidth = 13
  const arm = (...q: number[]) => {
    c.beginPath()
    for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1] + bob)
    c.stroke()
    c.fillStyle = p.skin
    c.beginPath()
    c.arc(q[q.length - 2], q[q.length - 1] + bob, 7.5, 0, 7)
    c.fill()
  }
  if (m > 0.6) {
    const w = wave ? Math.sin(now / 150 + px) * 9 * wave : 0
    arm(-18, -54, -40, -40 - wave * 18, -44 + w, -66 - wave * 30)
    if (p.id !== 'guard') arm(18, -54, 38, -40, 42, -64)
  } else if (p.id === 'dclass') {
    arm(18, -52, 14, -26, -18, -30)
    arm(-18, -52, -24, -26, 14, -36)
  } else if (p.id === 'stairs') {
    arm(18, -52, 4, -40, -8, -72)
    arm(-18, -52, -30, -46, -20, -74)
  } else if (p.id === 'clean') arm(-18, -52, -40, -34, -52, -44)
  else {
    arm(-18, -54, -27, -28, -22, -4)
    if (p.id !== 'guard') arm(18, -54, 26, -28, 22, -4)
  }
  if (p.id === 'guard') {
    c.strokeStyle = '#f4f1e8'
    c.lineWidth = 5
    c.beginPath()
    c.moveTo(-14, -62 + bob)
    c.lineTo(18, -26 + bob)
    c.stroke()
    c.fillStyle = '#f4f1e8'
    pill(c, -16, -38 + bob, 42, 20, 9)
  }
  if (p.id === 'trainee') {
    c.fillStyle = '#2f8fd8'
    pill(c, 4, -46 + bob, 12, 16, 2)
  }
  c.restore()
}
export const PROP: Record<string, (c: CanvasRenderingContext2D, m: number) => void> = {
  clean: (c, m) => {
    c.strokeStyle = '#b0803f'
    c.lineWidth = 6
    c.beginPath()
    if (m > 0.5) c.moveTo(-120, 8), c.lineTo(-20, 12)
    else c.moveTo(-54, -128), c.lineTo(-66, 4)
    c.stroke()
    c.fillStyle = '#e9e6da'
    if (m <= 0.5) pill(c, -86, 0, 40, 12, 6)
    c.fillStyle = '#d9b23a'
    pill(c, 52, -34, 48, 44, 8)
    c.fillStyle = '#b8902a'
    pill(c, 48, -40, 56, 10, 5)
  },
  guard: (c, m) => {
    c.fillStyle = '#9a6a3c'
    pill(c, 34, -178, 104, 9, 3)
    c.fillStyle = 'rgb(255 255 255 / 0.6)'
    pill(c, 62, -226, 44, 48, 9)
    for (let i = 0; i < 9; i++) {
      c.fillStyle = ['#e23d5b', '#2f8fd8', '#2ea36a', '#e6b400'][i % 4]
      c.beginPath()
      c.arc(72 + (i % 3) * 12, -186 - Math.floor(i / 3) * 11, 5.5, 0, 7)
      c.fill()
    }
    c.fillStyle = '#c44a00'
    pill(c, m > 0.5 ? 108 : 60, m > 0.5 ? -186 : -234, 48, 9, 4)
  },
  dclass: (c) => {
    c.fillStyle = '#8b6d4a'
    pill(c, -60, -42, 130, 12, 5)
    c.fillRect(-46, -32, 10, 42)
    c.fillRect(46, -32, 10, 42)
  },
  chess: (c) => {
    c.fillStyle = '#7a5a3a'
    pill(c, 0, -46, 34, 56, 5)
    pill(c, -126, -70, 76, 10, 4)
    c.fillRect(-92, -62, 9, 72)
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? '#fbf5e6' : '#33261c'
      pill(c, -122 + i * 12, -84 - (i % 3) * 3, 8, 15 + (i % 3) * 3, 3)
    }
  },
  stairs: (c) => {
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? '#aeb4b2' : '#bcc2bf'
      c.fillRect(-36 + i * 34, 12 - (i + 1) * 32 + (i ? 0 : 4), 300 - i * 34, (i + 1) * 32)
    }
  },
  trainee: (c) => {
    c.fillStyle = '#7a8d95'
    pill(c, 60, -196, 90, 206, 4)
    c.fillStyle = '#5d6e76'
    pill(c, 72, -180, 66, 60, 4)
    c.fillStyle = '#c44a00'
    pill(c, 42, -96, 12, 20, 2)
  },
  cook: (c, m) => {
    c.fillStyle = '#d8d5cb'
    pill(c, 46, -84, 116, 94, 4)
    c.fillStyle = '#9ba3a4'
    pill(c, 40, -92, 128, 11, 3)
    const w = m > 0.5 ? 34 : 68
    c.fillStyle = '#5a2c14'
    pill(c, -100, 0, w + 8, 12, 6)
    c.fillStyle = '#e08a3a'
    pill(c, -96, -22, w, 26, 6)
  },
  archive: (c) => {
    c.fillStyle = '#6d8790'
    pill(c, 70, -204, 100, 214, 4)
    c.fillStyle = '#dfe9ea'
    pill(c, 84, -186, 72, 26, 3)
    c.fillStyle = '#c69a62'
    pill(c, 34, -40, 62, 50, 3)
    c.fillStyle = '#f7f3e6'
    c.fillRect(44, -56, 26, 18)
    c.fillStyle = '#4d8a4e'
    c.beginPath()
    c.ellipse(82, -52, 10, 17, 0.3, 0, 7)
    c.fill()
  },
}
export function blob(c: CanvasRenderingContext2D, px: number, size: number, now: number, mood: 'walk' | 'happy' | 'quiet', o = { sx: 1, sy: 1, dy: 0, a: 0.9 }, look = 0) {
  const q = now
  const rw = 78 * size * o.sx * (1 + Math.sin(q / 420) * 0.02)
  const rh = 80 * size * o.sy * (1 - Math.sin(q / 420) * 0.025)
  c.save()
  c.translate(px, FLOOR + 22 + o.dy)
  c.fillStyle = 'rgb(120 50 0 / 0.2)'
  c.beginPath()
  c.ellipse(0, -o.dy, rw * 1.02, 9, 0, 0, 7)
  c.fill()
  const gr = c.createRadialGradient(-rw * 0.3, -rh * 0.8, 4, 0, -rh * 0.4, rw * 1.4)
  gr.addColorStop(0, `rgb(255 196 92 / ${o.a})`)
  gr.addColorStop(0.6, `rgb(255 148 32 / ${o.a})`)
  gr.addColorStop(1, `rgb(226 92 8 / ${o.a})`)
  c.fillStyle = gr
  c.beginPath()
  c.moveTo(-rw, -4)
  c.bezierCurveTo(-rw * 1.04, -rh * 0.7, -rw * 0.6, -rh, 0, -rh)
  c.bezierCurveTo(rw * 0.6, -rh, rw * 1.04, -rh * 0.7, rw, -4)
  c.quadraticCurveTo(rw * 0.9, 4, 0, 4)
  c.quadraticCurveTo(-rw * 0.9, 4, -rw, -4)
  c.fill()
  c.strokeStyle = 'rgb(255 236 200 / 0.9)'
  c.lineWidth = 2.5
  c.stroke()
  for (let i = 0; i < 6; i++) {
    const t = (q / 4200 + i * 0.17) % 1
    c.fillStyle = `rgb(255 238 204 / ${0.55 * Math.sin(t * Math.PI)})`
    c.beginPath()
    c.arc(Math.cos(i * 2.4) * rw * 0.6, -t * rh * 0.8, 2 + (i % 3) * 1.6, 0, 7)
    c.fill()
  }
  const fx = look * 9 + (mood === 'walk' ? 8 : 0)
  const fy = -rh * 0.58
  c.fillStyle = c.strokeStyle = '#3a1a08'
  c.lineWidth = 3.4
  c.lineCap = 'round'
  const shut = mood !== 'walk' || q % 3600 > 3480
  for (const d of [-1, 1]) {
    c.beginPath()
    if (shut) {
      c.arc(fx + d * 15, fy + 2, 5, mood === 'quiet' ? 0.2 : Math.PI, mood === 'quiet' ? Math.PI - 0.2 : 0)
      c.stroke()
    } else {
      c.ellipse(fx + d * 15, fy, 4.4, 6.6, 0, 0, 7)
      c.fill()
    }
  }
  c.beginPath()
  c.arc(fx, fy + 9, 8, 0.25, Math.PI - 0.25)
  c.stroke()
  c.restore()
}

/** What each of them leaves by the pen, standing on the floor at 0,0. */
export const GIFT: Record<string, (c: CanvasRenderingContext2D) => void> = {
  clean: (c) => {
    c.fillStyle = '#fbf5e6'
    pill(c, -22, -4, 44, 5, 2)
    c.fillStyle = '#f0b04a'
    c.beginPath()
    c.moveTo(-15, -4), c.lineTo(15, -4), c.lineTo(13, -24), c.lineTo(-15, -18)
    c.fill()
    c.fillStyle = '#fff3d6'
    c.beginPath()
    c.moveTo(-15, -18), c.lineTo(13, -24), c.lineTo(13, -19), c.lineTo(-15, -13)
    c.fill()
  },
  guard: (c) => {
    c.fillStyle = '#e23d5b'
    c.beginPath()
    c.arc(0, -9, 9, 0, 7)
    c.fill()
    c.fillStyle = 'rgb(255 255 255 / 0.75)'
    c.beginPath()
    c.ellipse(-3, -12, 3, 2, -0.5, 0, 7)
    c.fill()
  },
  dclass: (c) => {
    c.save()
    c.rotate(-0.07)
    c.fillStyle = '#fffdf6'
    c.fillRect(-20, -34, 40, 34)
    c.strokeStyle = 'rgb(60 30 10 / 0.25)'
    c.lineWidth = 1
    c.strokeRect(-20, -34, 40, 34)
    c.fillStyle = '#ff9a2e'
    c.beginPath()
    c.moveTo(-13, -8), c.bezierCurveTo(-13, -30, 13, -30, 13, -8)
    c.fill()
    c.fillStyle = '#3a1a08'
    for (const d of [-4, 4]) c.fillRect(d - 1, -18, 2.4, 3.6)
    c.restore()
  },
  chess: (c) => {
    c.fillStyle = '#33261c'
    pill(c, -9, -5, 18, 5, 2)
    c.beginPath()
    c.moveTo(-6, -5), c.lineTo(-3, -20), c.lineTo(3, -20), c.lineTo(6, -5)
    c.fill()
    c.beginPath()
    c.arc(0, -24, 7, 0, 7)
    c.fill()
    // still sticky
    c.fillStyle = 'rgb(255 158 44 / 0.85)'
    pill(c, -8, -20, 16, 5, 2.5)
    pill(c, 2, -20, 4, 11, 2)
  },
  stairs: (c) => {
    c.strokeStyle = '#4d8a4e'
    c.lineWidth = 3
    c.beginPath()
    c.moveTo(-16, -2), c.quadraticCurveTo(-2, -4, 10, -14)
    c.stroke()
    c.fillStyle = '#9a6fc4'
    for (let i = 0; i < 6; i++) {
      c.beginPath()
      c.arc(13 + Math.cos(i * 1.05) * 6, -17 + Math.sin(i * 1.05) * 6, 4.4, 0, 7)
      c.fill()
    }
    c.fillStyle = '#f7d56a'
    c.beginPath()
    c.arc(13, -17, 4, 0, 7)
    c.fill()
  },
  trainee: (c) => {
    c.fillStyle = '#2f8fd8'
    pill(c, -13, -32, 26, 32, 3)
    c.fillStyle = '#fbf7ee'
    c.fillRect(-9, -20, 18, 3)
    c.fillRect(-9, -14, 12, 3)
    c.fillStyle = '#f0cba8'
    c.beginPath()
    c.arc(0, -26, 3.6, 0, 7)
    c.fill()
  },
  cook: (c) => {
    c.fillStyle = '#e08a3a'
    c.beginPath()
    c.moveTo(-16, 0), c.lineTo(16, 0), c.lineTo(20, -16), c.lineTo(-20, -16)
    c.fill()
    c.fillStyle = '#5a2c14'
    c.beginPath()
    c.moveTo(-21, -15), c.bezierCurveTo(-18, -34, 18, -34, 21, -15)
    c.fill()
  },
  archive: (c) => {
    c.fillStyle = '#4d8a4e'
    for (const [a, l] of [[-0.6, 26], [0, 34], [0.6, 26]]) {
      c.save()
      c.translate(0, -18)
      c.rotate(a)
      c.beginPath()
      c.ellipse(0, -l / 2, 6, l / 2, 0, 0, 7)
      c.fill()
      c.restore()
    }
    c.fillStyle = '#b5623a'
    c.beginPath()
    c.moveTo(-14, -20), c.lineTo(14, -20), c.lineTo(10, 0), c.lineTo(-10, 0)
    c.fill()
  },
}

/** Its pen: a low rail with a cushion. The same one at bedtime and at the end of a walk. y is the floor. */
export const penBack = (c: CanvasRenderingContext2D, cx: number, y: number, half: number) => {
  c.fillStyle = '#b77a45'
  for (let i = 0; i <= 8; i++) pill(c, cx - half + (i * half) / 4 - 4, y - 66, 8, 66, 4)
  pill(c, cx - half - 10, y - 58, half * 2 + 20, 9, 4)
  pill(c, cx - half - 10, y - 30, half * 2 + 20, 7, 3)
}
export const cushion = (c: CanvasRenderingContext2D, cx: number, y: number, half: number) => {
  c.fillStyle = 'rgb(60 30 10 / 0.14)'
  c.beginPath()
  c.ellipse(cx, y + 9, half * 1.06, 11, 0, 0, 7)
  c.fill()
  c.fillStyle = '#7f8fc0'
  pill(c, cx - half, y - 16, half * 2, 25, 12)
  c.fillStyle = 'rgb(255 255 255 / 0.2)'
  pill(c, cx - half + 10, y - 13, half * 2 - 20, 5, 2.5)
}
export const zzz = (c: CanvasRenderingContext2D, px: number, py: number, size: number, now: number) => {
  c.font = `600 ${size}px Fredoka, sans-serif`
  c.fillStyle = '#3a1a08'
  for (let i = 0; i < 3; i++) {
    const t = now ? (now / 3400 + i / 3) % 1 : 0.25 + i * 0.25
    c.globalAlpha = Math.sin(t * Math.PI)
    c.fillText('z', px + t * size, py - t * size * 2.8)
  }
  c.globalAlpha = 1
}
