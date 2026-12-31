// The class of a file, drawn, with only what the file itself uses (the owner's rule since 26/12/2026):
//   the whole bar    clearance, containment, disruption and risk are in the file   (SCP-4999, SCP-3355)
//   one class        the file gives an object class. How far the thing reaches and what it does to whoever is near come
//                    below it in plain words (`why`), with no class name and no number
//   no class         the file gives none (SCP-048): one line with what it says, and no bar
//   its own system   the file uses other labels (SCP-1296, SCP-1867, SCP-2602): they are shown as they are written, with no
//                    icon and nothing of ours beside them
// An axis nobody can tell is left out: the bar never says that something is missing.
// The values are in src/data/acs.ts; src/ui/acs-of.ts hands them to the pages.
// The icons are Woedenaz's (CC BY-SA 3.0, src/data/insignias.ts). The drawing around them is ours.
// The rule that lets one drawing sit on any page: an official colour is only ever a field. Letters and lines use the
// page's own ink (currentColor), so the yellow never has to be read against paper.
// What each class means was checked in the wiki's guide to the system and in its page on object classes.
import { pageAt } from '../address'
import './acs-bar.css'
import { DISRUPTION, RISK, svgOf } from '../data/insignias'
import type { Lang } from '../i18n'
import { reducedMotion } from './calm'

export type Text = Record<Lang, string>
export type Contain = 'safe' | 'euclid' | 'keter' | 'neutralized' | 'thaumiel' | 'apollyon' | 'archon' | 'cernunnos' | 'ticonderoga' | 'decommissioned' | 'uncontained' | 'pending' | 'explained'
/** A containment class that is not in the system, with the file's own word. It has no icon, and none is made up for it. */
export interface Named { name: Text; say: Text; /** The file gives no class at all: `name` is what is written in its place. */ none?: true }
export type Disrupt = (typeof DISRUPTION)[number]
export type Risk = (typeof RISK)[number]
export interface AcsSpec {
  id: string
  /** Clearance, 1 to 6, only when the file gives it. */
  clear?: 1 | 2 | 3 | 4 | 5 | 6
  contain: Contain | Named
  /** The second class of a file that has two. */
  second?: Contain
  /** The class the file crossed out. */
  struck?: Contain
  disrupt?: Disrupt
  risk?: Risk
  /** 'ours': the file has no disruption or risk. Values written here are never drawn: the page only shows the reasons. */
  origin: 'file' | 'ours'
}
/** One labelled line of a file that does not use this system. */
export interface Field { name: Text; value: Text; hue?: 'green' }
/** A line of src/data/acs.ts: the classes, and in plain words how far it reaches (disrupt) and what it does to whoever is near (risk). */
export type AcsEntry = AcsSpec & { why?: { disrupt?: Text; risk?: Text }; fields?: Field[] }
type Axis = 'clear' | 'contain' | 'disrupt' | 'risk'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const HUE = ['green', 'blue', 'yellow', 'orange', 'red'] as const
/** How much work it takes to hold it: rings on the seal, out of three. The other classes are outside this measure. */
const WORK: Partial<Record<Contain, number>> = { safe: 1, euclid: 2, keter: 3 }
const hueOf = (c: Contain | Named) => (c === 'safe' ? 'green' : c === 'euclid' ? 'yellow' : c === 'keter' ? 'red' : 'grey')
const name = (id: string) => id[0].toUpperCase() + id.slice(1)
/** The word for a containment class, as it is written on the page. */
export const called = (c: Contain | Named, lang: Lang) => (typeof c === 'object' ? c.name[lang] : name(c))
const work = (c: Contain | Named) => (typeof c === 'object' ? 0 : WORK[c] ?? 0)

/** The classes that have a line of their own among the words of the Foundation (src/data/words.ts). */
const WORDS = ['safe', 'euclid', 'keter', 'thaumiel', 'apollyon']
const wordLink = (c: Contain | Named, lang: Lang) => (typeof c === 'string' && WORDS.includes(c) ? `<p class="acx-go"><a href="/words#${c}">${lang === 'en' ? `What ${name(c)} means` : `O que quer dizer ${name(c)}`}</a></p>` : '')

