// R17: "Where do you know it from?" For whoever comes from a game, a video or a film. What you bring goes on the belt of the
// checkpoint, the scanner looks inside, and out come the files you have probably met already, with what the original text says.
// Every line about a file was checked in the article, and every line about a game, a film or a book in a public source, on
// 28/12/2026. The drawings are ours; nothing here copies the look of any game, film or channel.
import '../styles/known.css'
import { sfx } from '../audio/samples'
import type { Lang } from '../i18n'
import type { View } from '../router'
import { reducedMotion } from '../ui/calm'
import { icons } from '../ui/icons'
import { room, tr as x } from '../ui/room'
import { start } from '../ui/sides'
import type { Text } from '../ui/scp-page'

const T = {
  title: x('Where do you know it from?', 'De onde você conhece?'),
  lead: x('Games, videos and films show one side of the SCPs. The original text almost always has something else. Put what you brought on the belt.', 'Jogos, vídeos e filmes mostram um lado dos SCPs. O texto original quase sempre tem outra coisa. Ponha na esteira o que você trouxe.'),
  ask: x('What did you bring?', 'O que você trouxe?'),
  go: x('Open SCP-{n}', 'Abrir o SCP-{n}'),
  end: x('Did you come with nothing?', 'Veio sem nada?'),
  endP: x('You can come in too. Start with what the Foundation is, or go straight to the shelves.', 'Pode entrar também. Comece pelo que é a Fundação ou vá direto às estantes.'),
  f: x('What the Foundation is', 'O que é a Fundação'), fp: x('One short page', 'Uma página curta'),
  s: x('Look for a file', 'Procurar uma ficha'), sp: x('By number, by name or by what it does', 'Por número, por nome ou pelo que ela faz'),
  by: x('SCP-173 is by Moto42; SCP-914 by Dr Gears; SCP-079 by an unknown author; SCP-3008 by Mortos; SCP-999 by ProfSnider; SCP-049 by Gabriel Jade, rewritten by djkaktus and Gabriel Jade; SCP-682 by Dr Gears and Epic Phail Spy; SCP-096 by Dr Dan; SCP-055 by qntm and CptBellman; SCP-087 by Zaeyde. All of them come from the SCP Wiki, under CC BY-SA 3.0. The drawings and the summaries are an SCPVerse creation, under the same licence. We have no link with the games, the films or the book mentioned here.', 'O SCP-173 é de Moto42; o SCP-914, de Dr Gears; o SCP-079, de autoria desconhecida; o SCP-3008, de Mortos; o SCP-999, de ProfSnider; o SCP-049, de Gabriel Jade, com reescrita de djkaktus e Gabriel Jade; o SCP-682, de Dr Gears e Epic Phail Spy; o SCP-096, de Dr Dan; o SCP-055, de qntm e CptBellman; o SCP-087, de Zaeyde. Todos vêm da SCP Wiki, sob CC BY-SA 3.0. Os desenhos e os resumos são criação do SCPVerse, sob a mesma licença. Não temos ligação com os jogos, os filmes nem o livro citados aqui.'),
}
type Key = 'game' | 'video' | 'film'
interface Found { id: string; name: Text; /** Where people met it. Without it, the text of the file speaks alone. */ met?: Text; file: Text }
interface Tray { key: Key; label: Text; h: Text; p: Text; found: Found[]; note?: Text }

/* The scanner: every shape is a flat, see-through colour, and where two of them cross the picture gets darker, as in the real
   thing. o: soft things, b: metal, g: in between. */
