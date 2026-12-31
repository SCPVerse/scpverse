// S28. The same operations room in other canons of the wiki. The facts of each world come from its hub page,
// read on 24/12/2026; the log lines, labels and pictures are SCPVerse creations.
import type { Text } from '../ui/scp-page'
const t = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
type RGB = [number, number, number]

export interface Place { name: Text; where: Text; about: Text; at?: [number, number] }
export interface World {
  id: 'ours' | 'nightfall' | 'masquerade' | 'adastra'
  name: Text
  line: Text
  hub?: string
  by?: string
  globe?: { base: RGB; wall: RGB; map: RGB; glow: RGB; dark: number; bright: number; diffuse: number; marker: RGB; relays: boolean; siteK: number; scale: number; traffic: number }
  night?: { mode: 'always' | 'never' | 'real'; shade: number; dark: RGB; limb: RGB }
  sitesH?: Text
  places?: Place[]
  note?: Text
  front?: Text
  feed?: Record<'en' | 'pt-BR', string[]>
  every?: [number, number]
  found?: Text
  waiting?: Text
  stat?: [Text, Text]
  /** Y6: what is going on in the five rooms under the globe, and three stories to start with. */
  rooms?: Record<string, Text>
  first?: First[]
}
export interface First { k: string; name: string; by: string; line: Text; gore?: true }