const L = {
  region: x('Classes of SCP-{id}', 'Classes do SCP-{id}'),
  clear: x('Clearance', 'Acesso'),
  contain: x('Containment', 'Contenção'),
  disrupt: x('Disruption', 'Perturbação'),
  risk: x('Risk', 'Risco'),
  one: x('Object class', 'Classe do objeto'),
  level: x('Level', 'Nível'),
  was: x('Crossed out in the file: ', 'Riscado na ficha: '),
  struck: x('The file used to say {old}. The Foundation crossed that out and wrote {now} next to it.', 'A ficha dizia {old}. A Fundação riscou e escreveu {now} ao lado.'),
  hint: x('Touch any part to read what it measures.', 'Toque em uma parte para ler o que ela mede.'),
}
/** Below the class, in plain words. */
const PLAIN = {
  clear: x('Who has access', 'Quem tem acesso'),
  level: x('Only level {n} and above.', 'Só quem tem nível {n} ou acima.'),
  top: x('Only level 5, the highest.', 'Só o nível 5, o mais alto.'),
  disrupt: x('How far it reaches', 'Até onde chega'),
  risk: x('For whoever is near', 'Para quem está perto'),
}
/** Files whose own words about access are not "this level and above". */
const ACCESS: Record<string, Text> = {
  '1689': x('Only level 3 and above, and the kitchen staff.', 'Só quem tem nível 3 ou acima, e a equipe da cozinha.'),
  '2000': x('Only whoever has the permission made for this file. An ordinary level 4 is not enough.', 'Só quem tem a autorização feita para esta ficha. O nível 4 comum não basta.'),
}
/** The classes that may be drawn: the ones the file itself uses. */
const real = <T extends AcsSpec>(s: T): T => (s.origin === 'ours' ? { ...s, disrupt: undefined, risk: undefined } : s)

