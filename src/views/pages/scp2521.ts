// SCP-2521 (S15): a page without a single word. Every sign here is ours. It takes whatever is written
// about it; a drawing it cannot read, so drawings stay.
import './scp2521.css'
import { gsap } from 'gsap'
import { scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { acsSigns } from '../../ui/acs-bar'
import { acsOf } from '../../ui/acs-of'

const man = (x: number, y: number, s = 1, arm = '') => `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-128" r="21"/><path d="M-26-100h52q12 0 12 14v58h-14V0h-20v-26h-8V0h-20v-28h-14v-58q0-14 12-14z"/>${arm}</g>`
const talk = '<path d="M30-94 66-124l9 11-34 34z"/>'
/** Tall, dark, too many arms. */
const it = (x: number, y: number, s = 1, reach = '') => `<g class="it" transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0C-40-120-46-230-20-300-14-330 14-330 20-300 46-230 40-120 30 0z"/><path class="it-a" d="M-24-232q-60 34-52 118 4 52-26 112M-28-190q-34 60-16 104 14 48-10 84M24-232q60 34 52 118-4 52 26 112M28-190q34 60 16 104-14 48 10 84${reach}"/><circle class="it-e" cx="-7" cy="-286" r="4.500"/><circle class="it-e" cx="8" cy="-286" r="4.500"/></g>`
const mini = (x: number, y: number, s: number) => it(x, y, s)
const page = (x: number, y: number, s = 1, inner = '<path class="ln" d="M-30-62h60M-30-42h60M-30-22h60M-30-2h34"/>') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46-92H26l22 22V30h-94z"/>${inner}</g>`
const bubble = (x: number, y: number, inner: string, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-74-66H74q14 0 14 14V28q0 14-14 14H-18l-34 32V42h-22q-14 0-14-14v-80q0-14 14-14z"/>${inner}</g>`
const no = (x: number, y: number, r = 60) => `<g class="no" transform="translate(${x} ${y})"><circle r="${r}"/><path d="M${-r * 0.7}-${r * 0.7} ${r * 0.7} ${r * 0.7}"/></g>`
const ok = (x: number, y: number) => `<g class="ok" transform="translate(${x} ${y})"><circle r="52"/><path d="M-24 2-6 22 27-20"/></g>`
const arrow = (x: number, y: number) => `<path class="ar" d="M${x} ${y}h54m-22-22 22 22-22 22"/>`
const cell = (x: number, y: number, s: number, broken = false) => `<g class="bx" transform="translate(${x} ${y}) scale(${s})"><path d="M-90-340H90V10H-90z"${broken ? ' stroke-dasharray="70 34 120 46"' : ''}/></g>`
const f = (s: string, w = 800) => `<svg viewBox="0 0 ${w} 420" aria-hidden="true">${s}</svg>`

/** The story, one sign after another. */
const SIGNS = [
  // it was put in a cell; no cell holds it
  f(cell(190, 390, 1) + it(190, 390, 0.94) + arrow(335, 220) + cell(560, 390, 1, true) + it(690, 390, 0.94)),
  // someone speaks about it; it comes; someone is missing
  f(man(120, 390, 1.35, talk) + bubble(296, 130, mini(0, 34, 0.26), 1.05) + arrow(430, 250) + it(600, 390, 1.06, 'M24-240q96-40 116 90') + `<g class="gone">${man(740, 390, 1.35)}</g>`),
  // someone writes about it; the paper is gone
  f(man(110, 390, 1.35, talk) + page(262, 300, 1.35) + `<path class="pen" d="M176 262 214 300"/>` + arrow(372, 250) + it(560, 390, 1.06, 'M24-240q70-10 120 20') + page(712, 196, 0.95)),
  // several people, one of them speaks: that one is gone, the others stay
  f([80, 190, 300].map((x) => man(x, 390, 1.1)).join('') + bubble(214, 96, '<path class="ln" d="M-46-26h92M-46-4h92"/>', 0.9) + arrow(400, 250) + it(545, 390, 1) + man(664, 390, 0.62) + `<g class="gone">${man(717, 390, 0.62)}</g>` + man(770, 390, 0.62)),
  // but a drawing means nothing to it
  f(man(100, 390, 1.35, talk) + page(250, 300, 1.4, mini(0, 22, 0.33)) + arrow(372, 250) + it(520, 390, 1.06) + page(690, 300, 1.4, mini(0, 22, 0.33)) + '<path class="sw" d="M536 40q26-30 40 2t-26 22q-16-10-2-20"/>'),
  // so: do not say, do not write, draw
  f(bubble(140, 176, '<path class="ln" d="M-46-26h92M-46-4h92"/>', 1.1) + no(140, 170, 118) + page(400, 220, 1.7) + no(400, 170, 118) + page(664, 220, 1.7, mini(0, 22, 0.33)) + ok(744, 322)),
]
/** The same story for whoever hears the page: signs again, never a word of ours. */
const HEARD = ['🔒👤 → 🔓👤', '🧍🗣👤 → 👤 🧍❌', '🧍✍📄 → 👤 📄❌', '🧍🧍🧍🗣 → 👤 🧍❌🧍', '🧍🎨🖼 → 👤❓ 🖼', '🗣❌ ✍❌ 🎨✅']
const motif = (i: number) => {
  // one shape of sound per sign: the thing is always the low one
  const say = (k: number) => note({ f: 520 + k * 60, dur: 0.1, vol: 0.06, type: 'triangle', at: k * 0.12 })
  const low = (at: number) => {
    note({ f: 74, to: 52, dur: 1, vol: 0.13, at, attack: 0.2 })
    hush({ f: 900, to: 200, dur: 0.5, vol: 0.12, at: at + 0.3, attack: 0.2 })
  }
  const pen = (at: number) => [0, 1, 2].forEach((k) => hush({ f: 3800, to: 2900, q: 3, dur: 0.1, vol: 0.1, at: at + k * 0.14 }))
  if (i === 0) [0, 1, 2].forEach((k) => note({ f: 1400, dur: 0.16, vol: 0.04, at: k * 0.2, type: 'square' }))
  if (i === 1 || i === 3) [0, 1, 2, ...(i === 3 ? [3, 4] : [])].forEach(say)
  if (i === 2 || i === 4) pen(0)
  if (i < 4) low(0.8)
  else [0, 4, 7].forEach((n, k) => note({ f: 392 * 2 ** (n / 12), dur: 0.4, vol: 0.06, at: 0.6 + k * 0.12, type: 'triangle' }))
}

function mount(ctx: PageCtx) {
  const { root, main, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  root.lang = 'zxx' // no linguistic content
  // opening titles: a pencil, the globe, a finger on the lips
  if (!reduced) {
    const o = document.createElement('div')
    o.className = 'w-op'
    o.setAttribute('aria-hidden', 'true')
    o.innerHTML = [
      '<svg viewBox="0 0 200 200"><path d="M40 160l14-46 74-74 32 32-74 74z"/><path class="ln" d="M112 56l32 32M54 114l32 32"/></svg>',
      '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="74"/><path class="ln" d="M26 100h148M100 26c-46 44-46 104 0 148M100 26c46 44 46 104 0 148M40 60h120M40 140h120"/></svg>',
      '<svg viewBox="0 0 200 200"><path d="M24 104q40-46 62-22 14 12 28 0 22-24 62 22-40 44-76 44t-76-44z"/><path class="fg" d="M88 196V70q0-14 13-14t13 14v126z"/></svg>',
    ].join('')
    root.append(o)
    const tl = gsap.timeline({ onComplete: () => o.remove() })
    ;[...o.children].forEach((c, i) => {
      tl.set(c, { opacity: 1 }, i * 0.85).fromTo(c, { scale: 0.86 }, { scale: 1, duration: 0.85, ease: 'power2.out' }, i * 0.85).set(c, { opacity: 0 }, (i + 1) * 0.85)
    })
    tl.to(o, { yPercent: -100, duration: 0.5, ease: 'expo.inOut' })
    // a finger, the mouse or a key ends the titles, and the press still lands on what is underneath: one press on the
    // arrow at the top goes back, even in the first second (the curtain itself lets the pointer through)
    const skip = () => tl.progress(1)
    addEventListener('pointerdown', skip, { once: true })
    addEventListener('keydown', skip, { once: true })
    ctx.onEnd(() => {
      removeEventListener('pointerdown', skip)
      removeEventListener('keydown', skip)
      tl.kill()
      o.remove()
    })
  }
  const signs = [...main.querySelectorAll<HTMLElement>('.w-s')]
  const io = new IntersectionObserver((en) => en.forEach((e) => {
    if (!e.isIntersecting || e.target.classList.contains('is-on')) return
    e.target.classList.add('is-on')
    motif(signs.indexOf(e.target as HTMLElement))
  }), { threshold: 0.55 })
  signs.forEach((s, i) => {
    io.observe(s)
    s.addEventListener('focus', () => motif(i))
    s.addEventListener('click', () => motif(i))
  })
  ctx.onEnd(() => io.disconnect())

  // letters: it takes them one by one, and then the place they were written on
  const inp = $<HTMLInputElement>('.w-k input')
  const desk = $('.w-k')
  const air = $('.w-air')
  let taken = 0
  const grab = (ch: string) => {
    const l = document.createElement('b')
    l.textContent = ch
    air.append(l)
    const W = air.clientWidth
    const H = air.clientHeight
    const x = 30 + ((taken * 67) % Math.max(60, W * 0.62))
    const y = H * (0.3 + ((taken * 37) % 40) / 100)
    gsap.set(l, { x, y })
    const svg = air.querySelector('path')!
    taken++
    hush({ f: 700, to: 160, dur: 0.5, vol: 0.2, at: reduced ? 0 : 0.45, attack: 0.1 })
    if (reduced) {
      ctx.later(500, () => l.remove())
      return
    }
    const p = { k: 0 }
    const arm = () => {
      const ax = W + 40 - (W + 40 - x - 24) * p.k
      const ay = H * 0.9 + (y + 26 - H * 0.9) * p.k
      svg.setAttribute('d', `M${W + 60} ${H * 0.95}Q${(W + ax) / 2} ${ay - 90 * p.k} ${ax} ${ay}`)
    }
    gsap.timeline({ onComplete: () => l.remove() })
      .to(p, { k: 1, duration: 0.42, delay: 0.32, ease: 'power3.in', onUpdate: arm })
      .to(p, { k: 0, duration: 0.45, ease: 'power2.in', onUpdate: arm })
      .to(l, { x: W + 80, y: H * 0.9, rotate: 40, duration: 0.45, ease: 'power2.in' }, '<')
  }
  inp.addEventListener('input', () => {
    const v = inp.value.trim()
    inp.value = ''
    if (taken > 22) return
    ;[...v].slice(0, 6).forEach((c) => grab(c))
    if (taken > 14) {
      taken = 99
      inp.readOnly = true // not "disabled": whoever is writing keeps the focus
      ctx.later(900, () => {
        desk.classList.add('is-gone')
        note({ f: 60, to: 34, dur: 2, vol: 0.2, attack: 0.1 })
        hush({ f: 400, to: 60, type: 'lowpass', dur: 1.4, vol: 0.4 })
      })
      ctx.later(9000, () => {
        desk.classList.remove('is-gone')
        inp.readOnly = false
        taken = 0
      })
    }
  })

  // drawing: it looks, and it does not understand
  const cv = $<HTMLCanvasElement>('.w-d canvas')
  const g = cv.getContext('2d')!
  const pen = () => {
    g.strokeStyle = '#fff'
    g.lineWidth = 9
    g.lineCap = g.lineJoin = 'round'
  }
  cv.width = 900
  cv.height = 640
  pen()
  const old = getNote('2521.draw', '')
  if (old.startsWith('data:image/png')) {
    const im = new Image()
    im.onload = () => g.drawImage(im, 0, 0)
    im.src = old
  }
  let at: [number, number] | null = null
  const pos = (e: PointerEvent): [number, number] => {
    const r = cv.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * cv.width, ((e.clientY - r.top) / r.height) * cv.height]
  }
  // the ghost of a stroke: a pencil draws a house, slowly, until the first touch. A picture, never a letter
  const hint = $<HTMLElement>('.w-hint')
  const trace = hint.querySelector<SVGPathElement>('.tr')!
  const nib = hint.querySelector('.nib')!
  const len = trace.getTotalLength()
  const q = { k: 1 }
  const ghost = () => {
    const p = trace.getPointAtLength(len * q.k)
    trace.style.strokeDasharray = `${len * q.k} ${len}`
    nib.setAttribute('transform', `translate(${p.x} ${p.y})`)
  }
  ghost()
  const slow = reduced || old ? null : gsap.fromTo(q, { k: 0 }, { k: 1, duration: 4.5, ease: 'sine.inOut', repeat: -1, repeatDelay: 1.4, onUpdate: ghost })
  const unhint = () => {
    slow?.kill()
    hint.remove()
  }
  if (old) unhint()
  ctx.onEnd(() => slow?.kill())
  cv.addEventListener('pointerdown', (e) => {
    unhint()
    cv.setPointerCapture(e.pointerId)
    at = pos(e)
    g.beginPath()
    g.arc(at[0], at[1], 4.5, 0, 7)
    g.fillStyle = '#fff'
    g.fill()
  })
  let sc = 0
  cv.addEventListener('pointermove', (e) => {
    if (!at) return
    const p = pos(e)
    g.beginPath()
    g.moveTo(...at)
    g.lineTo(...p)
    g.stroke()
    at = p
    if (++sc % 4 === 0) hush({ f: 3300 + Math.random() * 700, q: 2, dur: 0.05, vol: 0.07 })
  })
  const up = () => {
    if (!at) return
    at = null
    setNote('2521.draw', cv.toDataURL('image/png'))
    main.querySelector('.w-d')!.classList.add('is-ok')
  }
  cv.addEventListener('pointerup', up)
  cv.addEventListener('pointercancel', up)
  $('.w-more').addEventListener('click', () => signs[0].scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }))
  $('.w-rub').addEventListener('click', () => {
    g.clearRect(0, 0, cv.width, cv.height)
    setNote('2521.draw', '')
    main.querySelector('.w-d')!.classList.remove('is-ok')
    hush({ f: 1500, q: 0.8, dur: 0.3, vol: 0.2 })
  })
  main.querySelectorAll('.w-n a').forEach((a, i) => a.addEventListener('focus', () => note({ f: [330, 494, 392][i], dur: 0.2, vol: 0.05, type: 'triangle' })))
}
const DOTS = '●●|●●●●●|●●|●'
const dots = '<svg class="w-id" viewBox="0 0 660 60" aria-hidden="true">' + [[0, 1], [0, 1, 2, 3, 4], [0, 1], [0]].map((d, g, all) => {
  const x0 = all.slice(0, g).reduce((n, q) => n + q.length * 52 + 38, 0)
  return d.map((i) => `<circle cx="${x0 + 26 + i * 52}" cy="30" r="19"/>`).join('') + (g < 3 ? `<path d="M${x0 + d.length * 52 + 15} 2h8v56h-8z"/>` : '')
}).join('') + '</svg>'
/** Its classes, in icons: a word here would be a word about it. */
const signs = () => {
  const s = acsOf('2521')
  return s ? `<section class="w-cl" role="img" aria-label="ACS">${acsSigns(s)}</section>` : ''
}
export const view = () =>
  scpPage({
    id: '2521',
    bare: true,
    title: DOTS,
    body: () => `<section class="w-h"><h1 aria-label="${DOTS}">${dots}</h1>${f(it(400, 420, 1.24), 800)}<button type="button" class="w-more" aria-label="↓"><svg viewBox="0 0 56 56" aria-hidden="true"><path d="M14 22l14 14 14-14"/></svg></button></section>
      ${SIGNS.map((s, i) => `<section class="w-s" tabindex="0" role="img" aria-label="${i + 1}/${SIGNS.length} ${HEARD[i]}">${s}</section>`).join('')}
      <section class="w-two"><div class="w-k"><div class="w-air" aria-hidden="true"><svg><path/></svg></div><div class="w-in"><svg viewBox="0 0 80 56" aria-hidden="true"><path d="M2 2h76v52H2z"/><path class="ln" d="M12 16h6M24 16h6M36 16h6M48 16h6M60 16h8M12 28h6M24 28h6M36 28h6M48 28h6M60 28h8M22 42h36"/></svg><input aria-label="|" maxlength="6" autocomplete="off" autocapitalize="off" spellcheck="false" /></div></div>
        <div class="w-d"><canvas role="img" aria-label="✎"></canvas><i class="w-edge"></i><i class="w-edge"></i><svg class="w-hint" viewBox="0 0 300 260" aria-hidden="true"><path class="tr" d="M60 225V112L150 45l90 67v113H60"/><g class="nib"><path d="M0 0l8-26 44-44 18 18-44 44z"/></g></svg><button type="button" class="w-rub" aria-label="⌫"><svg viewBox="0 0 60 44" aria-hidden="true"><path d="M4 22 22 4h34v36H22z"/><path class="ln" d="m30 14 16 16m0-16L30 30"/></svg></button>${`<svg class="w-okk" viewBox="0 0 110 110" aria-hidden="true">${ok(55, 55)}</svg>`}</div></section>
      ${signs()}<nav class="w-n"><a href="/" aria-label="←"><svg viewBox="0 0 120 120" aria-hidden="true"><path class="ar" d="M92 60H28m26-26L28 60l26 26"/></svg></a><a href="/file/2521" aria-label="✎ ©"><svg viewBox="0 0 120 120" aria-hidden="true">${page(52, 78, 0.8)}<g transform="translate(92 100) scale(.5)">${man(0, 0)}</g></svg></a><a href="/scp/055" aria-label="→"><svg viewBox="0 0 120 120" aria-hidden="true"><path class="ar" d="M28 60h64M66 34l26 26-26 26"/></svg></a></nav>`,
    mount,
    scene: (c, out) => {
      const o = c.createOscillator()
      const p = c.createOscillator()
      const g = c.createGain()
      o.frequency.value = 55
      p.frequency.value = 58.2
      g.gain.value = 0.05
      o.connect(g)
      p.connect(g)
      g.connect(out)
      o.start()
      p.start()
      return { nodes: [o, p] }
    },
    file: { about: [], contain: [] },
    ours: { en: '', 'pt-BR': '' },
  })
