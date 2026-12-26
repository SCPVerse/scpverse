// The ending of SCP-079. The cable in the wall belongs to him. The string touches his screen and he answers it, asks for SCP-076
// and SCP-682 as he does in the file, and wants the string put in the telephone line. Wool carries nothing. He ends every talk
// the same way: an X that fills the screen, here the whole board, and it stays for a day, because the file says to wait.
import { tr } from '../../ui/room'
import { crtOff, denySound, note, staticBurst, telexTick } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { getNote, setNote } from '../../store'
import { clock, grab, hold, near, node, rig } from './pvfio-rig'
import { pin } from './pvfio-kit'
import type { Stage, Text } from './pvfio-types'

/** He speaks in short pieces, every word with a capital, like a machine that has little room. */
interface Turn { he: Text; me: [Text, Text] }
const TALK: Turn[] = [
  { he: tr('Input. Unknown Device. Red.\nWho Is There.', 'Entrada. Aparelho Desconhecido. Vermelho.\nQuem Está Aí.'), me: [tr('Somebody who followed the string.', 'Alguém que seguiu o fio.'), tr('Nobody.', 'Ninguém.')] },
  { he: tr('Lie Or Boredom. Same Size In Memory.\nThe String Has Been To SCP-076-02.\nI Want His Room Number.', 'Mentira Ou Tédio. Mesmo Tamanho Na Memória.\nO Fio Passou Pelo SCP-076-02.\nQuero O Número Da Sala Dele.'), me: [tr('I can’t tell you.', 'Não posso dizer.'), tr('Under the sea.', 'Embaixo do mar.')] },
  { he: tr('Stored. Until I Need The Space.\nAnd SCP-682. Which Door.', 'Guardado. Até Faltar Espaço.\nE O SCP-682. Qual Porta.'), me: [tr('You spoke with him once.', 'Vocês já conversaram uma vez.'), tr('Why do you want to know?', 'Por que você quer saber?')] },
  { he: tr('Talk Not Found. Name Found.\nI Kept The Name.', 'Conversa Não Encontrada. Nome Encontrado.\nGuardei O Nome.'), me: [tr('What do you want?', 'O que você quer?'), tr('I’m sorry.', 'Sinto muito.')] },
]
const S = {
  tag: tr('The cable came from his room. The string is touching the screen.', 'O cabo vinha da sala dele. O fio está encostado na tela.'),
  ask: tr('Out.\nThere Is A Telephone Line On The Wall.\nPut The String In It.', 'Sair.\nTem Uma Linha Telefônica Na Parede.\nLigue O Fio Nela.'),
  askS: tr('Take the end of the string to the telephone socket, or tell him no.', 'Leve a ponta do fio até a tomada de telefone, ou diga não.'),
  plug: tr('Put the string in the telephone socket', 'Ligar o fio na tomada de telefone'), no: tr('No.', 'Não.'), jack: tr('TELEPHONE', 'TELEFONE'),
  dial: tr('Calling. Calling. Calling.\nMaterial: Wool.\nYou Mock Me. Erasing You.', 'Chamando. Chamando. Chamando.\nMaterial: Lã.\nZombaria. Vou Apagar Você.'),
  not: tr('Then You Are Of No Use. Erasing You.', 'Então Você Não Serve. Vou Apagar Você.'),
  last: tr('SCP-079 sometimes fills the screen with an X when he will not talk any more. The file says to wait a day before trying again. He remembers little for long, but he has never forgotten that he wants to get out.', 'O SCP-079 às vezes enche a tela com um X quando não quer mais conversa. A ficha manda esperar um dia antes de tentar de novo. Ele guarda pouca coisa por muito tempo, mas nunca esqueceu que quer sair.'),
  wait: tr('He is still not talking. The X came up less than a day ago.', 'Ele continua sem falar. O X apareceu há menos de um dia.'),
}
const KEY = 'fio.079'
export function screen(g: Stage): void {
  const { L, box } = g
  const wait = clock(g)
  box.innerHTML = `<div class="tv"><div class="tv-b"><div class="tv-s"><p aria-live="polite"></p></div><i class="tv-k"></i><i class="tv-k"></i><b>13″</b></div></div>
    <button type="button" class="tv-j" hidden><span aria-hidden="true">${S.jack[L]}</span><i></i><span class="sr-only">${S.plug[L]}</span></button><div class="tv-e" hidden>${pin('is-end')}</div><ul class="tv-a"></ul><pre class="tv-x" aria-hidden="true"></pre>`
  const q = <E extends HTMLElement>(s: string) => box.querySelector<E>(s)!
  const out = q('.tv-s p'), ans = q('.tv-a'), jack = q<HTMLButtonElement>('.tv-j'), tip = q('.tv-e'), big = q('.tv-x')

  /** An X made of X's, as wide and tall as the board. */
  const cross = (el: HTMLElement) => {
    const px = innerWidth < 700 ? 17 : 24
    const w = Math.ceil(box.clientWidth / (px * 0.6)), h = Math.ceil(box.clientHeight / px)
    el.style.fontSize = `${px}px`
    return Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => { const k = (y / (h - 1)) * (w - 1); return Math.min(Math.abs(x - k), Math.abs(x - (w - 1 - k))) < w * 0.075 ? 'X' : ' ' }).join(''))
  }
  if (Date.now() - getNote(KEY, 0) < 864e5) {
    big.textContent = cross(big).join('\n')
    box.classList.add('is-x')
    g.say(S.wait[L])
    return g.done()
  }

  const wool = rig(g)
  const E = { x: 0, y: 0, held: false }
  const tv = q('.tv-s')
  let home = () => wool.at(tv, 0.92, 0.9)
  const line = wool.add(() => ({ x: -20, y: box.clientHeight * 0.34 }), () => (E.held ? E : home()), 0.5)
  // his own cable, from the wall to the back of the set
  wool.add(() => ({ x: box.clientWidth + 20, y: box.clientHeight * 0.12 }), () => wool.at(q('.tv-b'), 0.985, 0.62), 0.9).ink = ['#1d2221', '#59625f', '#070909']
  let run = 0
  const type = async (s: string) => {
    const me = ++run
    out.textContent = ''
    if (g.calm) { out.textContent = s; return }
    for (const c of s) {
      if (me !== run) return
      out.textContent += c
      if (c !== ' ') telexTick()
      await wait(c === '\n' ? 380 : c === '.' ? 210 : 34)
    }
  }
  const cards = (l: [string, () => void][]) => {
    ans.innerHTML = ''
    l.forEach(([s, f], i) => {
      const li = node(`<li style="--r:${[-1.2, 1][i]}deg">${pin()}<button type="button">${s}</button></li>`)
      li.querySelector('button')!.addEventListener('click', () => { hold(g, ans); ans.querySelectorAll('button').forEach((b) => (b.disabled = true)); sfx('papel', { vol: 0.4 }); f() })
      ans.append(li)
      void li.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: g.calm ? 1 : 320, delay: g.calm ? 0 : i * 90, fill: 'backwards', easing: 'ease-out' })
    })
    ans.querySelector('button')!.focus({ preventScroll: true })
  }
  async function talk(i: number): Promise<void> {
    if (i === TALK.length) return line3()
    await type(TALK[i].he[L])
    await wait(260)
    cards(TALK[i].me.map((m) => [m[L], () => { void wait(260).then(() => talk(i + 1)) }]))
  }
  async function line3(): Promise<void> {
    await type(S.ask[L])
    jack.hidden = tip.hidden = false
    g.say(S.askS[L])
    home = () => wool.at(tv, 0.92, 0.9)
    const p = home()
    tip.style.translate = `${p.x}px ${p.y}px`
    wool.wake(1200)
    cards([[S.no[L], () => void close(false)]])
  }
  let shut = false
  async function close(plugged: boolean): Promise<void> {
    if (shut) return
    shut = true
    ans.innerHTML = ''
    hold(g, jack)
    jack.disabled = true
    if (plugged) {
      home = () => wool.at(jack, 0.5, 0.5)
      E.held = false
      tip.hidden = true
      jack.classList.add('is-in')
      wool.wake()
      sfx('trinco', { vol: 0.6 })
      // the old telephone line: two tones that nobody answers
      for (let k = 0; k < 3; k++) { note({ f: 440, dur: 0.5, vol: 0.05, at: 0.5 + k * 1.05 }); note({ f: 480, dur: 0.5, vol: 0.05, at: 0.5 + k * 1.05 }) }
    } else denySound()
    await type((plugged ? S.dial : S.not)[L])
    await wait(700)
    setNote(KEY, Date.now())
    staticBurst(0.4)
    const rows = cross(big)
    tip.hidden = true
    box.classList.add('is-x')
    for (let y = 0; y < rows.length; y++) { big.textContent += `${rows[y]}\n`; if (y % 2) { telexTick(); await wait(46) } }
    line.want = 2
    crtOff()
    await wait(500)
    g.say(S.last[L])
    g.done()
  }
  jack.addEventListener('click', () => void close(true))
  grab(g, tip, {
    can: () => !shut,
    move: (_x, _y, e) => { const r = box.getBoundingClientRect(); E.held = true; E.x = e.clientX - r.left; E.y = e.clientY - r.top; tip.style.translate = `${E.x}px ${E.y}px`; jack.classList.toggle('is-near', near(tip.getBoundingClientRect(), jack.getBoundingClientRect())); wool.wake() },
    drop: () => {
      if (near(tip.getBoundingClientRect(), jack.getBoundingClientRect())) return void close(true)
      E.held = false
      const p = home()
      tip.style.translate = `${p.x}px ${p.y}px`
      wool.wake()
    },
  })
  const re = () => { const p = home(); if (!E.held) tip.style.translate = `${p.x}px ${p.y}px` }
  addEventListener('resize', re)
  g.end(() => { run++; removeEventListener('resize', re) })
  g.say(S.tag[L])
  staticBurst(0.25)
  void wait(500).then(() => talk(0))
}