export const worlds: World[] = [
  { id: 'ours', name: t('ours', 'o nosso'), line: t('Nobody knows about any of this.', 'Ninguém sabe de nada disso.') },
  {
    id: 'nightfall', name: t('NIGHTFALL', 'NIGHTFALL'), hub: 'https://scp-wiki.wikidot.com/nightfall-hub', by: 'MoreMuffins',
    line: t('They tried to kill a goddess and failed. The sun never came back.', 'Tentaram matar uma deusa e não conseguiram. O sol não voltou mais.'),
    globe: { base: [0.05, 0.012, 0.016], wall: [0.05, 0.012, 0.016], map: [0.95, 0.2, 0.15], glow: [0.2, 0.02, 0.02], dark: 1, bright: 11, diffuse: 0.6, marker: [1, 0.78, 0.44], relays: false, siteK: 0, scale: 1, traffic: 0 },
    night: { mode: 'always', shade: 0.1, dark: [10, 0, 3], limb: [232, 60, 48] },
    sitesH: t('What is left standing', 'O que ficou de pé'),
    places: [
      { name: t('Xerophylla', 'Xerophylla'), where: t('Kingdom. Where: not stated', 'Reino. Onde fica: não consta'), about: t('The kingdom that grew in the dark. It is ruled by thirteen people, and the badge on their guards is on fire.', 'O reino que cresceu no escuro. Quem manda são treze pessoas, e o brasão dos guardas está em chamas.') },
      { name: t('Dezmond', 'Dezmond'), where: t('Capital, by a bay', 'Capital, à beira de uma baía'), about: t('The red moon reflects off the water. People close the curtains when constables pass.', 'A lua vermelha reflete na água. As pessoas fecham a cortina quando a polícia passa.') },
      { name: t('Arcana Institute', 'Instituto Arcana'), where: t('Xerophylla', 'Xerophylla'), about: t('A school. You go in as a child and come out as a soldier.', 'Uma escola. Você entra criança e sai soldado.') },
      { name: t('Glastonbury Tor', 'Glastonbury Tor'), where: t('A hill in England', 'Uma colina na Inglaterra'), at: [51.14, -2.7], about: t('Something white runs out of two cracks in the ground. They say it comes from the goddess, and they drink it.', 'Uma coisa branca escorre de duas rachaduras no chão. Dizem que vem da deusa, e bebem.') },
      { name: t('Darkest Evropa', 'Evropa, a mais escura'), where: t('Beyond the border', 'Além da fronteira'), about: t('Where the soldiers are sent. The hub does not talk about those who came back.', 'Para onde mandam os soldados. A página do cânone não fala de quem voltou.') },
    ],
    note: t('Only Glastonbury has a place we can point to.', 'Só Glastonbury tem um lugar que dá para apontar.'),
    feed: {
      en: ['The moon has not moved', 'North tower: three candles changed', 'Someone knocked. We did not open', 'Howling, two streets away', 'The clock says it is noon', 'Bread ran out before the queue did', 'The child asked what a shadow is', 'Curtains closed on the whole street', 'Something large passed over the roof', 'Nobody counts the days any more'],
      'pt-BR': ['A lua não se mexeu', 'Torre norte: três velas trocadas', 'Bateram na porta. Não abrimos', 'Uivos, a duas ruas daqui', 'O relógio diz que é meio-dia', 'O pão acabou antes da fila', 'A criança perguntou o que é sombra', 'Cortinas fechadas na rua inteira', 'Uma coisa grande passou sobre o telhado', 'Ninguém conta mais os dias'],
    },
    every: [3400, 4200], found: t('Something woke up', 'Algo acordou'), waiting: t('Waiting for dawn', 'Esperando amanhecer'), stat: [t('Dawn', 'Amanhecer'), t('never', 'nunca')],
    rooms: {
      dispatch: t('The phone is dead. Somebody is knocking.', 'O telefone está mudo. Alguém bate à porta.'),
      cameras: t('No screens any more. One window, and one person at it.', 'Não há mais telas. Uma janela, e uma pessoa nela.'),
      shift: t('It is noon. The second shift is on.', 'É meio-dia. O segundo turno já entrou.'),
      daily: t('A murder last night. It had claws.', 'Um crime ontem à noite. Tinha garras.'),
      bench: t('It came out of the hill at Glastonbury.', 'Saiu da colina de Glastonbury.'),
    },
    first: [
      { k: 'the-tale-of-vanessa', name: 'The Tale of Vanessa, Witch of the Cemetery', by: 'MoreMuffins', line: t('A traveller hears somebody humming in a graveyard. White flowers grow on the stones.', 'Um viajante ouve alguém cantarolar num cemitério. Nas lápides crescem flores brancas.') },
      { k: 'stained-glass', name: 'Stained Glass', by: 'Fish^12', line: t('Mr. Filia finds an old man in a church, and works out what he spent his life on.', 'O senhor Filia encontra um velho numa igreja e descobre no que ele gastou a vida.') },
      { k: 'the-red-catalyst', name: 'The Red Catalyst', by: 'Marceline_Raynes', line: t('Two brothers who no longer speak sit up with their dead mother. One is a politician. One is a vampire.', 'Dois irmãos que não se falam velam a mãe. Um é político. O outro é vampiro.') },
    ],
  },
  {
    id: 'masquerade', name: t('Broken Masquerade', 'Broken Masquerade'), hub: 'https://scp-wiki.wikidot.com/broken-masquerade-hub', by: 'DrEverettMann, Cyantreuse',
    line: t('The secret leaked. Now it is on the eight o’clock news.', 'O segredo vazou. Agora passa no jornal das oito.'),
    globe: { base: [0.93, 0.96, 1], wall: [0.9, 0.925, 0.95], map: [0.1, 0.24, 0.5], glow: [0.86, 0.91, 0.97], dark: 0, bright: 9, diffuse: 1.1, marker: [0.82, 0.06, 0.12], relays: true, siteK: 1.15, scale: 1, traffic: 3 },
    night: { mode: 'never', shade: 0, dark: [255, 255, 255], limb: [255, 255, 255] },
    sitesH: t('Addresses, now public', 'Endereços, agora públicos'),
    front: t('It used to pretend to be', 'Antes fingia ser'),
    note: t('In this world the list is on the internet, and there is a queue at the door.', 'Neste mundo a lista está na internet e tem fila na porta.'),
    feed: {
      en: ['{site} opens its doors to schools on Tuesdays', 'Poll: 41% want their own anomaly', 'Minister says he “always suspected”', 'Neighbours of {site} ask for compensation', 'Task force {mtf} is trending', 'Insurers stop covering “improbable events”', 'Protest in front of {site} enters day {n}', 'Traffic: avoid the road to {site}', 'Expert explains what NOT to do if you find one', 'Weather: sunshine, with a chance of eyes'],
      'pt-BR': ['{site} abre as portas para escolas às terças', 'Pesquisa: 41% querem a própria anomalia', 'Ministro diz que “sempre desconfiou”', 'Vizinhos do {site} pedem indenização', 'Força-tarefa {mtf} é o assunto do dia', 'Seguradoras deixam de cobrir “fato improvável”', 'Protesto em frente ao {site} chega ao dia {n}', 'Trânsito: evite a estrada do {site}', 'Especialista explica o que NÃO fazer se encontrar uma', 'Tempo: sol, com chance de olhos'],
    },
    every: [1700, 1800], found: t('Breaking news', 'Última hora'), waiting: t('On air', 'No ar'), stat: [t('Who knows', 'Quem sabe'), t('everyone', 'todos')],
    rooms: {
      dispatch: t('A school is calling. They want to visit on Tuesday.', 'É uma escola. Eles querem visitar na terça.'),
      cameras: t('The wall is on television, live.', 'A parede de telas está na TV, ao vivo.'),
      shift: t('The crowd outside does not go home at night.', 'A multidão lá fora não vai embora de noite.'),
      daily: t('Families want somebody back.', 'Famílias querem alguém de volta.'),
      bench: t('Behind glass now, with a rope and a class.', 'Agora atrás do vidro, com corda e uma turma.'),
    },
    first: [
      { k: 'ripped-from-the-headlines', name: 'Ripped From the Headlines', by: 'DrEverettMann', gore: true, line: t('The day the secret gets out, a man flips through the channels. He has waited for this all his life.', 'No dia em que o segredo vaza, um homem troca de canal sem parar. Ele esperou por isso a vida toda.') },
      { k: 'six-letters-addressed', name: 'Six Letters Addressed to the SCP Foundation (and One Letter Home)', by: 'ahbonjour', line: t('A family finds its lost daughter in a newspaper photograph. The Foundation answers with a form.', 'Uma família acha a filha perdida numa foto de jornal. A Fundação responde com um formulário.') },
      { k: 'no-esteemed-deed', name: 'No Highly Esteemed Deed is Commemorated Here', by: 'stormbreath', line: t('A television crew goes down into a cave that used to be secret. The pots in it are bombs, 1,400 years old.', 'Uma equipe de TV desce numa caverna que era secreta. Os potes lá dentro são bombas de 1.400 anos.') },
    ],
  },
  {
    id: 'adastra', name: t('Ad Astra Per Aspera', 'Ad Astra Per Aspera'), hub: 'https://scp-wiki.wikidot.com/ad-astra-per-aspera-hub', by: 'NatVoltaic',
    line: t('In 2041 the last people left. The room is still on.', 'Em 2041 foram embora as últimas pessoas. A sala continua ligada.'),
    globe: { base: [0.1, 0.125, 0.16], wall: [0.015, 0.02, 0.032], map: [0.6, 0.7, 0.8], glow: [0.07, 0.1, 0.15], dark: 1, bright: 13, diffuse: 1.9, marker: [0.5, 0.58, 0.66], relays: false, siteK: 0, scale: 0.62, traffic: 0 },
    night: { mode: 'real', shade: 0.3, dark: [2, 4, 8], limb: [150, 185, 220] },
    sitesH: t('Where everyone went', 'Para onde foi todo mundo'),
    places: [
      { name: t('Moon', 'Lua'), where: t('New Seoul', 'Nova Seul'), about: t('A country, Luna Korea, with its capital inside a lava tunnel. The Foundation is forbidden to operate there.', 'Um país, a Coreia Lunar, com a capital dentro de um túnel de lava. A Fundação é proibida de atuar lá.') },
      { name: t('Mars', 'Marte'), where: t('Megacities on the coast', 'Megacidades no litoral'), about: t('It has a sea again. It was the first stop and it was going to be the new Earth. It became the place for those who cannot pay for another.', 'Voltou a ter mar. Foi a primeira parada e ia ser a nova Terra. Virou o lugar de quem não pode pagar outro.') },
      { name: t('Venus', 'Vênus'), where: t('Cities in the clouds', 'Cidades nas nuvens'), about: t('Hotels floating in the atmosphere. Very expensive.', 'Hotéis flutuando na atmosfera. Muito caros.') },
      { name: t('Callisto', 'Calisto'), where: t('Moon of Jupiter', 'Lua de Júpiter'), about: t('The ones who live there are not from here. They arrived in ships, after losing their own planet.', 'Quem mora lá não é daqui. Chegou em naves, depois de perder o próprio planeta.') },
      { name: t('Neptune', 'Netuno'), where: t('Foundation only', 'Só a Fundação'), about: t('Nobody may live past Uranus. This is where the ships leave from, and what they do out there is not published.', 'Ninguém pode morar depois de Urano. É de lá que saem as naves, e o que elas fazem lá fora não é publicado.') },
    ],
    note: t('Earth: nobody. The Sites were switched off.', 'Terra: ninguém. Os Sites foram desligados.'),
    feed: {
      en: ['No answer', 'No answer', 'Wind', 'A door is banging somewhere in the building', 'Traffic lights still changing in 114 cities', 'Message queued. Recipient: none', 'A dog walked past camera 3', 'No answer'],
      'pt-BR': ['Sem resposta', 'Sem resposta', 'Vento', 'Uma porta está batendo em algum lugar do prédio', 'Semáforos ainda trocando em 114 cidades', 'Mensagem na fila. Destinatário: nenhum', 'Um cachorro passou pela câmera 3', 'Sem resposta'],
    },
    every: [6500, 5000], found: t('Signal, and nobody to answer', 'Sinal, e ninguém para atender'), waiting: t('Nobody listening', 'Ninguém escutando'), stat: [t('People on Earth', 'Pessoas na Terra'), t('0', '0')],
    rooms: {
      dispatch: t('It rang once. There is nobody left on Earth to call you.', 'Tocou uma vez. Não sobrou ninguém na Terra para ligar.'),
      cameras: t('Camera 3 is still on. A dog walks past.', 'A câmera 3 continua ligada. Passa um cachorro.'),
      shift: t('Somebody left one light on.', 'Alguém deixou uma luz acesa.'),
      daily: t('The last case, still sealed.', 'O último caso, ainda lacrado.'),
      bench: t('The plant came in by the window.', 'A planta entrou pela janela.'),
    },
    first: [
      { k: 'scp-4774', name: 'SCP-4774, The Ninth Planet', by: 'MaliceAforethought', line: t('There may be one more planet. Finding out, either way, is forbidden.', 'Talvez exista mais um planeta. É proibido descobrir se sim ou se não.') },
      { k: 'scp-3841', name: 'SCP-3841, Death & Rebirth', by: 'NatVoltaic', line: t('A dead world twelve light-years away. One skeleton lies across two of its continents.', 'Um mundo morto a doze anos-luz. Um esqueleto só ocupa dois continentes dele.') },
      { k: '25-12-2047', name: '25/12/2047', by: 'NatVoltaic', line: t('Two miners reach an asteroid near Uranus. It is Christmas Day, and one of them is not in the mood.', 'Dois mineradores chegam a um asteroide perto de Urano. É Natal, e um deles não está para festa.') },
    ],
  },
]

const KEY = 'scpverse.world'
/** Which world this visit is in. It lasts until the tab closes. */
export function world(): World {
  const q = new URLSearchParams(location.search).get('world')
  let id: string | null = q
  try { id = sessionStorage.getItem(KEY) ?? q } catch { /* private mode */ }
  return worlds.find((w) => w.id === id) ?? worlds[0]
}
export function setWorld(id: World['id']): void {
  try { sessionStorage.setItem(KEY, id) } catch { /* private mode */ }
}
