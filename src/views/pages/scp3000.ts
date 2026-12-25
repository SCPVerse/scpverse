// SCP-3000: three divers go down a line from the submarine Eremita, after the eel has eaten, to fill a flask with what
// it leaves in the water. Being near it takes your name. Lamps never lie, pencil never changes, everything else does.
import './scp3000.css'
import { gsap } from 'gsap'
import { put, tr } from '../../ui/room'
import { esc, scpPage, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { setNote } from '../../store'
import { hush as hiss, note } from '../../audio/sound'
import { hush, loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import type { Lang } from '../../i18n'
import type { View } from '../../router'
import { sea } from './scp3000-sea'

type Who = 'y' | 'g'
const TRUE: Record<Who, string> = { y: 'Ivo', g: 'Dalva' }
const GIVEN: Record<Lang, string> = { en: 'Nell', 'pt-BR': 'Nilo' }
/** The drawing counts to 890; the file puts the head about 700 metres down. The submarine waits at 100. */
const metres = (d: number) => Math.round((100 + (d / 890) * 600) / 5) * 5

interface Beat { at: number; lines: { k: string; who: Who; t: Text }[] }
const l = (k: string, who: Who, en: string, pt: string) => ({ k, who, t: tr(en, pt) })
/** {me} is the visitor, {gv} the name that was already sewn on the suit. */
export const BEATS: Beat[] = [
  { at: 20, lines: [l('a1', 'y', 'Ivo here, yellow lamp. Do you both hear me?', 'Aqui é o Ivo, lanterna amarela. Vocês estão me ouvindo?'), l('a2', 'g', 'Dalva, green lamp. I hear you both.', 'Dalva, lanterna verde. Ouço vocês dois.')] },
  { at: 130, lines: [l('b1', 'y', 'It ate forty minutes ago. It needs two and a half hours to digest, and for that long it hardly moves. We fill the flask and we are up before it is done.', 'Ela comeu faz quarenta minutos. Leva duas horas e meia para digerir, e até lá quase não se mexe. A gente enche o frasco e sobe antes de ela terminar.')] },
  { at: 240, lines: [l('c1', 'g', 'Ivo clipped the line on the wrong side again.', 'O Ivo prendeu o cabo do lado errado de novo.'), l('c2', 'y', 'It was Dalva who clipped it. I held the lamp.', 'Quem prendeu foi a Dalva. Eu segurei a lanterna.')] },
  { at: 350, lines: [l('d1', 'g', 'Dalva, your lamp is swinging.', 'Dalva, a sua lanterna está balançando.'), l('d2', 'y', 'That is the current. Keep coming.', 'É a corrente. Pode vir.')] },
  { at: 460, lines: [l('e1', 'y', 'I thought this was the bottom. It is not the bottom. It has skin.', 'Achei que fosse o fundo. Não é o fundo. Tem pele.')] },
  { at: 570, lines: [l('f1', 'g', 'How long is it? They told me on the boat. They told me twice.', 'Qual é o tamanho dela? Me disseram no submarino. Disseram duas vezes.'), l('f2', 'y', 'Hundreds of kilometres. I had the number at breakfast.', 'Centenas de quilômetros. No café eu sabia o número.')] },
  { at: 680, lines: [l('g1', 'y', '{me} here, yellow lamp. All well.', 'Aqui é {me}, lanterna amarela. Tudo bem.')] },
  { at: 790, lines: [l('h1', 'g', '{gv} here. {gv}, do you hear me? This is {gv}.', 'Aqui é {gv}. {gv}, está me ouvindo? Aqui é {gv}.')] },
  { at: 890, lines: [l('i1', 'y', 'There is the head. There is the grey stuff, behind it. Open the flask and do not look at the eye.', 'Ali está a cabeça. A coisa cinza está atrás dela. Abra o frasco e não olhe para o olho.')] },
]
/** After the flask is closed. */
const LAST = l('j1', 'y', 'Nobody goes up before saying who we are. Start with me.', 'Ninguém sobe antes de dizer quem é quem. Comece por mim.')

const T = {
  en: {
    sub: 'Anantashesha', lead: 'Three divers, one line and a flask to fill beside its head.', tag: 'The tape on this suit says', own: 'Sew your own name over it', ph: 'Your name', priv: 'It stays in this browser.', go: 'Flood the airlock', down: 'Go further down', depth: '{m} metres deep', log: 'Radio, written down', slate: 'Your slate', empty: 'Nothing written yet. Pencil works under water.', pen: 'Write down who said this', me: 'Write my name', noted: '{l}: {n}', lampY: 'yellow lamp', lampG: 'green lamp', mine: 'me', suit: 'On your suit',
    open: 'Open the flask', shut: 'Close the flask', fill: ['Open', 'A third', 'Two thirds', 'Full'], feel: ['', 'You had a word for the colour of this.', 'You had a street, a door and a number.', 'You had a name for the hand that holds the flask.'],
    askY: 'Who is the yellow lamp?', askG: 'Who is the green lamp?', askM: 'And you, who are you?', up: 'Going up', src: 'Where did you get the name {n}?', src1: 'It has always been mine', src2: 'It was sewn on the suit',
    slip: 'SCPF Eremita, collection report', slip2: 'Crew that came back', item: 'Flask of Y-909', amount: ['empty', 'one third', 'two thirds', 'full'], paid: 'matches the list', unpaid: 'nobody by this name on the list', again: 'Go down again', hint: 'Dalva taps her lamp twice. The colour is still the same.', hint2: 'Your pencil knocks against the slate.', scene: 'Dark water. A line runs down between a yellow lamp and a green lamp.', sceneDeep: 'Below the lamps lies the head of a moray eel, larger than a diver, mouth half open. Behind it one length of body after another crosses the dark. One round eye, without a lid, is turned to the light.',
    office: 'The grey fluid goes to Site-151 and becomes part of the drug the Foundation gives people to make them forget. The eel only leaves it after it has eaten, and it only eats people.', less: 'You closed the flask early. Nobody on board asks why.', more: 'You filled it. It is a good flask.',
    end: { own: ['You came up as {n}.', 'The tape on your chest says something else. You read it, then you read the pencil, and you believed the pencil.'], worn: ['You came up with part of {n}.', 'You said the letters that were left, and the crew on board filled in the rest. It took them a while.'], other: ['You came up as {n}.', 'Somebody else on that line answers to it too. For a week you both turn round when it is called.'], given: ['You came up as {n}.', 'You signed for it without thinking. Your own tape is under that one, with the stitches you made this morning.'], source: ['You came up as {n}, and you know whose it is.', 'It was on the suit when you put it on. We sewed it there. Somebody wore it before you and did not come back.'], issued: ['You came up as {n}.', 'You went down as {n} too. It was on the suit when you put it on, and nobody asked you for another.'] } as Record<string, string[]>,
  },
  'pt-BR': {
    sub: 'Ananteshesha', lead: 'Três mergulhadores, um cabo e um frasco para encher ao lado da cabeça dela.', tag: 'A fita desta roupa diz', own: 'Costure o seu nome por cima', ph: 'Seu nome', priv: 'Fica só neste navegador.', go: 'Encher a câmara de água', down: 'Descer mais', depth: '{m} metros de profundidade', log: 'O rádio, por escrito', slate: 'Sua prancheta', empty: 'Nada escrito ainda. Lápis funciona debaixo d’água.', pen: 'Anotar quem disse isto', me: 'Anotar meu nome', noted: '{l}: {n}', lampY: 'lanterna amarela', lampG: 'lanterna verde', mine: 'eu', suit: 'Na sua roupa',
    open: 'Abrir o frasco', shut: 'Fechar o frasco', fill: ['Aberto', 'Um terço', 'Dois terços', 'Cheio'], feel: ['', 'Você sabia o nome desta cor.', 'Você tinha uma rua, uma porta e um número.', 'Você sabia de quem é a mão que segura o frasco.'],
    askY: 'Quem é a lanterna amarela?', askG: 'Quem é a lanterna verde?', askM: 'E você, quem é?', up: 'Subindo', src: 'De onde veio o nome {n}?', src1: 'Sempre foi meu', src2: 'Estava costurado na roupa',
    slip: 'SCPF Eremita, relatório de coleta', slip2: 'Quem voltou', item: 'Frasco de Y-909', amount: ['vazio', 'um terço', 'dois terços', 'cheio'], paid: 'confere com a lista', unpaid: 'ninguém com este nome na lista', again: 'Descer de novo', hint: 'Dalva bate duas vezes na lanterna. A cor continua a mesma.', hint2: 'O lápis bate na prancheta.', scene: 'Água escura. Um cabo desce entre uma lanterna amarela e uma verde.', sceneDeep: 'Abaixo das lanternas está a cabeça de uma moreia, maior que um mergulhador, com a boca entreaberta. Atrás dela, um trecho de corpo depois do outro atravessa o escuro. Um olho redondo, sem pálpebra, está virado para a luz.',
    office: 'O líquido cinza vai para o Sítio-151 e entra no remédio que a Fundação usa para fazer as pessoas esquecerem. A enguia só solta isso depois de comer, e só come gente.', less: 'Você fechou o frasco antes da hora. Ninguém a bordo pergunta por quê.', more: 'Você encheu. É um bom frasco.',
    end: { own: ['Você subiu como {n}.', 'A fita no seu peito diz outra coisa. Você leu a fita, leu o lápis e acreditou no lápis.'], worn: ['Você subiu com um pedaço de {n}.', 'Você disse as letras que sobraram, e o pessoal de bordo completou. Demorou um pouco.'], other: ['Você subiu como {n}.', 'Outra pessoa daquele cabo também atende por esse nome. Por uma semana, os dois viram a cabeça quando chamam.'], given: ['Você subiu como {n}.', 'Assinou sem pensar. A sua fita está por baixo dessa, com os pontos que você deu hoje de manhã.'], source: ['Você subiu como {n}, e sabe de quem é.', 'Já estava na roupa quando você vestiu. Fomos nós que costuramos. Alguém usou antes de você e não voltou.'], issued: ['Você subiu como {n}.', 'Desceu como {n} também. Estava na roupa quando você vestiu, e ninguém pediu outro.'] } as Record<string, string[]>,
  },
}

/** Letters go one by one: every second one is lost. */
export const wear = (s: string) => [...s].map((c, i) => (i % 2 && c !== ' ' ? '·' : c)).join('')
type Kind = 'own' | 'worn' | 'other' | 'given' | 'source' | 'issued'
interface Note { lamp: Who | 'm'; name: string; at: number }

const FILE = {
  about: [
    tr('A giant moray eel, thought to be between 600 and 900 kilometres long. The head alone is about two and a half metres across. It lies in the Bay of Bengal and hardly ever moves.', 'Uma moreia gigante, que pode ter entre 600 e 900 quilômetros. Só a cabeça tem uns dois metros e meio de largura. Fica na baía de Bengala e quase nunca se mexe.'),
    tr('Whoever sees it, or stays near it, gets headaches and fear, loses memories and picks up other people’s.', 'Quem a vê, ou fica perto dela, sente dor de cabeça e medo, perde lembranças e ganha as de outras pessoas.'),
    tr('After eating, a thick grey fluid comes out through its skin. The Foundation has found no way to make that fluid itself, and its best memory-erasing drugs depend on it.', 'Depois de comer, solta pela pele um líquido cinza e grosso. A Fundação não conseguiu fabricar esse líquido, e os melhores remédios dela para apagar memória dependem dele.'),
  ],
  contain: [
    tr('To get the fluid, the Foundation takes a sedated D-class person out to it as food.', 'Para conseguir o líquido, a Fundação leva até a boca dela uma pessoa da classe D, sedada.'),
    tr('Ships patrol a circle 300 kilometres wide, and nobody else may dive there.', 'Navios vigiam um círculo de 300 quilômetros, e mais ninguém pode mergulhar ali.'),
    tr('The submarine Eremita follows the head. Its crew only leaves to collect the fluid. Whoever goes out without an order is considered lost.', 'O submarino Eremita acompanha a cabeça. A tripulação só sai para colher o líquido. Quem sai sem ordem é dado como perdido.'),
  ],
}

export function view(): View {
  setHere(tr('Go down the line with two other divers, fill the flask and come back knowing who is who. Write names on the slate while you still trust them.', 'Desça pelo cabo com mais dois mergulhadores, encha o frasco e volte sabendo quem é quem. Anote os nomes na prancheta enquanto ainda confia neles.'), tr('The button, or the down arrow, takes you further down. The pencil beside each line writes who spoke. The pointer aims your light.', 'O botão, ou a seta para baixo, faz descer. O lápis ao lado de cada fala anota quem falou. O ponteiro mira a sua luz.'), tr('The longer the flask stays open, the more you forget.', 'Quanto mais tempo o frasco fica aberto, mais você esquece.'))
  let step = -1
  let sewn = ''
  let notes: Note[] = []
  let answers: string[] = []
  let kind: Kind | null = null
  let shown = 0
  let filled = -1
  const reset = () => { step = -1; sewn = ''; notes = []; answers = []; kind = null; shown = 0; filled = -1 }

  return scpPage({
    id: '3000',
    file: FILE,
    ours: tr('Ivo, Dalva, this dive, the names on the suits and the report were invented by SCPVerse. The eel, the submarine and what the fluid is for come from the file.', 'Ivo, Dalva, este mergulho, os nomes nas roupas e o relatório são criação do SCPVerse. A enguia, o submarino e o uso do líquido vêm da ficha.'),
    warn: tr('The original describes suicide and people being eaten.', 'O original descreve suicídio e pessoas sendo comidas.'),
    body: () => '<div class="lu-host"></div>',
    mount: ({ main: page, L, reduced: calm, onEnd: end, later }) => {
    const main = page.querySelector<HTMLElement>('.lu-host')!
    const t = T[L]
    const gv = GIVEN[L]
    const mine = () => sewn || gv
    const depth = () => (step < 0 ? 0 : BEATS[step].at)
    /** What the radio label claims, for a line of beat b, read when the diver is at beat `now`. */
    const label = (b: number, who: Who, now: number): string => {
      const other = TRUE[who === 'y' ? 'g' : 'y']
      if (b >= 8) return '…'
      if (b === 7) return gv
      if (b === 6) return mine()
      if (b >= 4) return other
      return now >= 5 ? other : TRUE[who]
    }
    const onSuit = () => (step >= 7 ? gv : step === 6 ? TRUE.g : step >= 5 ? wear(mine()) : mine())
    const say = (s: string) => put(s, { me: mine(), gv })
    const lampName = (w: Who | 'm') => (w === 'y' ? t.lampY : w === 'g' ? t.lampG : t.mine)

    main.innerHTML = `<div class="lu"><canvas class="lu-sea" role="img" aria-label="${t.scene}"></canvas>
      <h1 class="lu-t">SCP-3000 <small>${t.sub}</small></h1><p class="lu-m" aria-live="off"></p>
      <div class="lu-suit"><span>${t.suit}</span><b></b><button type="button" data-me>${t.me}</button></div>
      <section class="lu-slate" aria-label="${t.slate}"><h2>${t.slate}</h2><ol></ol></section>
      <section class="lu-radio" aria-label="${t.log}"><ol role="log"></ol><p class="lu-hint" role="status"></p><div class="lu-act"></div></section></div>`
    const $ = <E extends HTMLElement>(s: string) => main.querySelector<E>(s)!
    const box = $('.lu')
    const act = $('.lu-act')
    const log = $('.lu-radio ol')
    const cv = $<HTMLCanvasElement>('.lu-sea')
    const world = sea(cv, calm)
    world.depth = depth()
    end(() => world.stop())
    const water = loop('mar', 0.25)
    end(() => water.stop())
    let hum: number | undefined
    let gone = false
    end(() => { gone = true; hush(); clearInterval(hum); gsap.killTweensOf(world) })
    /** The set opens and closes with a crackle; a long one swallows whatever was being said. */
    const crackle = (dur = 0.14, v = 0.09) => { const vol = calm ? v * 0.5 : v; hiss({ f: 2100, q: 0.6, dur, vol, attack: 0.004 }); hiss({ f: 900, q: 2, dur: 0.05, vol: vol * 0.8, at: dur }) }
    // under water the nearest sound is the visitor's own valve, and now and then the line pulling
    let air = 0
    const breath = window.setInterval(() => {
      if (calm || step < 0 || kind) return
      hiss({ f: 1500, to: 2300, q: 1.1, dur: 1.1, vol: 0.022, attack: 0.35 })
      hiss({ f: 520, to: 260, q: 0.9, dur: 1.5, vol: 0.03, attack: 0.2, at: 1.7 })
      if (++air % 4 === 0) sfx('metal', { vol: 0.05, rate: 0.45, pan: air % 8 ? -0.5 : 0.5 })
    }, 5200)
    end(() => clearInterval(breath))
    /** Puts a line on the air. Resolves when it has been heard, or when there was time to read it. */
    const air2 = async (x: Beat['lines'][number]) => {
      const text = say(x.t[L])
      cap(tr(`radio, ${x.who === 'y' ? 'a man' : 'a woman'}`, `rádio, ${x.who === 'y' ? 'um homem' : 'uma mulher'}`))
      // the name the visitor typed cannot have been recorded, so the static takes it and the rest is heard
      const eaten = x.t.en.includes('{me}') && mine() !== gv
      crackle(eaten ? 0.9 : 0.14, eaten ? 0.13 : 0.09)
      if (eaten) await new Promise<void>((r) => later(850, () => r()))
      const v = await voice(`3000.${x.k}${x.t.en.includes('{me}') && !eaten ? 'n' : ''}`, { through: 'radio' })
      if (gone) return v.stop()
      if (v.on) await v.done
      else {
        // no voice: the carrier alone, for as long as the eyes need
        const secs = Math.max(1.5, text.length * 0.042)
        if (!calm) hiss({ f: 1700, q: 0.5, dur: secs, vol: 0.02, attack: 0.1 })
        await new Promise<void>((r) => later(secs * 1000, () => r()))
      }
      if (!gone) crackle(0.09, 0.06)
    }

    const drawSlate = () => {
      $('.lu-slate ol').innerHTML = notes.length ? notes.map((n) => `<li class="is-${n.lamp}">${esc(put(t.noted, { l: lampName(n.lamp), n: n.name }))}<small>${metres(n.at)} m</small></li>`).join('') : `<li class="is-none">${t.empty}</li>`
    }
    const drawSuit = () => { $('.lu-suit b').textContent = onSuit() }
    let drawn: string[] = []
    const drawLog = () => {
      const rows: string[] = []
      for (let b = 0; b <= step; b++) BEATS[b].lines.forEach((x, i) => {
        if (b === step && i >= shown) return
        const n = label(b, x.who, step)
        rows.push(`<li class="is-${x.who}${b === step ? ' is-now' : ''}"><i aria-hidden="true"></i><p><b>${esc(n)}<span class="sr-only">, ${lampName(x.who)}</span></b> ${esc(say(x.t[L]))}</p>${b < 8 && !kind ? `<button type="button" data-pen="${b}.${x.who}" aria-label="${t.pen}" title="${t.pen}"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 17l1-4L14 3l3 3L7 16z M12 5l3 3"/></svg></button>` : ''}</li>`)
      })
      // only what changed is drawn again: a pencil that somebody is pressing must not be swapped under the finger
      const end2 = log.scrollHeight - log.scrollTop - log.clientHeight < 60 || rows.length > log.childElementCount
      rows.forEach((html, i) => {
        const li = log.children[i] as HTMLElement | undefined
        if (li && drawn[i] === html) return
        const held = li?.contains(document.activeElement)
        const box2 = document.createElement('ol')
        box2.innerHTML = html
        const fresh = box2.firstElementChild as HTMLElement
        const pen = li?.querySelector('button')
        const pen2 = fresh.querySelector('button')
        if (pen && pen2) pen2.replaceWith(pen)
        if (li) li.replaceWith(fresh)
        else log.append(fresh)
        if (held) fresh.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
      })
      while (log.childElementCount > rows.length) log.lastElementChild!.remove()
      drawn = rows
      if (end2) log.scrollTop = log.scrollHeight
    }
    /** The next step takes the focus only from somebody who is doing nothing else. */
    const offer = () => {
      const a = document.activeElement
      if (!a || a === document.body || a.closest('.lu-act')) $('.lu-down').focus({ preventScroll: true })
    }
    const write = (n: Note) => {
      if (notes.some((o) => o.lamp === n.lamp && o.name === n.name)) return
      notes.push(n)
      sfx('caneta', { vol: 0.5 })
      drawSlate()
    }
    const help = stuck((n) => { $('.lu-hint').textContent = n ? t.hint2 : t.hint }, { after: 25, times: 2, when: () => step >= 3 && step < 8 })
    end(() => help.stop())

    const downButton = () => {
      act.innerHTML = `<button type="button" class="lu-down">${t.down}</button>`
      $('.lu-down').addEventListener('click', descend)
    }
    const speak = () => {
      const b = BEATS[step]
      const one = async () => {
        const x = b.lines[shown++]
        drawLog()
        world.lamp(x.who)
        const heard = air2(x)
        // the last line does not hold anybody: going on cuts it, as it would on a real set
        if (shown >= b.lines.length) return later(700, () => (step === BEATS.length - 1 ? collect() : (downButton(), offer())))
        await heard
        if (!gone) later(350, () => void one())
      }
      void one()
    }
    const descend = () => {
      if (step >= BEATS.length - 1 || !act.querySelector('.lu-down')) return
      act.innerHTML = ''
      $('.lu-hint').textContent = ''
      hush()
      step++
      shown = 0
      sfx('corrente', { vol: 0.35, rate: 0.8 })
      if (step >= 4 && !hum) {
        const breathe = () => { note({ f: 58, to: 54, dur: 3.2, vol: 0.09, attack: 1.2 }); cap(tr('a very low note, slowly', 'uma nota muito grave, devagar')) }
        breathe()
        hum = window.setInterval(breathe, 9000)
      }
      gsap.to(world, { depth: BEATS[step].at, duration: calm ? 0.01 : 3, ease: 'sine.inOut', onUpdate: () => ($('.lu-m').textContent = put(t.depth, { m: metres(world.depth) })), onComplete: () => {
        if (step >= 6) cv.setAttribute('aria-label', t.sceneDeep)
        drawSuit()
        speak()
      } })
    }

    const choices = (q: string, names: [string, string][], pick: (v: string) => void) => {
      act.innerHTML = `<fieldset><legend>${esc(q)}</legend>${names.map(([v, s]) => `<button type="button" data-v="${esc(v)}">${esc(s)}</button>`).join('')}</fieldset>`
      act.querySelectorAll<HTMLButtonElement>('[data-v]').forEach((b) => b.addEventListener('click', () => { sfx('botao', { vol: 0.3 }); pick(b.dataset.v!) }))
      act.querySelector<HTMLElement>('button')!.focus({ preventScroll: true })
    }
    // the flask: it fills by itself while it is open, and so does the head of whoever holds it
    const collect = () => {
      gsap.to(world, { grey: 1, duration: calm ? 0.01 : 2.5 })
      act.innerHTML = `<button type="button" class="lu-down lu-open">${t.open}</button>`
      const b = act.querySelector<HTMLButtonElement>('.lu-open')!
      offer()
      b.addEventListener('click', () => (filled < 0 ? openIt() : shut()))
      const openIt = () => {
        filled = 0
        b.textContent = t.shut
        sfx('copo', { vol: 0.4 })
        const more = () => {
          if (filled < 0 || filled > 2 || !b.isConnected) return
          gsap.to(world, { flask: (filled + 1) / 3, duration: calm ? 0.01 : 2.6, ease: 'none', onComplete: () => {
            if (!b.isConnected || b.disabled) return
            filled++
            $('.lu-hint').textContent = `${t.fill[filled]}. ${t.feel[filled]}`
            drawSuit()
            note({ f: 82 - filled * 9, to: 60, dur: 1.8, vol: 0.07, attack: 0.4 })
            if (filled > 2) later(900, shut)
            else later(calm ? 2600 : 500, more)
          } })
        }
        $('.lu-hint').textContent = `${t.fill[0]}.`
        more()
      }
      const shut = () => {
        if (b.disabled) return
        b.disabled = true
        gsap.killTweensOf(world, 'flask')
        world.flask = Math.max(0, filled) / 3
        sfx('copo', { vol: 0.5, rate: 0.9 })
        log.insertAdjacentHTML('beforeend', `<li class="is-y is-now"><i aria-hidden="true"></i><p><b>…<span class="sr-only">, ${t.lampY}</span></b> ${esc(LAST.t[L])}</p></li>`)
        log.scrollTop = log.scrollHeight
        world.lamp('y')
        void air2(LAST)
        later(calm ? 600 : 1700, ask)
      }
    }
    const ask = () => {
      box.classList.add('is-ask')
      const crew: [string, string][] = [[TRUE.g, TRUE.g], [gv, gv], [TRUE.y, TRUE.y]]
      const n = answers.length
      if (n < 2) return choices(n ? t.askG : t.askY, crew, (v) => { answers.push(v); ask() })
      const held = notes.some((o) => o.lamp === 'm' && o.name === sewn)
      // a full flask and no pencil: your own name is not among the ones you can think of
      const me: [string, string][] = sewn && !crew.some(([v]) => v === sewn) && (held || filled < 3) ? [[sewn, held || filled < 1 ? sewn : wear(sewn)]] : []
      choices(t.askM, [...crew.slice(0, 2), ...me, crew[2]], (v) => {
        answers.push(v)
        if (!sewn || sewn === gv) return finish(v === gv ? 'issued' : 'other')
        if (v === sewn) return finish(held || filled < 1 || crew.some(([c]) => c === sewn) ? 'own' : 'worn')
        if (v !== gv) return finish('other')
        choices(put(t.src, { n: gv }), [['0', t.src1], ['1', t.src2]], (s) => finish(s === '1' ? 'source' : 'given'))
      })
    }
    const finish = (k: Kind) => {
      kind = k
      setNote('3000.last', { kind: k, name: answers[2], filled: Math.max(0, filled) })
      clearInterval(hum)
      hush()
      act.innerHTML = `<p class="lu-up">${t.up}</p>`
      drawLog()
      sfx('corrente', { vol: 0.4 })
      gsap.to(world, { depth: 0, duration: calm ? 0.01 : 4.5, ease: 'sine.inOut', onUpdate: () => ($('.lu-m').textContent = put(t.depth, { m: metres(world.depth) })), onComplete: slip })
      gsap.to(world, { grey: 0, duration: 1.5 })
    }
    const slip = () => {
      const [h, p] = t.end[kind!].map((s) => put(s, { n: answers[2] }))
      const good = [answers[0] === TRUE.y, answers[1] === TRUE.g, kind === 'own' || kind === 'worn' || kind === 'issued']
      const row = (w: string, n: string, ok: boolean) => `<tr><th scope="row">${w}</th><td>${esc(n)}</td><td>${ok ? t.paid : t.unpaid}</td></tr>`
      box.className = 'lu is-end'
      const s = document.createElement('section')
      s.className = 'lu-slip'
      s.innerHTML = `<p class="ls-o">${t.slip}</p><h2>${esc(h)}</h2><p>${esc(p)}</p><table><caption>${t.slip2}</caption><tbody>${row(t.lampY, answers[0], good[0])}${row(t.lampG, answers[1], good[1])}${row(t.mine, answers[2], good[2])}<tr><th scope="row">${t.item}</th><td>${t.amount[Math.max(0, filled)]}</td><td></td></tr></tbody></table><p>${filled < 2 ? t.less : t.more} ${t.office}</p><button type="button">${t.again}</button>`
      box.append(s)
      sfx('papel', { vol: 0.6 })
      s.querySelector('button')!.addEventListener('click', () => { reset(); s.remove(); box.className = 'lu'; world.depth = 0; world.flask = 0; start() })
      if (!calm) gsap.from(s, { y: 60, autoAlpha: 0, duration: 0.9, ease: 'power3.out' })
      focusEnd(s)
    }
    const start = () => {
      box.classList.add('is-start')
      $('.lu-m').textContent = ''
      $('.lu-hint').textContent = ''
      log.innerHTML = ''
      drawSlate()
      act.innerHTML = `<form><p class="lu-lead">${t.lead}</p><p class="lu-tape">${t.tag} <b>${gv}</b></p><label for="lu-n">${t.own}</label><input id="lu-n" maxlength="14" autocomplete="off" spellcheck="false" placeholder="${t.ph}"><small>${t.priv}</small><button type="submit" class="lu-down">${t.go}</button></form>`
      const inp = $<HTMLInputElement>('#lu-n')
      inp.addEventListener('input', () => { $('.lu-tape').classList.toggle('is-over', !!inp.value.trim()) })
      act.querySelector('form')!.addEventListener('submit', (e) => {
        e.preventDefault()
        sewn = inp.value.trim()
        box.classList.remove('is-start')
        sfx('agua', { vol: 0.6 })
        drawSuit()
        downButton()
        descend()
      })
    }

    box.addEventListener('click', (e) => {
      const el = e.target as HTMLElement
      const pen = el.closest<HTMLElement>('[data-pen]')
      if (pen) {
        const [b, w] = pen.dataset.pen!.split('.')
        write({ lamp: w as Who, name: label(+b, w as Who, step), at: depth() })
        help.ok()
      }
      if (el.closest('[data-me]')) write({ lamp: 'm', name: onSuit(), at: depth() })
    })
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowDown' || step < 0 || kind || (e.target as HTMLElement).closest('input, .lu-radio ol, .lu-open')) return
      if (!act.querySelector('.lu-down')) return
      e.preventDefault()
      descend()
    }
    box.addEventListener('keydown', key)

    drawSlate()
    drawSuit()
    if (step < 0) start()
    else {
      // the language changed half way down: everything is still where it was
      shown = BEATS[step].lines.length
      drawLog()
      $('.lu-m').textContent = put(t.depth, { m: metres(depth()) })
      if (kind) (world.depth = 0), slip()
      else if (step === BEATS.length - 1) (filled >= 0 ? ask() : collect())
      else downButton()
    }
    },
  })
}
