// SCP-2317 (S20): one file, six clearance levels. Going up rewrites what you had just read,
// and says what the earlier version was for.
import './scp2317.css'
import { gsap } from 'gsap'
import { scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { acsBar, bindAcs, type AcsEntry } from '../../ui/acs-bar'
import { acsOf, acsOpen } from '../../ui/acs-of'
import { setHere } from '../../ui/here'
import { hush, note } from '../../audio/sound'
import { loop, type Layer, type Through } from '../../audio/samples'
import { reader, sounds } from '../scp173/reader'
import type { Lang } from '../../i18n'
import { hasClearance } from '../scp173/clearance'
import { art, VIEW } from './scp2317-art'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const N = ['0', '1', '2', '3', '4', 'O5']
const T = {
  en: {
    lead: 'A basement door. The same file, for six kinds of reader.', lv: 'Level', up: 'Swipe a higher badge', o5: 'Use the O5-13 badge', last: 'Erase the log and leave', nav: 'Clearance level', was: 'What it said before', why: 'What the lie was for',
    mine: 'This is your badge.', lent: 'This badge is not yours.', start: 'This is what they tell anyone who asks.', warn: 'Pretending to be on the Council is punishable by death. The badge works.', back: 'The log is empty. The file says what it said before. You know, and they do not.', scene: ['A wooden door in a concrete room.', 'Two guards in helmets by the door.', 'The door on a salt desert, with seven marble pillars in a circle.', 'Four people doing a ritual between the pillars.', 'Under the pillars, a cavern with a giant with antlers inside. Six chains are broken; one holds.', 'Its face, up close. Its eyes are open.'],
  },
  'pt-BR': {
    lead: 'Uma porta de porão. A mesma ficha, para seis tipos de leitor.', lv: 'Nível', up: 'Passar um crachá mais alto', o5: 'Usar o crachá do O5-13', last: 'Apagar o registro e sair', nav: 'Nível de acesso', was: 'O que dizia antes', why: 'Para que servia a mentira',
    mine: 'Este crachá é seu.', lent: 'Este crachá não é seu.', start: 'É isto que contam para quem pergunta.', warn: 'Fingir ser do Conselho dá pena de morte. O crachá funcionou.', back: 'O registro está vazio. A ficha voltou a dizer o que dizia. Você sabe, eles não.', scene: ['Uma porta de madeira numa sala de concreto.', 'Dois guardas de capacete ao lado da porta.', 'A porta num deserto de sal, com sete pilares de mármore em círculo.', 'Quatro pessoas fazendo um ritual entre os pilares.', 'Embaixo dos pilares, uma caverna com um gigante com chifres de cervo. Seis correntes estão partidas; uma segura.', 'O rosto dele, de perto. Os olhos estão abertos.'],
  },
}
/** Each row: its title, and the text that starts to hold at each level. */
const ROWS: { t: Text; v: Partial<Record<number, Text>> }[] = [
  { t: x('Class', 'Classe'), v: { 0: x('[ERASED]', '[APAGADO]'), 1: x('Keter', 'Keter'), 5: x('Code Nightmare Regent Red', 'Código Nightmare Regent Red') } },
  {
    t: x('What it is', 'O que é'),
    v: {
      0: x('A basement door from a 19th-century house in Massachusetts. Whoever goes through it comes out in another reality.', 'Uma porta de porão, de uma casa do século 19 em Massachusetts. Quem passa por ela sai em outra realidade.'),
      2: x('The door opens on a salt desert. Ten metres ahead, seven marble pillars stand in a circle, each seven metres tall.', 'A porta dá num deserto de sal. Dez metros à frente, sete pilares de mármore formam um círculo, cada um com sete metros de altura.'),
      4: x('The pillars go down two hundred metres, to a hollow sphere a hundred kilometres across. Someone is in there: over two hundred kilometres tall if it stood up, antlers like trees, no lower jaw. Seven hooks in its back, seven chains.', 'Os pilares descem duzentos metros, até uma esfera oca de cem quilômetros. Tem alguém lá dentro: mais de duzentos quilômetros de altura se ficasse em pé, chifres como árvores, sem maxilar. Sete ganchos nas costas, sete correntes.'),
      5: x('It is not the door. It is the one below: the Devourer of Worlds, chained up about 1894 BC. Its name was erased on purpose.', 'Não é a porta. É quem está embaixo: o Devorador de Mundos, acorrentado por volta de 1894 a.C. O nome foi apagado de propósito.'),
    },
  },
  {
    t: x('How it is kept', 'Como é mantido'),
    v: {
      0: x('A reinforced room, three metres a side. Armed guards, always.', 'Uma sala reforçada, com três metros de lado. Guardas armados, sempre.'),
      1: x('Same room, same guards. They wear helmets that change the voice, do not know each other’s names, and go to counselling every third month.', 'A mesma sala, os mesmos guardas. Usam capacete que muda a voz, não sabem o nome uns dos outros e, a cada três meses, passam um em acompanhamento psicológico.'),
      5: x('Irrelevant.', 'Irrelevante.'),
    },
  },
  {
    t: x('Who helps', 'Quem ajuda'),
    v: {
      1: x('Each month, a Class-D convicted of murder. If they run, the collar explodes.', 'Todo mês, um Classe-D condenado por assassinato. Se fugir, a coleira explode.'),
      3: x('It is not a Class-D. It is a level 4 member of staff in orange clothes. If they disobey, do not shoot.', 'Não é um Classe-D. É alguém da equipe, de nível 4, com roupa laranja. Se desobedecer, não atirem.'),
    },
  },
  {
    t: x('Procedure 220-Calabasas', 'Procedimento 220-Calabasas'),
    v: {
      1: x('There is one. It is filmed.', 'Existe um. É filmado.'),
      2: x('A daily ritual, at solar noon. If it fails, the world may end. The steps need level 3.', 'Um ritual diário, ao meio-dia solar. Se falhar, o mundo pode acabar. As etapas são de nível 3.'),
      3: x('Holy water, an obsidian knife, one lap around the pillars each way, a phrase. One step was erased.', 'Água benta, uma faca de obsidiana, uma volta nos pilares em cada sentido, uma frase. Uma etapa foi apagada.'),
      4: x('The step was a rooster. There is also a nuclear bomb, in case it all goes wrong. The ritual protects the last chain.', 'A etapa era um galo. Há também uma bomba nuclear, para o caso de dar tudo errado. O ritual protege a última corrente.'),
      5: x('It does nothing. It was written by us, with pieces of real rituals, so that you would have something to do at noon.', 'Não serve para nada. Foi escrito por nós, com pedaços de rituais de verdade, para vocês terem o que fazer ao meio-dia.'),
    },
  },
  {
    t: x('The chains', 'As correntes'),
    v: {
      4: x('There were three when we got here. Now there is one. Each one that broke cost more lives than the one before.', 'Eram três quando chegamos. Agora é uma. Cada uma que se partiu custou mais vidas que a anterior.'),
      5: x('Nobody can repair them. The last one should hold for about thirty years.', 'Ninguém sabe consertar. A última deve aguentar uns trinta anos.'),
    },
  },
]
const LIE: Record<number, Text> = {
  1: x('Whoever guards the corridor does not need to know that it is Keter. They only need to keep the door closed.', 'Quem guarda o corredor não precisa saber que é Keter. Só precisa manter a porta fechada.'),
  2: x('“Another reality” sounds complete, so nobody asks what is there. Now you would ask what is under the pillars.', '“Outra realidade” parece uma resposta completa, e ninguém pergunta o que há lá. Agora você perguntaria o que há embaixo dos pilares.'),
  3: x('The murderer kept the guards alert, and nobody gets attached to a murderer. The person in orange stood beside you yesterday, in a helmet.', 'O assassino mantinha os guardas atentos, e ninguém se apega a um assassino. A pessoa de laranja estava do seu lado ontem, de capacete.'),
  4: x('They said that the world could end. They did not say that it had a face, or that six of the seven chains were gone.', 'Disseram que o mundo podia acabar. Não disseram que ele tinha rosto, nem que seis das sete correntes já se foram.'),
  5: x('All of it was a lie: the water, the knife, the noon. What the Council fears is panic. A team with a ritual sleeps at night.', 'Era tudo mentira: a água, a faca, o meio-dia. O que o Conselho teme é o pânico. Uma equipe com um ritual dorme à noite.'),
}
/** The class bar says what the file says at each level: erased, then Keter, then how far the end of the ritual would reach,
 *  and at the top the code that takes the place of the class. */
const classesAt = (k: number): AcsEntry => {
  const all = acsOf('2317')!
  if (k === 0) return acsOpen('2317')!
  if (k === 1) return { id: '2317', contain: all.contain, origin: 'file' }
  if (k < 5) return all
  // by now the ritual was a lie, so what is said is something else
  const why = { disrupt: x('The whole world. What is chained below the door is the Devourer of Worlds.', 'Ao mundo inteiro. Quem está acorrentado embaixo da porta é o Devorador de Mundos.') }
  return { ...all, why, contain: { name: ROWS[0].v[5]!, say: x('The last version has this code where the class used to be.', 'A última versão traz este código no lugar da classe.') } }
}

/** Who reads at each level is somebody else (pesquisa/falas/2317.json), and this is what their voice comes through. */
const THROUGH: Through[] = ['phone', 'radio', 'dry', 'dry', 'dry', 'dry']
/** What starts to hold at this level: 2317.<level>.lie, then 2317.<level>.<row>. "[ERASED]" cannot be read aloud. */
const spoken = (n: number, lie: boolean) => [
  ...(lie && n ? [`2317.${n}.lie`] : []),
  ...ROWS.flatMap((r, i) => (r.v[n] && !r.v[n]!.en.startsWith('[') ? [`2317.${n}.${i}`] : [])),
]
/** The wind of the salt desert, by level: none behind the wooden door, most between the pillars, a thread in the cavern. */
const WIND = [0, 0, 0.13, 0.1, 0.04, 0.02]
/** The chains, by level: how loud and how slow. They are heard from the desert on, and are close at the end. */
const CHAIN: ([number, number] | null)[] = [null, null, [0.05, 0.8], [0.09, 0.74], [0.22, 0.66], [0.28, 0.58]]
const at = (v: Partial<Record<number, Text>>, n: number): [Text, number] | null => {
  for (let i = n; i >= 0; i--) if (v[i]) return [v[i]!, i]
  return null
}

function mount(ctx: PageCtx) {
  const { main, L, reduced } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const root = $('.d')
  const svg = main.querySelector<SVGSVGElement>('.d-svg')!
  const doc = $('.d-doc')
  let n = 0
  let top = 0 // the highest level read this time: the numbers go back to it until the log is erased
  let left = false
  const box = { x: VIEW[0][0], y: VIEW[0][1], w: VIEW[0][2], h: VIEW[0][3] }
  const frame = () => svg.setAttribute('viewBox', `${box.x} ${box.y} ${box.w} ${box.h}`)
  const cam = (k: number) => {
    const [vx, vy, w, h] = VIEW[k]
    gsap.killTweensOf(box)
    if (reduced) {
      Object.assign(box, { x: vx, y: vy, w, h })
      return frame()
    }
    // widths grow by a lot: move in logarithms, or the start is a blur
    const from = { ...box }
    const q = { t: 0 }
    gsap.to(q, {
      t: 1,
      duration: k === 4 ? 4.4 : 2,
      ease: 'power2.inOut',
      overwrite: true,
      onUpdate: () => {
        const ww = from.w * (w / from.w) ** q.t
        const j = w === from.w ? q.t : (ww - from.w) / (w - from.w)
        Object.assign(box, { w: ww, h: from.h + (h - from.h) * j, x: from.x + (vx - from.x) * j, y: from.y + (vy - from.y) * j })
        frame()
      },
    })
  }
  // ---- what is heard
  const aloud = reader()
  let wind: Layer | null = null
  const heard = sounds()
  const { play } = heard
  /** One pull on the chains, `k` times as loud as this level allows. */
  const chain = (k: number, when = 0) => {
    const c = CHAIN[n]
    if (c) play('corrente', { vol: c[0] * k, rate: c[1], at: when, pan: Math.random() * 0.8 - 0.4 })
  }
  let creak = 0
  /** While you stay, they go on moving with whoever breathes down there. */
  const creaks = () => {
    clearTimeout(creak)
    if (!CHAIN[n]) return
    creak = window.setTimeout(() => {
      if (!document.hidden) chain(0.55)
      creaks()
    }, 11_000 + Math.random() * 8000)
  }
  const around = () => {
    if (WIND[n] && !wind) wind = loop('vento', WIND[n])
    else wind?.set(WIND[n], 2)
    creaks()
  }
  ctx.onEnd(() => {
    aloud.stop()
    clearTimeout(creak)
    wind?.stop()
    heard.stop()
  })
  const row = (r: (typeof ROWS)[number], up: boolean) => {
    const now = at(r.v, n)
    if (!now) return ''
    const fresh = n > 0 && now[1] === n
    const old = fresh ? at(r.v, n - 1) : null
    return `<div class="d-row${fresh ? ' is-new' : ''}"><h2>${r.t[L]}</h2><div>${old && up ? `<p class="d-old"><span class="sr-only">${s.was}: </span><del>${old[0][L]}</del></p>` : ''}<p>${now[0][L]}</p></div></div>`
  }
  let unbind = () => {}
  let drawn = '0' // the bar the page opens with is the one of level 0
  const classes = () => {
    const step = String(Math.min(n, 2)) + (n === 5 ? '+' : '')
    const bar = main.querySelector('.sp-file .acx')
    if (step === drawn || !bar) return
    drawn = step
    bar.outerHTML = acsBar(classesAt(n), L)
    unbind()
    unbind = bindAcs(main.querySelector<HTMLElement>('.sp-file')!)
  }
  ctx.onEnd(() => unbind())
  const paint = (up: boolean) => {
    root.dataset.n = String(n)
    classes()
    main.querySelectorAll<HTMLButtonElement>('.d-nav button').forEach((b, i) => {
      b.setAttribute('aria-pressed', String(i === n))
      b.disabled = i > Math.max(n + 1, top)
    })
    $('.d-pic').setAttribute('aria-label', s.scene[n])
    const own = n === 0 || (n <= 2 && hasClearance())
    $('.d-b').textContent = left ? s.back : n === 0 ? s.start : n === 5 ? s.warn : own ? s.mine : s.lent
    doc.innerHTML = `${n && up ? `<aside class="d-lie"><h2>${s.why}</h2><p>${LIE[n][L]}</p></aside>` : ''}${ROWS.map((r) => row(r, up)).join('')}`
    const b = $<HTMLButtonElement>('.d-up')
    b.textContent = n === 5 ? s.last : n === 4 ? s.o5 : s.up
    if (!reduced && up) gsap.from(doc.querySelectorAll('.is-new, .d-lie'), { opacity: 0.001, y: 14, duration: 0.5, stagger: 0.12, ease: 'power2.out' })
  }
  const go = (k: number) => {
    if (k === n || k < 0 || k > 5) return
    const up = k > n
    left = !up && k === 0 && n === 5
    n = k
    top = left ? 0 : Math.max(top, k)
    if (k > getNote('2317.top', 0)) setNote('2317.top', k)
    note({ f: 1500, dur: 0.07, vol: 0.05, type: 'square' })
    note({ f: up ? 1900 : 1100, dur: 0.12, vol: 0.05, type: 'square', at: 0.1 })
    if (up && k === 2) hush({ f: 500, to: 1300, q: 0.6, dur: 3, vol: 0.2, attack: 1 })
    if (up && k >= 4) {
      note({ f: 44, to: 28, dur: 5, vol: 0.24, attack: 1.4 })
      for (let i = 0; i < 5; i++) hush({ f: 1900 - i * 160, q: 14, dur: 0.5, vol: 0.05, at: 1.6 + i * 0.55 })
    }
    heard.stop()
    if (up) {
      if (k === 2) play('porta-madeira', { vol: 0.22, rate: 0.8 })
      // going down: two pulls at the pillars, three on the long way to the cavern, two by its face
      if (k === 2 || k === 3) [1, 0.7].forEach((v, i) => chain(v, 1.2 + i * 1.6))
      if (k === 4) [0.7, 0.85, 1].forEach((v, i) => chain(v, 0.6 + i * 1.5))
      if (k === 5) [1, 0.7].forEach((v, i) => chain(v, 0.4 + i * 1.8))
    }
    around()
    aloud.read(spoken(k, up), { through: THROUGH[k], vol: 0.85, wait: !up ? 400 : k === 4 ? 4200 : k === 5 ? 2400 : 900 })
    cam(k)
    paint(up)
    // on a phone the drawing stays on screen above the text: stop with the numbers just below it, not behind it
    const pic = $('.d-pic').offsetHeight
    const narrow = pic < innerHeight * 0.6
    const y = $(narrow ? '.d-nav' : '.d-r').getBoundingClientRect().top + scrollY - (narrow ? pic + 14 : 70)
    if (scrollY > y) scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' })
    const f = $('.d-b')
    f.tabIndex = -1
    f.focus({ preventScroll: true })
  }
  $('.d-up').addEventListener('click', () => go(n === 5 ? 0 : n + 1))
  $('.d-nav').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button')
    if (b) go(Number(b.dataset.i))
  })
  ctx.onEnd(() => gsap.killTweensOf(box))
  if (!reduced) {
    const tl = gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 4.6, ease: 'sine.inOut' } })
    tl.to('.d-it', { scaleY: 1.012, transformOrigin: '50% 100%' }, 0).to('.d-last', { x: 4 }, 0)
    ctx.onEnd(() => tl.kill())
  }
  const q = Number(new URLSearchParams(location.search).get('level') ?? 0)
  if (q > 0 && q < 6) {
    n = top = q
    Object.assign(box, { x: VIEW[q][0], y: VIEW[q][1], w: VIEW[q][2], h: VIEW[q][3] })
    frame()
    paint(true)
  } else paint(false)
  around()
  void ctx.entered.then(() => main.isConnected && aloud.read(spoken(n, n > 0), { through: THROUGH[n], vol: 0.85, wait: 900 }))
}
const body = (L: Lang) => {
  const s = T[L]
  return `<section class="d" data-n="0" aria-labelledby="d-h"><div class="d-pic" role="img">${art()}</div>
    <div class="d-r"><h1 id="d-h">SCP-2317</h1><p class="d-l">${s.lead}</p>
      <div class="d-nav" role="group" aria-label="${s.nav}">${N.map((t, i) => `<button type="button" data-i="${i}" aria-label="${s.lv} ${t}">${t}</button>`).join('')}</div><p class="d-b" role="status"></p>
      <div class="d-doc"></div></div><button type="button" class="d-up"></button></section>`
}
export const view = () => {
  setHere(
    x('Read the file, then swipe a higher badge. Each level takes back something you had just read.', 'Leia a ficha e passe um crachá mais alto. Cada nível desmente algo que você tinha acabado de ler.'),
    x('The numbers at the top go back to a level you have already seen.', 'Os números no alto voltam para um nível que você já viu.'),
  )
  return scpPage({
    id: '2317',
    body,
    mount,
    scene: (c, out, noise) => {
      // salt wind above; below, something very large that breathes
      const n = noise()
      const f = c.createBiquadFilter()
      const g = c.createGain()
      f.type = 'bandpass'
      f.frequency.value = 700
      f.Q.value = 0.8
      g.gain.value = 0.03
      n.connect(f).connect(g).connect(out)
      const o = c.createOscillator()
      const h = c.createGain()
      const l = c.createOscillator()
      const m = c.createGain()
      o.frequency.value = 36
      h.gain.value = 0.07
      l.frequency.value = 0.11
      m.gain.value = 0.06
      l.connect(m).connect(h.gain)
      o.connect(h).connect(out)
      n.start()
      o.start()
      l.start()
      return { nodes: [n, o, l] }
    },
    file: {
      about: [
        x('A door. Behind it, a desert. Under the desert, a being chained since before the Foundation, before the country the door came from, before almost everything.', 'Uma porta. Atrás dela, um deserto. Embaixo do deserto, um ser acorrentado desde antes da Fundação, do país de onde veio a porta e de quase tudo.'),
        x('The original file does the same as this page: it logs in again and again, with people of higher and higher rank, and each version corrects the one before.', 'A ficha original faz o mesmo que esta página: entra no sistema várias vezes, com gente de cargo cada vez mais alto, e cada versão corrige a anterior.'),
      ],
      contain: [
        x('It depends on who is asking.', 'Depende de quem está perguntando.'),
        x('The last version has one word for it.', 'A última versão usa uma palavra só.'),
      ],
    },
    ours: x('Summary in our own words. The drawing, the notes about what each lie was for and the badge that is not yours are SCPVerse creations.', 'Resumo com nossas palavras. O desenho, as notas sobre para que servia cada mentira e o crachá que não é seu são criação do SCPVerse.'),
  })
}