const pic = (body: string) => `<svg viewBox="0 0 520 340" aria-hidden="true"><g class="kx">${body}</g></svg>`
const person = (a: number, b: number, s = 1, eye = 0) => `<g transform="translate(${a} ${b}) scale(${s})"><circle class="o" cy="-112" r="20"/><path class="o" d="M-26-86h52l8 62h-14l-4 64h-34l-4-64h-14z"/>${eye ? `<path class="e" d="M${eye * 14}-114L${eye * 150}-134v56z"/>` : ''}</g>`
const DRAW: Record<string, string> = {
  // the cell seen from the side: the statue against the wall, two who watch and one who cleans
  '173': pic(`<path class="b" d="M20 24h480v14H20zM20 306h480v14H20zM20 24h14v296H20zM486 24h14v120h-14z"/><path class="g" d="M70 306l8-108q-26-20-12-62 12-40 46-36 36 4 36 42 0 34-20 52l12 112z"/><circle class="b" cx="92" cy="132" r="9"/><circle class="b" cx="122" cy="132" r="9"/><path class="b" d="M104 160h8v146h-8z"/>${person(300, 266, 1, -1)}${person(448, 266, 1, -1)}<g transform="translate(212 266)"><circle class="o" cx="-8" cy="-92" r="20"/><path class="o" d="M-20-72l42 8 12 60-10 44H-10l-4-50z"/><path class="b" d="M4-52l-46 84 7 4 46-84z"/><path class="g" d="M-62 28h40v12h-40z"/></g>`),
  // an old computer and its television, with everything inside showing
  '079': pic(`<path class="g" d="M130 26h250v178H130z"/><path class="b" d="M152 46h170v136H152z"/><path class="o" d="M322 100l-74 14 74 14zM236 86h20v56h-20z"/><circle class="b" cx="352" cy="70" r="11"/><circle class="b" cx="352" cy="104" r="11"/><path class="g" d="M66 238h390l30 78H36z"/>${Array.from({ length: 26 }, (_, i) => `<path class="b" d="M${96 + (i % 13) * 25} ${254 + Math.floor(i / 13) * 22}h17v13h-17z"/>`).join('')}<path class="b" d="M250 204h14v36h-14z"/><path class="e" d="M176 72h84v8h-84zM176 150h54v8h-54z"/>`),
  // a watch goes in, its parts come out
  '914': pic(`${[[196, 172, 74, 16], [296, 116, 50, 12], [306, 226, 58, 14]].map(([a, b, r, n]) => `<g transform="translate(${a} ${b})"><circle class="b" r="${r}"/><circle class="b" r="${r * 0.6}"/>${Array.from({ length: n }, (_, i) => `<path class="b" transform="rotate(${(360 / n) * i})" d="M-7-${r + 12}h14v16h-14z"/>`).join('')}</g>`).join('')}<path class="g" d="M14 90h72v164H14zM434 90h72v164h-72z"/><path class="b" d="M86 164h36v14H86zM364 164h70v14h-70z"/><g transform="translate(50 172)"><path class="o" d="M-11-62h22v124h-22z"/><circle class="b" r="24"/><circle class="e" r="16"/></g><g transform="translate(470 172)"><circle class="b" cx="-14" cy="-52" r="13"/><circle class="b" cx="16" cy="-26" r="8"/><path class="o" d="M-24-4l40-12 4 14-40 12z"/><circle class="b" cx="12" cy="30" r="10"/><path class="b" d="M-24 44h22v6h-22zM-4 58h26v6h-26z"/></g>`),
  // a town with a wall of shelves, and tall ones outside
  '3008': pic(`<path class="b" d="M0 306h520v14H0z"/><path class="g" d="M130 180h270v126H130z"/><path class="b" d="M130 118h12v188h-12zM388 118h12v188h-12zM130 160h60v8h-60zM130 206h60v8h-60zM340 160h60v8h-60zM340 206h60v8h-60z"/><path class="o" d="M142 132h40v28h-40zM348 140h32v20h-32zM146 178h30v28h-30zM348 178h36v28h-36z"/><path class="o" d="M212 250h96v22h-96zM212 232h26v18h-26z"/><path class="b" d="M212 272h8v34h-8zM300 272h8v34h-8zM262 92h6v66h-6z"/><path class="e" d="M212 92h106v36H212z"/>${person(238, 286, 0.5)}${person(330, 286, 0.5)}<g transform="translate(58 306)"><ellipse class="o" cy="-216" rx="15" ry="24"/><path class="o" d="M-22-190h44l22 96-10 4-22-60v150H-12v-150l-22 60-10-4z"/></g><g transform="translate(464 306)"><ellipse class="o" cy="-128" rx="18" ry="16"/><path class="o" d="M-34-110h68l12 84-12 2-10-40v64h-48v-64l-10 40-12-2z"/></g>`),
  // the slime between a shot and a person
  '999': pic(`<path class="b" d="M0 306h520v14H0z"/>${person(424, 262, 1.1)}<path class="o" d="M172 306q-24-56 22-74-8-70 48-84 60-14 78 44 46 8 34 60 10 30-12 54z"/><circle class="b" cx="246" cy="204" r="8"/><circle class="b" cx="290" cy="202" r="8"/><path class="b" d="M250 226q20 26 42-2-20 12-42 2z"/><path class="g" d="M212 262h22l8 12-8 12h-22zM276 258a13 13 0 1 0 .1 0z"/><path class="b" d="M82 176h34q20 0 20 11t-20 11H82z"/><path class="e" d="M8 180h64v4H8zM22 192h50v4H22z"/>`),
  // mask and coat: under them, bones, and no skin of its own
  '049': pic(`<path class="g" d="M260 26q62 0 66 66 0 26-14 44l58 34 34 150H116l34-150 58-34q-14-18-14-44 4-66 66-66z"/><path class="o" d="M208 84q50-26 102 0l-14 30-86 58q-14-40-2-88z"/><circle class="b" cx="240" cy="92" r="13"/><circle class="b" cx="284" cy="92" r="13"/><path class="b" d="M253 142h14v170h-14z"/>${[0, 1, 2, 3, 4].map((i) => `<path class="b" d="M${196 - i * 3} ${186 + i * 24}q64-18 ${128 + i * 6} 0v7q-64-16-${128 + i * 6} 0z"/>`).join('')}<path class="g" d="M312 168l112 26v18l-104-14z"/><path class="o" d="M424 194l34 6v8l-34 4z"/>${person(484, 272)}`),
  // the reptile in its bath of acid
  '682': pic(`<path class="b" d="M20 60h16v246H20zM484 60h16v246h-16zM20 306h480v14H20z"/><path class="g" d="M36 112h448v194H36z"/><path class="o" d="M58 214q40-56 118-46 62-40 150-14 42 12 66 6l66-24q22 16 8 40l-50 28 44 18q-8 24-40 22l-62-18-18 60h-30l-6-40-92 6-10 40h-32l-6-54q-56-4-106-24z"/><path class="b" d="M96 206q90-26 270-22v8q-170-4-268 22z"/>${Array.from({ length: 9 }, (_, i) => `<path class="b" d="M${150 + i * 23} 190l6 46h-6l-8-44z"/>`).join('')}<circle class="b" cx="424" cy="164" r="8"/>${[[80, 140, 9], [230, 130, 6], [330, 138, 10], [452, 262, 8], [140, 280, 7]].map(([a, b, r]) => `<circle class="e" cx="${a}" cy="${b}" r="${r}"/>`).join('')}`),
  // a steel cube, and somebody inside with the face covered
  '096': pic(`<path class="b" d="M110 20h300v16H110zM110 304h300v16H110zM110 20h16v300h-16zM394 20h16v300h-16z"/><path class="g" d="M126 36h268v268H126z"/><g transform="translate(262 304)"><ellipse class="o" cy="-196" rx="24" ry="30"/><path class="o" d="M-26-166h52l10 82H20L16 0H4l-4-70L-4 0h-12l-4-84h-16z"/><path class="l" d="M-20-158L-62-104-8-192M20-158l42 54L8-192"/><path class="b" d="M-3-164h6v78h-6z"/></g><path class="e" d="M126 288h268v6H126z"/><path class="b" d="M20 60h58v74H20z"/><path class="o" d="M30 70h38v44H30z"/>`),
  // the box is empty on the plate; only a note about what it is not
  '055': pic(`<path class="b" d="M90 40h340v14H90zM90 286h340v14H90zM90 40h14v260H90zM416 40h14v260h-14z"/><path class="g" d="M120 70h280v200H120z"/><path class="w" d="M188 108l72-20 84 34 16 76-64 48-92-8-34-62z"/><g transform="translate(344 214)"><path class="o" d="M-46-46h92v92h-92z"/><circle class="n" r="26"/><path class="b" d="M-36 28L28-36l8 8-64 64z"/></g>`),
  // flights of stairs, a torch, and a face lower down
  '087': pic(`${[0, 1, 2].map((k) => Array.from({ length: 13 }, (_, i) => `<path class="b" d="M${k % 2 ? 400 - i * 22 : 114 + i * 22} ${20 + k * 104 + i * 8}h22v${6 + (12 - i) * 0.5}h-22z"/>`).join('')).join('')}<path class="g" d="M20 16h94v12H20zM400 120h100v12H400zM20 224h94v12H20z"/><g transform="translate(300 78) scale(.62)"><circle class="o" cy="-84" r="18"/><path class="o" d="M-20-62h40l6 50-8 40h-32l-8-40z"/><path class="b" d="M18-44h30v10H18z"/></g><path class="e" d="M330 50l150 30v52z"/><g transform="translate(112 296)"><ellipse class="o" rx="26" ry="33"/><circle class="b" cx="-10" cy="-6" r="6"/><circle class="b" cx="10" cy="-6" r="6"/></g>`),
}
const ICON: Record<Key, string> = {
  game: '<svg viewBox="0 0 200 120" aria-hidden="true"><path d="M58 26h84q38 0 46 48 4 34-20 34-14 0-26-24H58q-12 24-26 24-24 0-20-34 8-48 46-48z" fill="#f08a24"/><path d="M44 46h12v12h12v12H56v12H44V70H32V58h12z" fill="#16283a"/><circle cx="142" cy="52" r="8" fill="#16283a"/><circle cx="160" cy="66" r="8" fill="#16283a"/><circle cx="124" cy="66" r="8" fill="#16283a"/><circle cx="142" cy="80" r="8" fill="#16283a"/></svg>',
  video: '<svg viewBox="0 0 200 120" aria-hidden="true"><rect x="14" y="20" width="172" height="88" rx="12" fill="#2b6fb3"/><rect x="26" y="30" width="148" height="68" fill="#eaf3f6"/><path d="M86 44v40l34-20z" fill="#16283a"/></svg>',
  film: '<svg viewBox="0 0 200 120" aria-hidden="true"><path d="M100 14h78v94h-78z" fill="#a3321f"/><path d="M108 14h8v94h-8z" fill="#7a2114"/><path d="M126 34h40v8h-40zM126 50h28v8h-28z" fill="#ffe9c8"/><circle cx="66" cy="64" r="44" fill="#3f8f64"/><circle cx="66" cy="64" r="8" fill="#eaf3f6"/><circle cx="66" cy="38" r="11" fill="#eaf3f6"/><circle cx="66" cy="90" r="11" fill="#eaf3f6"/><circle cx="40" cy="64" r="11" fill="#eaf3f6"/><circle cx="92" cy="64" r="11" fill="#eaf3f6"/></svg>',
}
const TRAYS: Tray[] = [
  {
    key: 'game', label: x('A game', 'Um jogo'),
    h: x('You came from a game', 'Você veio de um jogo'), p: x('In a game something has to run after you. In the file, somebody has to clean the cell.', 'No jogo, alguma coisa precisa correr atrás de você. Na ficha, alguém precisa limpar a cela.'),
    found: [
      { id: '173', name: x('The statue', 'A estátua'), met: x('In Containment Breach, you blink and it comes at you down the corridor.', 'Em Containment Breach, você pisca e ela avança pelo corredor.'), file: x('In the file it stays locked in, and somebody has to clean the floor of the cell every two weeks. At least three people go in, two of them never take their eyes off it, and whoever is about to blink says so first.', 'Na ficha, ela fica trancada, e a cada duas semanas alguém precisa limpar o chão da cela. Entram pelo menos três pessoas, duas não tiram os olhos dela, e quem vai piscar avisa antes.') },
      { id: '079', name: x('The old computer', 'O computador velho'), met: x('In the same game, it is given control of almost the whole building and lets the others out.', 'No mesmo jogo, ele ganha o controle de quase todo o prédio e solta os outros.'), file: x('In the file it is a home computer from 1978, wired to a black and white television, and its memory lasts about a day and a half. It forgot the 43 minutes it spent with SCP-682, but it kept the name and often asks to talk to him again.', 'Na ficha, é um computador caseiro de 1978, ligado a uma TV preto e branco, com memória para mais ou menos um dia e meio. Ele esqueceu os 43 minutos que passou com o SCP-682, mas guardou o nome e vive pedindo para falar com ele de novo.') },
      { id: '914', name: x('The clockwork machine', 'A máquina de engrenagens'), met: x('In Containment Breach Multiplayer, it turns your access card into a better one.', 'Em Containment Breach Multiplayer, ela troca o seu cartão de acesso por um melhor.'), file: x('In the file, making things better is only part of what its five settings do: a wristwatch came out in pieces, and a white mouse came out brown. For now, nothing alive may go in.', 'Na ficha, melhorar é só uma parte das cinco posições do botão: um relógio de pulso saiu desmontado, e um camundongo branco saiu marrom. Por enquanto, nada vivo pode entrar.') },
      { id: '3008', name: x('The endless store', 'A loja sem fim'), met: x('In 3008, on Roblox, you gather supplies by day and try to get through the night.', 'Em 3008, do Roblox, você junta mantimentos de dia e tenta passar a noite.'), file: x('In the file, a man lost in there writes a diary about towns with walls of furniture, where people help one another. The staff have no faces, and when they attack they politely repeat that the store is closed.', 'Na ficha, um homem perdido lá dentro escreve num diário sobre cidades com muros de móveis, onde as pessoas se ajudam. Os funcionários não têm rosto e, quando atacam, repetem com educação que a loja está fechada.') },
    ],
  },
  {
    key: 'video', label: x('A video', 'Um vídeo'),
    h: x('You came from a video', 'Você veio de um vídeo'), p: x('There are many videos about these three. This is what their files say.', 'Existem muitos vídeos sobre estes três. Isto é o que está nas fichas deles.'),
    found: [
      { id: '999', name: x('The orange slime', 'A gosma laranja'), file: x('It looks for whoever is sad or hurt, and it once jumped in front of a bullet to save a person. It even made SCP-682 laugh, but the test ended badly: 682 got out and killed people, while 999 carried the others to safety.', 'Ele procura quem está triste ou machucado, e uma vez pulou na frente de uma bala para salvar uma pessoa. Fez até o SCP-682 rir, mas o teste acabou mal: o 682 fugiu e matou gente, enquanto o 999 levava os outros para um lugar seguro.') },
      { id: '049', name: x('The plague doctor', 'O médico da peste'), file: x('The mask and the coat grew out of his body, and he is polite, talks a lot and kills with a touch. He killed Dr. Hamm, who had been interviewing him for months, and insists that he cured him of a disease the file never explains.', 'A máscara e a roupa cresceram do corpo dele, e ele é educado, fala bastante e mata com um toque. Matou o Dr. Hamm, que o entrevistava havia meses, e insiste que o curou de uma doença que a ficha nunca explica.') },
      { id: '682', name: x('The reptile that hates everything', 'O réptil que odeia tudo'), file: x('The order in the file is to destroy it as soon as possible, but nothing has managed to, so it is kept in acid and the staff are forbidden to speak to it. When they ask why it killed some farmers, it answers that they were disgusting.', 'A ordem na ficha é destruir o quanto antes, mas nada conseguiu, então ele fica mergulhado em ácido e a equipe é proibida de falar com ele. Quando perguntam por que matou uns fazendeiros, ele responde que eram nojentos.') },
    ],
  },
  {
    key: 'film', label: x('A film, or somewhere else', 'Um filme ou outro lugar'),
    h: x('You came from somewhere else', 'Você veio de outro lugar'), p: x('A short film, a book in a shop, or a staircase somebody told you about.', 'Um curta, um livro na loja ou uma escada de que alguém falou.'),
    found: [
      { id: '096', name: x('The shy one', 'O tímido'), met: x('In the short film 096, from 2020, he has already escaped, and the doctor in charge of containing him has to explain himself.', 'No curta 096, de 2020, ele já fugiu, e o doutor que cuidava da contenção precisa se explicar.'), file: x('In the file he is quiet until somebody sees his face, even in a photo. Then he covers it with his hands, screams and cries for a minute or two, and only after that runs to find that person.', 'Na ficha, ele é calmo até alguém ver o rosto dele, mesmo numa foto. Aí ele cobre o rosto com as mãos, grita e chora por um ou dois minutos, e só depois corre atrás da pessoa.') },
      { id: '055', name: x('The one you forget', 'O que você esquece'), met: x('The book There Is No Antimemetics Division, by qntm, grew out of this file. In the 2025 edition the Foundation has another name.', 'O livro There Is No Antimemetics Division, de qntm, nasceu desta ficha. Na edição de 2025, a Fundação tem outro nome.'), file: x('You can look at it, draw it and photograph it, and soon after it is gone from your head. The team found a way round it: they can remember what it is not, and it is not round.', 'Dá para olhar, desenhar e fotografar, e logo depois ele some da cabeça. A equipe achou uma saída: dá para lembrar o que ele não é, e ele não é redondo.') },
      { id: '087', name: x('The staircase', 'A escada'), met: x('Maybe somebody told you about a staircase that never ends.', 'Talvez alguém tenha falado com você de uma escada que não acaba.'), file: x('In the file it has no light and sits behind a door made to look like a cleaning cupboard, and a child asks for help from below. In four descents, the voice never got any closer, and the report of the last one was erased.', 'Na ficha, ela não tem luz e fica atrás de uma porta disfarçada de armário de limpeza, e uma criança pede ajuda lá embaixo. Em quatro descidas, a voz nunca ficou mais perto, e o relatório da última foi apagado.') },
    ],
    note: x('In September 2026 the studio Neon announced a film with several stories set in the world of the SCP Foundation, planned for 2027.', 'Em setembro de 2026, o estúdio Neon anunciou um filme com várias histórias no mundo da Fundação SCP, previsto para 2027.'),
  },
]
/** What was put on the belt. It outlives a change of language, and is still there for whoever comes back from a file. */
let brought: Key | '' = ''

