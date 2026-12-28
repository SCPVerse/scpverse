// SCP-5140 to read: whoever draws the map of the climb puts a point for every body the team finds. It opens on the mountain seen
// from below, with the words inside it, wider line by line; then the map, where the words lie on the contour lines (r5140-map.ts).
// On the way down the map goes white and only the radio is left: Smith on one side, base on the other, told and not copied.
// At the end the scanner sheet falls over the map, and her points are in it.
// Kept for that sheet and never hinted at before: how much of the mountain is made of them. The file never says what the shovel
// hit, nor that they move: both stay open here. The team digs, so nothing here may say that digging is forbidden.
import './r5140.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { paintMap, paintPeak, paintScan } from './r5140-map'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  where: x('Mount Everest', 'Monte Everest'),
  h: [x('Cover', 'Cubram'), x('with snow', 'de neve')],
  what: [
    x('Frozen bodies lie scattered across Everest. Whoever touches one loses their heat, almost always dies, and becomes one more.', 'Há corpos congelados espalhados pelo Everest. Quem encosta num deles perde o calor, quase sempre morre e vira mais um.'),
    x('The frozen body takes all that heat and never warms up. It stays at about 10 °C. Bringing them down is expensive and hard, so from time to time the SCP Foundation sends a team to climb up and cover the SCP-5140 with snow.', 'O corpo congelado toma esse calor todo e nunca esquenta. Fica sempre perto de 10 °C. Trazer todos para baixo é caro e difícil. Por isso, de tempos em tempos, a Fundação SCP manda uma equipe subir e cobrir os SCP-5140 de neve.'),
  ],
  key: x('Map of the climb', 'Mapa da subida'),
  k: [x('a body', 'um corpo'), x('the route', 'a rota'), x('the summit', 'o cume')],
  north: x('I draw this map: the team finds a body, I mark a dot. North is at the top. To climb, scroll down.', 'Eu desenho este mapa: a equipe acha um corpo, eu marco um ponto. O norte fica em cima. Para subir, desça a página.'),
  count: x('Nobody knows how many there are. The file says more than 100 and fewer than 200. On both sides of the mountain, the Foundation is trying to make climbing permits harder to get.', 'Ninguém sabe quantos são. A ficha fala em mais de 100 e menos de 200. Dos dois lados da montanha, a Fundação tenta dificultar a licença para escalar.'),
  s34: [
    x('In 2015, Charlie Smith reports by radio: thirty-four bodies on the Chinese route, all buried.', 'Em 2015, Charlie Smith avisa pelo rádio: trinta e quatro corpos na rota chinesa, todos enterrados.'),
    x('They are curled up, hard to straighten. Base lets him bury them like that.', 'Estão encolhidos, difíceis de esticar. A base deixa enterrar assim.'),
  ],
  s19: [
    x('Nineteen more in one day. Smith asks whether they are the old ones, uncovered again.', 'Mais dezenove em um dia. Smith pergunta se são os antigos, descobertos de novo.'),
    x('Base thinks so: strong wind is blowing the snow away. It tells them to bury deeper.', 'A base acha que sim: o vento forte leva a neve. Manda enterrar mais fundo.'),
  ],
  s14: [
    x('Fourteen more, and the summit is still an hour or two away. The team is frightened. Base says it understands, and that they are almost there.', 'Mais catorze, e ainda falta uma hora ou duas para o cume. A equipe está assustada. A base diz que entende, e que falta pouco.'),
  ],
  s1: [
    x('At the summit there is a single body. Smith tries to cover it. The shovel hits something under the snow and will not come out. He turns round, and the body is gone.', 'No cume há um corpo só. Smith tenta cobrir. A pá bate em alguma coisa debaixo da neve e não sai mais. Ele se vira, e o corpo sumiu.'),
    x('Did it fall? He does not know. Base sends people to find out whether anyone saw something fall. I left the circle empty.', 'Caiu? Ele não sabe. A base manda gente descobrir se alguém viu alguma coisa cair. Deixei o círculo vazio.'),
  ],
  down: x('The way down', 'A descida'),
  order: x('The order is to come back by the path they have already cleared. From here on, all I have is the radio.', 'A ordem é voltar pelo caminho que já limparam. Daqui em diante, só tenho o rádio.'),
  talk: [
    [x('Patrick Edmund touched one of them. Smith and Arnold Hillary buried him.', 'Patrick Edmund encostou num deles. Smith e Arnold Hillary o enterraram.'), x('Base replies that it got the message.', 'A base responde que recebeu a mensagem.')],
    [x('The camp is torn to pieces. There are three bodies curled up in the tent. Smith thinks they are moving, and is not sure.', 'O acampamento está em pedaços. Há três corpos encolhidos dentro da barraca. Smith acha que eles se mexem, e não tem certeza.'), x('Base tells them to come down carefully. There are people waiting at Camp 5.', 'A base manda descer com cuidado. Há gente esperando no acampamento 5.')],
    [x('A crowd of them blocks the path. One reached out of the ground and grabbed Hillary. Smith says Hillary is one of them now. He ran back up.', 'Uma multidão deles fecha o caminho. Um esticou o braço para fora do chão e agarrou Hillary. Smith diz que Hillary agora é um deles. Ele correu de volta para cima.')],
  ] as Text[][],
  aloneH: x('Smith is alone', 'Smith está sozinho'),
  alone: x('He cannot go down. He cannot go back up. Hillary was carrying the supplies. Smith has one cylinder of oxygen left, and asks for help.', 'Não consegue descer. Não consegue subir de volta. Os mantimentos estavam com Hillary. Resta a Smith um cilindro de oxigênio, e ele pede ajuda.'),
  flare: x('Base tells him to clear the path with the flare gun, from a distance. To stay calm and breathe as little as he can. The rescue team has already left.', 'A base manda abrir caminho com a pistola de sinalização, de longe. Ficar calmo e respirar o mínimo que puder. O resgate já saiu.'),
  last: x('In the last message there are letters missing. They are moving, Smith says. Nobody should come to the summit, nobody should be allowed to climb. He says', 'Na última mensagem faltam letras. Eles estão se mexendo, diz Smith. Que ninguém venha ao cume, que não deixem ninguém escalar. Ele diz'),
  // the letters between brackets are under the snow
  lost: [x('that th[e] ground is n[o]t saf[e],', 'que o ch[ã]o não é s[e]guro,'), x('that the dang[e]r is the mount[a]in.', 'que o p[e]rigo é a mont[a]nha.')],
  hold: x('Base asks him to hold on. The rescue team gets there in less than two hours.', 'A base pede que ele aguente. O resgate chega em menos de duas horas.'),
  t96: x('One hour and thirty-six minutes', 'Uma hora e trinta e seis minutos'),
  came: x('That is how long the rescue team took to reach Smith’s tracker. On the way, they saw no body out of the snow.', 'Foi o tempo que o resgate levou até o rastreador de Smith. No caminho, não viu nenhum corpo fora da neve.'),
  foundH: x('What they found', 'O que encontraram'),
  found: x('Smith, dead from cold and lack of air, without the signs of someone who becomes one of them. Higher on the mountain, further down my map, the other two. Hillary had died from cold, one foot stuck between fallen rocks. Edmund had become one of them.', 'Smith, morto de frio e falta de ar, sem os sinais de quem vira um deles. Mais alto na montanha, e mais embaixo no meu mapa, os outros dois. Hillary tinha morrido de frio, com um pé preso entre pedras caídas. Edmund tinha virado um deles.'),
  saidH: x('The Foundation’s explanation', 'A explicação da Fundação'),
  said: x('Smith’s oxygen valve had been damaged on the climb, before he reached the summit. Short of air, he saw bodies that were not there. Afterwards, the Foundation changed the supply list for the next climbs.', 'A válvula do oxigênio de Smith tinha estragado na subida, antes de ele chegar ao cume. Com pouco ar, ele viu corpos que não estavam lá. Depois disso, a Fundação mudou a lista de mantimentos das próximas subidas.'),
  pencil: x('I marked in pencil where he said the path was blocked.', 'Marquei a lápis onde ele disse que o caminho fechou.'),
  art: x('Detail of the map. From the lowest place to the highest: the blocked path, in pencil, then Smith, Hillary and Edmund, and the summit.', 'Detalhe do mapa. Do lugar mais baixo ao mais alto: o caminho fechado, a lápis, depois Smith, Hillary e Edmund, e o cume.'),
  blocked: x('blocked?', 'fechado?'),
  y24: [
    x('On 25 April, on a warmer planet, the ice gave way. An avalanche took a lot of snow off the summit.', 'Em 25 de abril, com o planeta mais quente, o gelo cedeu. Uma avalanche tirou muita neve do cume.'),
    x('With less snow in the way, planes with scanners saw what was underneath. They sent me the sheet.', 'Com menos neve no caminho, aviões com scanner viram o que havia embaixo. Me mandaram a folha.'),
  ],
  scan: x('The lighter it is, the more bodies there are. My 67 points are in orange.', 'Quanto mais claro, mais corpos. Os meus 67 pontos estão em laranja.'),
  scanA: x('Scanner sheet: pale dots cover almost half of the mountain, and 67 orange points nearly vanish among them.', 'Folha do scanner: pontos claros cobrem quase metade da montanha, e 67 pontos laranja quase somem no meio deles.'),
  dug: x('Then they dug. The bodies are part of the mountain itself.', 'Depois cavaram. Os corpos são parte da própria montanha.'),
  end: x('of the mass of Everest is made of bodies, by today’s estimate.', 'da massa do Everest é feita de corpos, pela estimativa de hoje.'),
}
type L = 'en' | 'pt-BR'
const words = (t: Text, l: L) => esc(t[l]).split(' ').map((w) => `<span class="m-w">${w}</span>`).join(' ')
/** The last words as they came in: the letters in brackets are nearly gone. A screen reader gets the whole sentence. */
const snowy = (t: Text, l: L) => `<span class="sr-only">${esc(t[l].replace(/[[\]]/g, ''))} </span><span aria-hidden="true">${esc(t[l]).replace(/\[(.)\]/g, '<i>$1</i>')}</span>`
/** On a phone the route goes past the words by the margin. */
const by = '<i class="m-by" data-way></i><i class="m-by is-low" data-way></i>'
const field = (n: number, size: number, ways: [number, number][]) => `<div class="m-f" aria-hidden="true"><i class="m-d" data-dots="${n}" data-size="${size}"></i>${ways.map(([a, b]) => `<i data-way style="left:${a}%;top:${b}%"></i>`).join('')}</div>`
const leg = (n: number, size: number, t: Text[], l: L, ways: [number, number][]) => `<section class="m-leg is-${n}">
  <div class="m-t" data-arc>${by}<h2><span class="m-w">${n}</span></h2>${t.map((q) => `<p>${words(q, l)}</p>`).join('')}</div>${field(n, size, ways)}</section>`