const CONTAIN: Record<Contain, Text> = {
  safe: x('The Foundation knows how to keep it, and it stays kept. A thing can be Safe and still kill whoever handles it wrong.', 'A Fundação sabe guardar, e ele fica guardado. Uma coisa pode ser Safe e ainda matar quem mexe nela do jeito errado.'),
  euclid: x('The Foundation cannot be sure of what it will do next. It can usually be held, as long as somebody keeps watch.', 'A Fundação não tem certeza do que ele vai fazer. Costuma dar para conter, com gente de vigia.'),
  keter: x('Holding it is very hard, very costly, or not possible at all. Keter measures that work. A gentle thing can be Keter.', 'Segurar é muito difícil, muito caro ou impossível. Keter mede esse trabalho. Uma coisa mansa pode ser Keter.'),
  neutralized: x('It used to be anomalous and no longer is. There is nothing left to hold.', 'Já foi anômalo e deixou de ser. Não sobrou o que conter.'),
  thaumiel: x('The Foundation puts it to work, to contain other anomalies. Very few people are told it exists.', 'A Fundação usa esta anomalia para conter outras. Pouquíssima gente sabe que ela existe.'),
  apollyon: x('It cannot be held, or is about to break out, and the world may end with it.', 'Não dá para segurar, ou está prestes a escapar, e o mundo pode acabar junto.'),
  archon: x('It could be held. The Foundation leaves it free, because locking it up would be worse.', 'Daria para conter. A Fundação deixa solto, porque prender seria pior.'),
  cernunnos: x('It could be held. The Foundation chose not to, for the cost of it or for what is right.', 'Daria para conter. A Fundação escolheu não fazer isso, pelo custo ou pelo que é certo.'),
  ticonderoga: x('It cannot be held, and does not need to be.', 'Não dá para conter, e nem precisa.'),
  decommissioned: x('The Foundation destroyed it on purpose, or took away what made it anomalous.', 'A Fundação destruiu de propósito, ou tirou dele o que era anômalo.'),
  uncontained: x('It is still loose. Containment has yet to be set up.', 'Ainda está solto. Falta montar a contenção.'),
  pending: x('Still being studied. The class has not been decided.', 'Ainda em estudo. A classe não foi decidida.'),
  explained: x('Ordinary science now accounts for it, or it turned out to be a hoax.', 'A ciência comum já explica, ou era uma farsa.'),
}
/** Nobody can speak of SCP-426 without saying "I", and that goes for this bar too. */
const FIRST: Record<string, { region: Text; contain: Text } & Partial<typeof PLAIN>> = {
  426: { region: x('My classes', 'As minhas classes'), contain: x('The Foundation cannot be sure of what I will do next. They can hold me, as long as somebody keeps watch.', 'A Fundação não tem certeza do que eu vou fazer. Dá para me conter, com gente de vigia.'), clear: x('Who may know of me', 'Quem pode saber de mim'), disrupt: x('How far I reach', 'Até onde eu chego'), risk: x('For whoever is near me', 'Para quem está perto de mim') },
}
/** Files where the usual sentence about the class would contradict what its page has just said. */
const ITS: Record<string, Text> = {
  '076': x('Holding it is very hard, very costly, or not possible at all. Keter measures that work. Here it has already cost a whole building.', 'Segurar é muito difícil, muito caro ou impossível. Keter mede esse trabalho. Aqui já custou um prédio inteiro.'),
  '354': x('Holding it is very hard, very costly, or not possible at all. Keter measures that work. Here a lookout post and a wall have already failed.', 'Segurar é muito difícil, muito caro ou impossível. Keter mede esse trabalho. Aqui já falharam um posto de vigia e um muro.'),
  '6820': x('It was built to erase something else. Now the Foundation wants it destroyed, and cannot do it.', 'Foi feita para apagar outra coisa. Agora a Fundação quer destruí-la, e não consegue.'),
  '682': x('Holding it is very hard, very costly, or not possible at all. Keter measures that work.', 'Segurar é muito difícil, muito caro ou impossível. Keter mede esse trabalho.'),
  '8000': x('Safe here is about the danger, and in its file the seal harms no one. It is loose.', 'Safe, aqui, vale para o perigo: na ficha, a foca não machuca ninguém. Ela está solta.'),
  '3199': x('Keter measures the work it takes. Here the work is leaving no empty space around it.', 'Keter mede o trabalho que dá. Aqui, o trabalho é não deixar espaço vazio em volta dele.'),
  '6140': x('Neutralized here is about the event, which is over. The country itself is not anomalous.', 'Neutralized, aqui, vale para o acontecimento, que já passou. O país não é anômalo.'),
  '3003': x('Keter here means that the Foundation cannot stop it yet. In a war, Earth would lose. For now it buys time.', 'Keter, aqui, quer dizer que a Fundação ainda não tem como impedir. Numa guerra, a Terra perderia. Por enquanto, ela ganha tempo.'),
  '4000': x('No wall helps here. What has to be held is the way people talk, all of them, every time. Keter measures that work.', 'Aqui muro não adianta. O que se segura é o jeito de falar, de todo mundo, toda vez. Keter mede esse trabalho.'),
  '093': x('On a mirror it lies still. Off the mirror and out of a hand, it rolls through whatever is in the way, so it is filmed at all times.', 'Em cima de um espelho, ele fica quieto. Fora dele e da mão, rola e atravessa o que estiver na frente, por isso é filmado o tempo todo.'),
  '3125': x('Holding it is very hard, very costly, or not possible at all. Keter measures that work. Here, none of the known ways works, because it defends itself.', 'Segurar é muito difícil, muito caro ou impossível. Keter mede esse trabalho. Aqui, nenhum dos jeitos conhecidos funciona, porque ela se defende.'),
  '017': x('Keter measures the work of holding it. Here, no lamp may stay burnt out.', 'Keter mede o trabalho de conter. Aqui, nenhuma lâmpada pode ficar queimada.'),
  '140': x('Holding it is very hard, very costly, or not possible at all. Keter measures that work. Here some copies are still out there.', 'Segurar é muito difícil, muito caro ou impossível. Keter mede esse trabalho. Aqui ainda há cópias soltas.'),
  '1730': x('There is nothing left here to guard. The story tells why.', 'Aqui já não há o que guardar. A história conta por quê.'),
  '1504': x('Holding it is very hard, very costly, or not possible at all. This one is missing.', 'Segurar é muito difícil, muito caro ou impossível. Este está desaparecido.'),
  '106': x('Holding it is very hard, very costly, or not possible at all. Keter measures that work.', 'Segurar é muito difícil, muito caro ou impossível. Keter mede esse trabalho.'),
  '2662': x('Keter measures the work it takes. Here the work is keeping the cults out.', 'Keter mede o trabalho que dá. Aqui, o trabalho é impedir que as seitas entrem.'),
  '2998': x('Safe here is about the equipment, which the Foundation controls. The signal is still everywhere.', 'Safe, aqui, vale para os aparelhos, que a Fundação controla. O sinal continua em todo lugar.'),
  '6000': x('It could not be held, and it is taking the whole world in.', 'Não deu para segurar, e está tomando o mundo inteiro.'),
  '3002': x('Keter here means that there is no way left to hold it.', 'Keter, aqui, quer dizer que já não há como segurar.'),
  '4205': x('Holding it is very hard, very costly, or not possible at all. Keter measures that work.', 'Segurar é muito difícil, muito caro ou impossível. Keter mede esse trabalho.'),
  '7179': x('Safe here means there is nothing to keep: by ordinary means, nobody living gets there.', 'Safe, aqui, quer dizer que não há o que guardar: por meios comuns, ninguém vivo chega lá.'),
}
const DISRUPT: Record<Disrupt, Text> = {
  dark: x('The names here are kinds of light, from the weakest up. Dark reaches almost nobody: one person at most, as a rule only the one who handles it.', 'Os nomes daqui são luzes, da mais fraca à mais forte. Dark, escuro, quase não alcança ninguém: no máximo uma pessoa, em geral só quem mexe nele.'),
  vlam: x('Vlam is “flame” in Dutch, the light of a candle. It reaches a few people and does not spread far.', 'Vlam é “chama” em holandês, a luz de uma vela. Alcança poucas pessoas e não vai longe.'),
  keneq: x('Keneq is “fire” in Yupik, a language of Alaska: the light of a campfire. It reaches about as far as one city.', 'Keneq é “fogo” em yupik, língua do Alasca: a luz de uma fogueira. Alcança mais ou menos uma cidade.'),
  ekhi: x('Ekhi is “sun” in Basque. It goes from a great city to a whole country, and it may turn up anywhere in the world.', 'Ekhi é “sol” em basco. Vai de uma grande cidade a um país inteiro, e pode chegar a qualquer lugar do mundo.'),
  amida: x('Amida is the Buddha of Eternal Light. It can reach the whole world.', 'Amida é o Buda da Luz Eterna. Pode alcançar o mundo todo.'),
}
const RISKS: Record<Risk, Text> = {
  notice: x('The lowest risk. Whoever is near feels nothing, or almost nothing.', 'O menor risco. Quem está perto não sente nada, ou quase nada.'),
  caution: x('Whoever is near may feel something mild.', 'Quem está perto pode sentir algo leve.'),
  warning: x('Whoever is near usually feels little, and sometimes it turns serious.', 'Quem está perto costuma sentir pouco, e às vezes fica sério.'),
  danger: x('Whoever it reaches is badly hurt, sometimes in extreme ways.', 'Quem é atingido sofre efeitos graves, às vezes extremos.'),
  critical: x('The highest risk. Death is expected, almost at once, and there is no recovering.', 'O maior risco. O esperado é morrer, quase na hora, e não há recuperação.'),
}
const CLEAR: Text[] = [
  x('Unrestricted. Anybody who works for the Foundation may read this file.', 'Irrestrito. Qualquer funcionário da Fundação pode ler esta ficha.'),
  x('Restricted. Most of the staff may read this file, if they ask.', 'Restrito. A maior parte dos funcionários lê esta ficha, se pedir.'),
  x('Confidential. A small part of the staff reads this file, mostly those who run the Sites.', 'Confidencial. Pouca gente lê esta ficha, quase toda da administração dos Sítios.'),
  x('Secret. Only those who run the Sites and the Foundation read this file.', 'Secreto. Só a administração dos Sítios e da Fundação lê esta ficha.'),
  x('Top secret. Only the highest ranks read this file, such as the Ethics Committee and the O5 Council.', 'Ultrassecreto. Só a cúpula lê esta ficha, como o Comitê de Ética e o Conselho O5.'),
  x('Cosmic top secret. Only the O5 Council reads this file.', 'Ultrassecreto cósmico. Só o Conselho O5 lê esta ficha.'),
]

