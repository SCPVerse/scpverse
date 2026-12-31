// SCP-3199 to read: the page has no frame and no object. It is a text, with the white that every text leaves, and in each white there is
// an egg of exactly that size (nest.ts). Going down there is less and less white, until the water takes it and, in the resin, one
// paragraph has none. The only empty place without an egg is the silence of Corporal Duncan.
// With few eggs (.is-few, asked for at the notice or by .k-switch) no two eggs stand close together: the first one, the few that a line
// tells of, three of the nine, and one big egg where there was a pile. Not a word changes.
// Not before their place: that water counts as a full place, and the count from four to six.
import './style.css'
import { loop } from '../../audio/samples'
import type { Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { lessOf } from '../../ui/care-less'
import { beast, bed, doodles, room, shadow, wood } from './art'
import { nest } from './nest'
import * as T from './text'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** Where the long words of the resin may break, so that a narrow screen opens no gap between them. */
const SPLIT = 'In-side di-rec-tor ex-am-ined move-ment re-port-ed cam-er-as out-side al-ways me-tres liv-ing trans-pa-ren-te ma-ci-ço acrí-li-ca sus-pen-so for-ra-da exa-mi-na-do fre-quên-cia qual-quer mo-vi-men-to avi-sa-do di-re-ção ne-nhum guar-da ar-ma-do câ-me-ras vi-giam den-tro sem-pre me-nos me-tros en-cos-ta re-si-na so-bra'.split(' ')
const soft = (s: string): string => SPLIT.reduce((t, w) => t.replaceAll(w.replaceAll('-', ''), w.replaceAll('-', '\u00ad')), s)

export const view = () => readPage({
  id: '3199',
  name: x('Humans, Refuted', 'Humanos, Refutados'),
  hook: x('Part chicken, part ape, part human. And every empty place is a nest.', 'Meio galinha, meio macaco, meio gente. E todo lugar vazio é um ninho.'),
  author: 'bittermixin',
  acs: {
    contain: 'keter', clear: 4, origin: 'ours',
    why: {
      disrupt: x('They think that a single one, given time, would be enough to change the species of the whole planet.', 'Acham que um só, com tempo, bastaria para mudar as espécies do planeta inteiro.'),
      risk: x('It hunts whoever comes within 600 metres of its hatchlings. Eight people died to bring in the first one.', 'Ele caça quem passa a menos de 600 metros dos filhotes. Oito pessoas morreram para trazer o primeiro.'),
    },
  },
  ours: x('The eggs in the gaps of the page, the order of the scenes, the drawings and the last egg, which belongs to the page and is not a seventh animal, are SCPVerse creations. The interview is in our words, without the swearing and the wounds.', 'Os ovos nos espaços da página, a ordem das cenas, os desenhos e o último ovo, que é da página e não um sétimo bicho, são criação do SCPVerse. A entrevista está nas nossas palavras, sem os palavrões e sem as feridas.'),
  left: [
    x('More rules for the cell: the eight-number door code, two metres of empty space around the block, and no test on a live one without leave from two people of level 4 or higher.', 'Mais regras da cela: a porta com senha de oito números, dois metros vazios em volta do bloco e nenhuma experiência com um vivo sem a licença de duas pessoas de nível 4 ou mais.'),
    x('What else was in the house: tubs of a brown paste that hardened in the air, two chicken quills, and a last page with the word ‘life’ thirteen times and the words of the song Danny Boy.', 'O que mais havia na casa: potes de uma pasta marrom que endurecia no ar, duas penas de escrever e uma última página com a palavra “vida” treze vezes e a letra da música Danny Boy.'),
    x('The idea of using explosives on the eggs, soon refused. Heat makes them grow, and the researcher Pwygh-Bythell feared another escape.', 'A ideia de usar explosivo nos ovos, logo recusada. O calor faz os ovos crescerem, e o pesquisador Pwygh-Bythell temia outra fuga.'),
    x('The analysis of the shell: mother-of-pearl, tooth enamel and a carbon material not yet identified.', 'A análise da casca: madrepérola, esmalte de dente e um material de carbono ainda não identificado.'),
    x('How the Site is drained and cleaned after a flood, and how relieved Dr Lewis was to have a safe method.', 'Como o Sítio é secado e limpo depois da inundação, e o alívio do Dr. Lewis por ter um método seguro.'),
  ],
  kin: [
    { id: '939', name: x('With Many Voices', 'Com Muitas Vozes'), why: x('Another hunter that takes a great deal of work to keep.', 'Outro caçador que dá muito trabalho para guardar.') },
    { id: '5000', name: x('Why?', 'Por Quê?'), why: x('In the diary told there, the eggs of SCP-3199 are dropped from planes.', 'No diário contado lá, os ovos da SCP-3199 caem de aviões.') },
  ],
  next: { id: '871', name: x('Self-Replacing Cake', 'O Bolo que Volta'), why: x('It also multiplies without end. This one, at least, can be eaten.', 'Também se multiplica sem fim. Este, pelo menos, dá para comer.') },
  body: (L, p) => {
    const t = (k: Text) => k[L].replace(/SCP-\d+|(?:Site|Sítio)-\d+/g, (m) => `<span class="k-nb">${m}</span>`)
    const line = ([f, k]: T.Line, n = 'end', cls = 'k-p', few = false) => `<p class="${cls}" data-f="${f}"${n ? ` data-n="${n}"` : ''}${few ? ' data-few' : ''}>${t(k)}</p>`
    const all = (list: readonly T.Line[], n = 'end', cls = 'k-p', between = '') => list.map((s) => line(s, n, cls)).join(between)
    const less = lessOf('3199'), change = `<p class="k-change"><button type="button" class="k-switch">${T.SWITCH[less ? 1 : 0][L]}</button></p>`
    const row = '<div class="k-row" aria-hidden="true"></div>'
    const part = (c: string, inner: string, side = '', behind = '') => `<section class="k-part is-${c}"${side ? ` data-side="${side}"` : ''}>${behind}<div class="k-eggs" aria-hidden="true"></div>${inner}</section>`
    const col = (inner: string, c = '') => `<div class="k-col ${c}">${inner}</div>`
    const talk = (list: readonly T.Say[]) => list.map(([who, f, k]) => who === 'g' ? `<p class="k-ges" data-n="more">${t(k)}</p>` : `<div class="k-say is-${who}"><b>${who === 'd' ? 'Duncan' : 'Ewing'}</b><p${f ? ` data-f="${f}"` : ''} data-n="more">${t(k)}</p></div>`).join('')
    const soaked = (list: readonly T.Line[], cls = 'k-soak') => list.map(([f, k]) => `<p class="${cls}" data-f="${f}"><span>${t(k)}</span></p>`).join('')
    return `<div class="k-all${less ? ' is-few' : ''}">
    ${part('open', col(`<h1>${t(x('Humans, Refuted', 'Humanos, Refutados'))} <span>SCP-3199</span></h1><p class="k-lead" data-f="${T.LEAD[0]}" data-n="lead">${T.LEAD[1][L].replace(/ (egg|ovo)/, '\u00a0$1').split(/(?<=,) /).map((s) => `<span>${s}</span>`).join(' ')}</p>${line(T.WHAT, '', 'k-what')}${change}`), '', beast())}
    ${part('wood', col(`${line(T.HEARD, 'few', 'k-big')}${all(T.WOOD, 'few')}${line(T.LAYS, 'few', 'k-big', true)}${line(T.RED, 'few', 'k-p is-red')}${all(T.HUNT, 'few')}`))}
    ${part('shack', `${wood()}${col(`${line(T.TEAM, 'few', 'k-big')}${line(T.TALK, 'few')}<div class="k-talk">${talk(T.SAY)}</div>`)}
      <div class="k-quiet">${line(T.QUIET, '')}</div>${col(`<div class="k-talk">${talk(T.SAY2)}</div><div class="k-in">${line(T.INSIDE[0], 'end', 'k-big')}${line(T.INSIDE[1], 'end', 'k-big', true)}</div>`)}`)}
    ${part('road', col(T.ROAD.map((s) => line(s, 'one', 'k-huge', true)).join('')))}
    ${part('house', `${col(`${change}${line(T.HOUSE, 'all')}${row}<div class="k-list">${all(T.THINGS, 'all', 'k-big')}</div><p class="k-cover" data-f="35" data-n="all">${t(T.COVER[1])}</p>${doodles()}${all(T.BOOK, 'all')}<div class="k-diary">${all(T.DIARY, 'all', 'k-hand')}</div>${all(T.AFTER, 'all')}`)}${room()}`, 'right')}
    ${part('cell', col(`${line(T.HEAT, 'all', 'k-big')}<div class="k-nine" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<span style="--i:${i}"><i></i>+${(i + 1) * 7}°</span>`).join('')}</div>${line(T.BURST, 'all', 'k-big')}${row}${line(T.THREE, 'all', 'k-big')}${row}${all(T.RULES, 'all', 'k-p', row)}${row}`), 'both')}
    ${part('press', col(`<h2 data-n="all">${t(T.STANDS)}</h2><div class="k-trials">${all(T.TRIALS, 'all', 'k-huge')}${bed()}</div>${row}${line(T.COLD[0], 'all', 'k-big')}${line(T.COLD[1], 'shards')}${line(T.HOLLOW[0], 'hollow', 'k-big')}${line(T.HOLLOW[1], 'ash')}${row}`), 'both')}
    ${part('tank', col(`${line(T.TANK, 'all')}${row}<div class="k-flood">${soaked(T.FLOOD)}${soaked([T.FULL], 'k-soak is-full')}</div>`), '', '<div class="k-water" aria-hidden="true"><i></i></div>')}
    <section class="k-part is-resin">${shadow()}<p class="k-block" data-f="${T.BLOCK[0]}">${soft(T.BLOCK[1][L])}</p></section>
    ${part('last', col(`${line(T.LAST, '')}${line(T.PLEA, '', 'k-plea')}${line(T.NOTE, '')}<div class="k-count">${line(T.COUNT, '')}${line(T.FOUR, '', 'k-num')}${line(T.SIX, 'one', 'k-num', true)}</div>`))}
    </div>
    <footer class="k-foot"><div class="k-cols"><div>${p.bar}</div><div>${p.next}${p.left}</div></div>
      <div class="k-small"><p>${p.credit}</p><p>${p.ours}</p><p class="k-links">${p.licence}${p.source}</p></div></footer>`
  },
  mount: nest,
  scene: () => {
    const night = loop('vento', 0.07)
    return { nodes: [], end: () => night.stop(1.2) }
  },
})