/** The shovel, stuck in the snow over an empty circle. */
const shovel = `<svg class="m-shovel" viewBox="0 0 220 250" aria-hidden="true"><ellipse cx="96" cy="196" rx="72" ry="30" fill="#f7f3e8" stroke="#c2430e" stroke-width="4"/><ellipse cx="112" cy="199" rx="44" ry="13" fill="#9db6c8"/>
  <path d="M182 26 112 164" stroke="#5a3d22" stroke-width="12" stroke-linecap="round"/><path d="M180 26 110 164" stroke="#b98a53" stroke-width="6" stroke-linecap="round"/><path d="m162 14 42 22" stroke="#26333d" stroke-width="13" stroke-linecap="round"/>
  <path d="M96 146q22-6 40 16l-14 36H80z" fill="#4c6272"/><path d="M96 146q9-3 18 0l-18 52H80z" fill="#7d96a6"/><path d="M58 200q18-13 34-4t30-2 34 5q-10 14-48 15t-50-14z" fill="#f7f3e8"/></svg>`

/** The one cylinder that is left. */
const tank = `<svg class="r-tank" viewBox="0 0 190 330" aria-hidden="true"><ellipse cx="66" cy="312" rx="58" ry="10" fill="#d3e0e8"/><path d="M22 104q0-42 38-42t38 42v184q0 20-20 20H42q-20 0-20-20z" fill="#5b7f99"/><path d="M22 104q0-42 38-42-20 14-20 46v200q-18-2-18-20z" fill="#86a6bb"/><path d="M84 72q14 10 14 32v184q0 20-20 20 8-6 8-24V108q0-22-2-36z" fill="#38586e"/><path d="M22 136h76v9H22zm0 16h76v4H22z" fill="#f7f3e8"/>
  <path d="M49 40h22v26H49z" fill="#8b979b"/><path d="M34 26q26-12 52 0v14q-26 10-52 0z" fill="#26333d"/><path d="M71 52h18q24 0 30 30 6 34 20 60" fill="none" stroke="#26333d" stroke-width="6" stroke-linecap="round"/><path d="M118 150q22-22 48 0 12 14 10 40-2 30-34 32-32-2-34-32-2-26 10-40z" fill="#c9d8e2" stroke="#26333d" stroke-width="5" stroke-linejoin="round"/><circle cx="142" cy="192" r="11" fill="#86a6bb" stroke="#26333d" stroke-width="4"/><path d="M126 164q16-10 32 0" fill="none" stroke="#f7fafb" stroke-width="4" stroke-linecap="round"/></svg>`