/** What the axes say together, when they seem to disagree. This is where Keter stops sounding like "dangerous". */
function lesson(s: AcsSpec, d: number, r: number): Text {
  if (s.contain === 'keter' && r && r <= 2) return x(`Keter is how hard it is to hold. The danger is in Risk, and here Risk is ${r}${r === 1 ? ', the lowest' : ''}.`, `Keter é o trabalho que dá para segurar. O perigo fica no Risco, e aqui o Risco é ${r}${r === 1 ? ', o menor' : ''}.`)
  if (s.contain === 'safe' && d >= 3) return x(`Safe is how easy it is to keep. How far its effect reaches is another matter: Disruption ${d}.`, `Safe é a facilidade de guardar. Até onde o efeito alcança já é outra conta: Perturbação ${d}.`)
  if (typeof s.contain === 'string' && work(s.contain) && s.contain !== 'keter' && r >= 4) return x(`${name(s.contain)} is how hard it is to hold. The danger is in Risk, and here Risk is ${r}${r === 5 ? ', the highest' : ''}.`, `${name(s.contain)} é o trabalho que dá para segurar. O perigo fica no Risco, e aqui o Risco é ${r}${r === 5 ? ', o maior' : ''}.`)
  return x(`Containment is the work of holding it.${d ? ' Disruption is how far its effect reaches.' : ''}${r ? ' Risk is what it does to whoever is near.' : ''}`, `Contenção é o trabalho de segurar.${d ? ' Perturbação é até onde o efeito alcança.' : ''}${r ? ' Risco é o que ele faz com quem está perto.' : ''}`)
}