const result = (t: Tray, L: Lang) => `<h2 id="knw-r" tabindex="-1">${t.h[L]}</h2><p class="knw-rp">${t.p[L]}</p>
  <ol class="knw-l">${t.found.map((f) => `<li class="knw-f"><div class="knw-x">${DRAW[f.id]}</div><div class="knw-d"><h3><small>SCP-${f.id}</small>${f.name[L]}</h3>${f.met ? `<p class="knw-m">${f.met[L]}</p>` : ''}<p>${f.file[L]}</p><p><a href="/scp/${f.id}">${T.go[L].replace('{n}', f.id)}${icons.arrow}</a></p></div></li>`).join('')}</ol>${t.note ? `<p class="knw-n">${t.note[L]}</p>` : ''}`

export const knownView = (): View => room('knw', T.title, (main, L, end) => {
  main.innerHTML = `<section class="knw-1">${start(L, 'known')}<div class="knw-t"><h1>${T.title[L]}</h1><p>${T.lead[L]}</p></div>
    <div class="knw-c"><div class="knw-g" role="group" aria-label="${T.ask[L]}">${TRAYS.map((t) => `<button type="button" class="knw-b" data-k="${t.key}" aria-pressed="false"><span class="knw-i">${ICON[t.key]}</span><span class="knw-w">${t.label[L]}</span></button>`).join('')}</div>
      <div class="knw-s" aria-hidden="true"><i></i><b></b></div><div class="knw-e" aria-hidden="true"></div></div></section>
    <section class="knw-2" aria-labelledby="knw-r" hidden></section>
    <section class="knw-3"><div><h2>${T.end[L]}</h2><p>${T.endP[L]}</p></div><ul><li><a href="/foundation"><b>${T.f[L]}</b><span>${T.fp[L]}</span></a></li><li><a href="/files"><b>${T.s[L]}</b><span>${T.sp[L]}</span></a></li></ul><p class="knw-by">${T.by[L]}</p></section>`
  const out = main.querySelector<HTMLElement>('.knw-2')!
  const trays = [...main.querySelectorAll<HTMLButtonElement>('.knw-b')]
  const scanner = main.querySelector<HTMLElement>('.knw-s')!
  let wait = 0
  const show = () => {
    const t = TRAYS.find((k) => k.key === brought)
    trays.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === brought)))
    out.hidden = !t
    if (t) out.innerHTML = result(t, L)
  }
  const arrive = () => {
    show()
    main.querySelector<HTMLElement>('#knw-r')!.focus({ preventScroll: true })
    out.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }
  trays.forEach((b) => b.addEventListener('click', () => {
    brought = b.dataset.k as Key
    clearTimeout(wait)
    trays.forEach((k) => { k.setAttribute('aria-pressed', String(k === b)); k.getAnimations({ subtree: true }).forEach((a) => a.cancel()) })
    if (reducedMotion()) return arrive()
    // the tray rides into the scanner, the lamp comes on, and the picture is ready
    sfx('papel')
    const thing = b.querySelector<HTMLElement>('.knw-i')!
    const [p, q] = [thing.getBoundingClientRect(), scanner.getBoundingClientRect()]
    thing.animate([{ transform: 'none' }, { transform: `translate(${q.left + q.width / 2 - p.left - p.width / 2}px, ${q.top + q.height * 0.62 - p.top - p.height / 2}px) scale(.8)` }], { duration: 620, easing: 'cubic-bezier(.5,0,.4,1)' })
    scanner.classList.add('is-on')
    wait = window.setTimeout(() => { scanner.classList.remove('is-on'); arrive() }, 760)
  }))
  end(() => clearTimeout(wait))
  show()
})