/** The path he runs down, and back up. */
const back = `<svg class="r-back" viewBox="0 0 120 260" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M60 0v150c0 60-50 60-50 10 0-30 22-40 22-70" fill="none" stroke="#c2430e" stroke-width="3.400" stroke-dasharray="15 10"/></svg>`

const detail = (l: L) => {
  const lines = Array.from({ length: 15 }, (_, i) => { const y = 20 + i * 31, c = 16 + i * 4.6; return `<path d="M-6 ${y + c * 1.3}C70 ${y + c * 0.2} 110 ${y - 5 + (i % 3) * 3} 170 ${y}S290 ${y + c * 0.35} 366 ${y + c * 1.45}" stroke-width="${i % 5 === 2 ? 2 : 1}"/>` }).join('')
  const name = (x0: number, y: number, t: string) => `<text x="${x0}" y="${y}">${t}</text>`
  const cross = (a: number, b: number) => `<path d="M${a - 8} ${b - 8}l16 16m0-16-16 16" stroke="#c2430e" stroke-width="4.500" stroke-linecap="round"/>`
  return `<svg class="m-det" viewBox="0 0 360 470" role="img" aria-label="${esc(T.art[l])}"><g fill="none" stroke="#7f9db4">${lines}</g>
    <path d="M176-6C150 60 208 130 184 190s-34 90 4 142 2 70-6 96" fill="none" stroke="#f7f3e8" stroke-width="10"/><path d="M176-6C150 60 208 130 184 190s-34 90 4 142 2 70-6 96" fill="none" stroke="#c2430e" stroke-width="3.500" stroke-dasharray="15 10"/>
    <g fill="none" stroke="#4a4e52" stroke-width="2.200" stroke-linecap="round"><path d="m96 84 34-38m-14 48 48-56m-28 62 54-64m-34 68 58-68m-34 72 54-62m-30 66 40-46"/><path d="M84 74c20-40 120-56 172-20 26 22-10 56-70 58s-116-8-102-38z" stroke-dasharray="7 5"/></g>
    ${cross(190, 172)}${cross(170, 262)}${cross(196, 346)}<path d="m182 416 17 30h-34z" fill="#1f3442"/>
    <g class="m-names">${name(212, 178, 'Smith')}${name(192, 268, 'Hillary')}${name(218, 352, 'Edmund')}<g class="is-pencil">${name(l === 'en' ? 262 : 264, 54, esc(T.blocked[l]))}</g></g></svg>`
}