/** An icon in its field. Icons with no two-ink copy in src/insignias come from the archive, black on a pale field. */
function disc(id: string, hue: string, cls = ''): string {
  const svg = svgOf(id)
  return `<span class="acx-d ${cls}${svg ? '' : ' is-pale'}" data-hue="${hue}" aria-hidden="true">${svg || `<img src="${import.meta.env.BASE_URL}arquivo/${id}.svg" alt="">`}</span>`
}

/** One class by its icon alone, for a line of text or a heading that already says its name. */
export const classIcon = (c: Contain): string => `<span class="acx-mini" aria-hidden="true">${disc(c, hueOf(c))}</span>`

const own = (c: Contain | Named, cls = '') => (typeof c === 'object' ? '' : disc(c, hueOf(c), cls))

/** The seal: one wedge for each axis, as many rings filled as its level. Two files with the same class get different shapes. */
function seal(w: { q: Axis; of: number; at: number; hue: string }[]): string {
  const span = 360 / w.length
  const p = (r: number, deg: number) => `${(r * Math.cos((deg * Math.PI) / 180)).toFixed(2)} ${(r * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`
  return `<svg class="acx-w" viewBox="-101 -101 202 202" aria-hidden="true" focusable="false">${w.map((a, i) => {
    const step = 68 / a.of
    const cells = Array.from({ length: a.of }, (_, k) => {
      const r0 = 31 + k * step, r1 = r0 + step - 3, mid = -90 + i * span
      const h0 = span / 2 - (Math.asin(3 / r0) * 180) / Math.PI, h1 = span / 2 - (Math.asin(3 / r1) * 180) / Math.PI
      return `<path class="${k < a.at ? 'is-at' : ''}" style="--k:${i * 3 + k}" d="M${p(r0, mid - h0)}A${r0} ${r0} 0 0 1 ${p(r0, mid + h0)}L${p(r1, mid + h1)}A${r1} ${r1} 0 0 0 ${p(r1, mid - h1)}Z"/>`
    })
    return `<g class="acx-q" data-q="${a.q}" data-hue="${a.hue}">${cells.join('')}</g>`
  }).join('')}</svg>`
}

const huesOf = (s: AcsSpec) => ({ contain: hueOf(s.contain), disrupt: HUE[s.disrupt ? DISRUPTION.indexOf(s.disrupt) : 0], risk: HUE[s.risk ? RISK.indexOf(s.risk) : 0] })
function wedgesOf(s: AcsSpec): Parameters<typeof seal>[0] {
  const h = huesOf(s)
  const w: Parameters<typeof seal>[0] = [{ q: 'contain', of: 3, at: work(s.contain), hue: h.contain }]
  if (s.disrupt) w.push({ q: 'disrupt', of: 5, at: DISRUPTION.indexOf(s.disrupt) + 1, hue: h.disrupt })
  if (s.risk) w.push({ q: 'risk', of: 5, at: RISK.indexOf(s.risk) + 1, hue: h.risk })
  if (s.clear) w.push({ q: 'clear', of: 6, at: s.clear, hue: 'grey' })
  return w
}
const discs = (s: AcsSpec): string => {
  const h = huesOf(s)
  return `${own(s.contain)}${s.second ? disc(s.second, 'grey') : ''}${s.disrupt ? disc(s.disrupt, h.disrupt) : ''}${s.risk ? disc(s.risk, h.risk) : ''}`
}

/** The small one: icons in a row, for a file without a page of its own look. The names are there for whoever hears it. */
export function acsMini(of: AcsEntry, lang: Lang): string {
  const s = real(of)
  const t = (k: Text) => k[lang].replace('{id}', s.id)
  const icons = discs(s)
  if (!icons) return ''
  if (s.id === '2521') return `<span class="acx-mini" role="img" aria-label="ACS">${icons}</span>`
  const all = [`${t(L.contain)} ${called(s.contain, lang)}`, s.second && name(s.second), s.disrupt && `${t(L.disrupt)} ${name(s.disrupt)}`, s.risk && `${t(L.risk)} ${name(s.risk)}`].filter(Boolean).join(', ')
  return `<span class="acx-mini" role="img" aria-label="${all}" title="${all}">${icons}</span>`
}

/** Without a single word, for the one that comes when it is written about (SCP-2521): the seal and the icons. */
export const acsSigns = (of: AcsSpec, s = real(of)): string => `<div class="acx-sign" aria-hidden="true"><span class="acx-f">${seal(wedgesOf(s))}<span class="acx-c">${own(s.contain)}</span></span>${discs(s)}</div>`

let count = 0

export function acsBar(of: AcsEntry, lang: Lang): string {
  const s = real(of)
  const t = (k: Text) => k[lang].replace('{id}', s.id)
  const uid = `acx${++count}`
  const box = (cls: string, inner: string) => `<div class="acx ${cls}" role="group" aria-label="${t(FIRST[s.id]?.region ?? L.region)}" data-acx="${s.id}">${inner}</div>`
  const old = s.struck ? `<span class="acx-old">${disc(s.struck, hueOf(s.struck))}<span class="sr-only">${t(L.was)}</span><s>${name(s.struck)}</s></span>` : ''
  const struck = s.struck ? t(L.struck).replace('{old}', name(s.struck)).replace('{now}', called(s.contain, lang)) : ''

  const means = typeof s.contain === 'object' ? s.contain.say : FIRST[s.id]?.contain ?? ITS[s.id] ?? CONTAIN[s.contain]

  if (s.fields) return box('is-own', `<dl class="acx-w1">${s.fields.map((f) => `<div${f.hue ? ` data-hue="${f.hue}"` : ''}><dt class="acx-l">${t(f.name)}</dt><dd class="acx-n">${t(f.value)}</dd></div>`).join('')}</dl><p class="acx-m">${t(means)}</p>`)

  if (!s.disrupt && !s.risk) {
    const hue = hueOf(s.contain)
    const P = { ...PLAIN, ...FIRST[s.id] }
    const rows = [s.clear && [P.clear, t(ACCESS[s.id] ?? (s.clear >= 5 ? P.top : P.level)).replace('{n}', String(s.clear))], s.why?.disrupt && [P.disrupt, t(s.why.disrupt)], s.why?.risk && [P.risk, t(s.why.risk)]].filter((r): r is [Text, string] => !!r)
    const plain = rows.length ? `<dl class="acx-r">${rows.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''
    if (typeof s.contain === 'object' && s.contain.none) return box('is-none', `<p class="acx-0">${t(L.one)}: <b>${s.contain.name[lang]}</b></p><p class="acx-m">${t(means)}</p>${plain}`)
    return `${box('is-one', `<div class="acx-1${typeof s.contain === 'object' ? ' is-bare' : ''}" data-hue="${hue}">${own(s.contain, 'is-big')}
      <div class="acx-1t"><p class="acx-l">${t(L.one)}</p>${old}<p class="acx-n">${called(s.contain, lang)}${s.second ? `<span class="acx-2">${disc(s.second, 'grey')}${name(s.second)}</span>` : ''}</p>
      <p class="acx-m">${struck ? `${struck} ` : ''}${t(means)}</p>${s.second ? `<p class="acx-m">${name(s.second)}: ${t(CONTAIN[s.second])}</p>` : ''}${wordLink(s.contain, lang)}</div></div>${plain}`)}`
  }

  const d = s.disrupt ? DISRUPTION.indexOf(s.disrupt) + 1 : 0
  const r = s.risk ? RISK.indexOf(s.risk) + 1 : 0
  const hue = huesOf(s)
  const wedges = wedgesOf(s)
  const say: [Axis | 'all', string][] = [['all', `${t(lesson(s, d, r))} <em>${t(L.hint)}</em>`]]
  const axis = (q: 'contain' | 'disrupt' | 'risk', id: Contain | Named | Disrupt | Risk, n?: number) => {
    return `<button type="button" class="acx-a" data-ax="${q}" data-hue="${hue[q]}" aria-describedby="${uid}-${q}">${typeof id === 'object' ? '' : disc(id, hue[q])}
      <span class="acx-t"><span class="acx-l">${t(L[q])}</span>${q === 'contain' ? old : ''}<span class="acx-n">${typeof id === 'object' ? id.name[lang] : name(id)}</span>${q === 'contain' && s.second ? `<span class="acx-2">${disc(s.second, 'grey')}${name(s.second)}</span>` : ''}</span>${n ? `<span class="acx-v">${n}</span>` : ''}</button>`
  }
  const top = s.clear
    ? `<button type="button" class="acx-s" data-ax="clear" data-hue="grey" aria-describedby="${uid}-clear"><span class="acx-f">${seal(wedges)}<b class="acx-c" aria-hidden="true">${s.clear}</b></span><span class="acx-t"><span class="acx-l">${t(L.clear)}</span><span class="acx-k">${t(L.level)} ${s.clear}</span></span></button>`
    : `<div class="acx-s is-mute" aria-hidden="true"><span class="acx-f">${seal(wedges)}<span class="acx-c">${own(s.contain)}</span></span></div>`
  if (s.clear) say.push(['clear', t(CLEAR[s.clear - 1])])
  say.push(['contain', `${struck ? `${struck} ` : ''}${t(means)}${s.second ? ` ${name(s.second)}: ${t(CONTAIN[s.second])}` : ''}`])
  if (s.disrupt) say.push(['disrupt', t(DISRUPT[s.disrupt])])
  if (s.risk) say.push(['risk', t(RISKS[s.risk])])
  return box('is-full', `<div class="acx-g" style="--n:${1 + +!!d + +!!r}">${top}${axis('contain', s.contain)}${s.disrupt ? axis('disrupt', s.disrupt, d) : ''}${s.risk ? axis('risk', s.risk, r) : ''}</div>
    <div class="acx-say">${say.map(([q, h]) => `<p id="${uid}-${q}" data-say="${q}">${h}</p>`).join('')}</div>${wordLink(s.contain, lang)}`)
}

/** Bars that already made their entrance in this visit: changing language or coming back does not play it again. */
const played = new Set<string>()

/** Wires every bar inside root: touch, focus and hover choose the sentence, and the entrance plays once. Returns the undo. */
export function bindAcs(root: HTMLElement): () => void {
  const offs: (() => void)[] = []
  root.querySelectorAll<HTMLElement>('[data-acx]').forEach((bar, i) => {
    let pin = 'all', peek = ''
    const show = () => (bar.dataset.on = peek || pin)
    show()
    const at = (e: Event) => (e.target as HTMLElement).closest<HTMLElement>('[data-ax]')?.dataset.ax ?? ''
    const over = (e: PointerEvent) => { if (e.pointerType === 'mouse') { peek = at(e); show() } }
    const out = () => { peek = ''; show() }
    const focus = (e: FocusEvent) => { if ((e.target as HTMLElement).matches(':focus-visible')) { peek = at(e); show() } }
    const click = (e: Event) => { const q = at(e); if (q) { pin = q; peek = ''; show() } }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { pin = 'all'; peek = ''; show() } }
    bar.addEventListener('pointerover', over)
    bar.addEventListener('pointerleave', out)
    bar.addEventListener('focusin', focus)
    bar.addEventListener('focusout', out)
    bar.addEventListener('click', click)
    bar.addEventListener('keydown', key)

    const once = `${pageAt().split('?')[0]}|${bar.dataset.acx}|${i}`
    if (reducedMotion() || played.has(once)) return
    // The finished bar is what the markup says. Only here, with movement allowed, does it start hidden.
    bar.classList.add('is-wait')
    let timer = 0
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return
      io.disconnect()
      played.add(once)
      bar.classList.replace('is-wait', 'is-play')
      timer = window.setTimeout(() => bar.classList.remove('is-play'), 2000)
    }, { threshold: 0.12 })
    io.observe(bar)
    offs.push(() => { io.disconnect(); clearTimeout(timer); bar.classList.remove('is-wait', 'is-play') })
  })
  return () => offs.forEach((f) => f())
}