export const view = () => readPage({
  id: '5140',
  name: x('Everest', 'Everest'),
  hook: x('Frozen bodies on Everest that take the heat of whoever touches them. Climb along the map with the team that went up to cover them, and follow the radio to the last message.', 'Corpos congelados no Everest que tomam o calor de quem encosta. Suba pelo mapa com a equipe que foi cobrir os corpos, e acompanhe o rádio até a última mensagem.'),
  author: 'Rounderhouse',
  acs: { clear: 4, contain: 'keter', disrupt: 'ekhi', risk: 'critical', origin: 'file' },
  ours: x('The mapmaker, the drawing of the mountain, the map, the path of the route, the place of each dot, the empty circle, the pencil mark, the choice of which letters are missing and the drawing of the scanner sheet are SCPVerse creations, and so are the title and the sum of 67 dots. The messages of 2015 are told in our words.', 'A desenhista, o desenho da montanha, o mapa, o traçado da rota, o lugar de cada ponto, o círculo vazio, a marca a lápis, a escolha das letras que faltam e o desenho da folha do scanner são criação do SCPVerse, e também o título e a soma de 67 pontos. As mensagens de 2015 são contadas com as nossas palavras.'),
  left: [
    x('The radio messages of 2015, one by one, in capitals and shortened words, with every reply from base.', 'As mensagens de rádio de 2015, uma a uma, em maiúsculas e palavras encurtadas, com todas as respostas da base.'),
    x('The name of the team: Delta-14, nicknamed Winter Wonderland.', 'O nome da equipe: Delta-14, com o apelido de Winter Wonderland (Paraíso de Inverno).'),
    x('Before the summit, Smith reaches the Hillary Step, a wall of rock that shares its name with one of his two companions.', 'Antes do cume, Smith chega ao Escalão Hillary, um paredão de rocha que tem o sobrenome de um dos dois companheiros dele.'),
    x('With the shovel stuck at the summit, base tells them to use the spare one if more bodies turn up.', 'Com a pá presa no cume, a base manda usar a reserva se aparecerem mais corpos.'),
  ],
  kin: [
    { id: '169', name: x('The Leviathan', 'O Leviatã'), why: x('Islands that changed place on the map. The reason is under them too.', 'Ilhas que mudaram de lugar no mapa. O motivo também está embaixo delas.') },
    { id: '3001', name: x('Red Reality', 'Realidade Vermelha'), why: x('Dr. Scranton was also left alone with no way out, talking to a machine.', 'Dr. Scranton também ficou só e sem saída, falando para uma máquina.') },
  ],
  next: { id: '610', name: x('The Flesh that Hates', 'A Carne que Odeia'), why: x('Another place the Foundation tries to keep everybody away from.', 'Outro lugar de que a Fundação tenta manter todo mundo longe.') },
  body: (l, p) => `
    <section class="m-peak"><canvas aria-hidden="true"></canvas><div class="m-in"><i class="m-fl"></i><i class="m-fr"></i>
      <p class="m-where">${esc(T.where[l])}</p><h1 class="is-${l}">${T.h.map((w) => `<span>${esc(w[l])}</span>`).join(' ')}</h1>${T.what.map((q) => `<p>${esc(q[l]).replace(/SCP-5140/, '<span class="m-id">$&</span>')}</p>`).join('')}</div></section>
    <div class="m-map"><div class="m-relief" aria-hidden="true"></div>
      <i class="m-start" data-way></i>
      <section class="m-key"><h2>${esc(T.key[l])}</h2>
        <ul><li><i class="k-dot"></i>${esc(T.k[0][l])}</li><li><i class="k-way"></i>${esc(T.k[1][l])}</li><li><i class="k-top"></i>${esc(T.k[2][l])}</li></ul>
        <svg class="m-north" viewBox="0 0 60 96" aria-hidden="true"><path d="M30 4 50 60 30 48 10 60z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M30 4v44L10 60z" fill="currentColor"/><text x="30" y="92" text-anchor="middle">N</text></svg>
        <p>${esc(T.north[l])}</p><p>${esc(T.count[l])}</p>${p.bar}</section>
      ${leg(34, 6, T.s34, l, [[50, 0], [38, 34], [58, 66], [44, 100]])}
      ${leg(19, 6, T.s19, l, [[54, 4], [42, 50], [56, 98]])}
      ${leg(14, 4.2, T.s14, l, [[48, 2], [58, 52], [50, 98]])}
      <section class="m-leg is-1"><div class="m-t" data-arc>${by}<h2><span class="m-w">1</span></h2>${T.s1.map((q) => `<p>${words(q, l)}</p>`).join('')}</div><div class="m-f" aria-hidden="true"><i data-way style="left:90%;top:-9%"></i><i class="m-top" data-top data-way></i>${shovel}</div></section>
      <section class="m-radio"><div class="r-in"><header><h2>${esc(T.down[l])}</h2><p>${esc(T.order[l])}</p></header>
        ${T.talk.map(([a, b]) => `<div class="r-two${b ? '' : ' is-back'}"><p class="r-s">${esc(a[l])}</p>${b ? `<p class="r-b">${esc(b[l])}</p>` : back}</div>`).join('')}
        <div class="r-alone">${tank}<div><h3>${esc(T.aloneH[l])}</h3><p>${esc(T.alone[l])}</p><p class="r-b">${esc(T.flare[l])}</p></div></div>
        <div class="r-last"><p>${esc(T.last[l])}</p><p class="r-lost">${T.lost.map((q) => snowy(q, l)).join(' ')}</p></div>
        <p class="r-b is-end">${esc(T.hold[l])}</p></div></section>
      <section class="m-down">${detail(l)}<div class="m-dt"><h2>${esc(T.t96[l])}</h2><p>${esc(T.came[l])}</p>
        <div class="m-two"><div><h3>${esc(T.foundH[l])}</h3><p>${esc(T.found[l])}</p></div><div><h3>${esc(T.saidH[l])}</h3><p>${esc(T.said[l])}</p></div></div><p>${esc(T.pencil[l])}</p></div></section>
      <section class="m-24"><h2>2024</h2><div>${T.y24.map((q) => `<p>${esc(q[l])}</p>`).join('')}</div></section>
      <section class="m-scan"><canvas role="img" aria-label="${esc(T.scanA[l])}"></canvas><p>${esc(T.scan[l])}</p><p>${esc(T.dug[l])}</p><p class="m-45"><b>45%</b> <span>${esc(T.end[l])}</span></p></section>
    </div>
    <footer class="m-foot">${p.next}${p.left}<div><p>${p.credit}</p><p>${p.ours}</p><p class="m-li">${p.source}${p.licence}</p></div></footer>`,
  mount: ({ root, reduced, onEnd }) => {
    const peak = root.querySelector<HTMLElement>('.m-peak')!, map = root.querySelector<HTMLElement>('.m-map')!, box = root.querySelector<HTMLElement>('.m-relief')!, scan = root.querySelector<HTMLElement>('.m-scan')!
    let was = '', alive = true, wait = 0
    const draw = () => {
      const now = `${map.clientWidth}x${map.clientHeight}`
      if (!alive || now === was) return
      was = now
      paintPeak(peak)
      paintMap(map, box)
      paintScan(scan.querySelector('canvas')!)
    }
    void document.fonts.ready.then(() => requestAnimationFrame(draw))
    const seen = new ResizeObserver(() => { clearTimeout(wait); wait = window.setTimeout(draw, 160) })
    seen.observe(map)
    // the sheet falls on the map when the reader gets there
    if (!reduced) scan.classList.add('is-up')
    const fall = new IntersectionObserver((e) => { if (e.some((q) => q.isIntersecting)) { scan.classList.remove('is-up'); fall.disconnect() } }, { threshold: 0.12 })
    fall.observe(scan)
    onEnd(() => { alive = false; clearTimeout(wait); seen.disconnect(); fall.disconnect() })
  },
  scene: () => {
    const wind = loop('vento', 0.24)
    return { nodes: [], end: () => wind.stop(1) }
  },
})
