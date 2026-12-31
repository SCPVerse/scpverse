// Behind the other five: a cell with a radio, an inspection post, a library, a tent and a factory floor.
import { gsap } from 'gsap'
import { esc } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { cap } from '../../ui/captions'
import { tr } from '../../ui/room'
import { hush, note, stampSound } from '../../audio/sound'
import { galleryUrl, insignias } from '../../data/insignias'
import { hookOf, hrefOf, loadFiles, titleOf, type FileRow } from '../../data/files'
import { card, el, els, lab, loop, part, type World } from './kit'

/* ------------------------------------------------------------------ Chaos Insurgency */
const AIM: Record<string, string> = {
  884: '<ellipse cx="60" cy="50" rx="38" ry="44"/><ellipse cx="60" cy="50" rx="29" ry="35" fill="var(--p)"/><path d="M54 92H66V150H54Z"/><path d="M44 62L70 26M58 72L80 42" stroke="currentColor" stroke-width="6"/>',
  1316: '<path d="M22 150Q16 96 40 80L30 36L52 54H72L94 36L86 80Q108 100 100 150Z"/><path d="M100 146Q128 140 112 108" stroke="currentColor" stroke-width="9" fill="none"/><circle cx="48" cy="72" r="5" fill="var(--p)"/><circle cx="74" cy="72" r="5" fill="var(--p)"/><path d="M62 54V12M62 12L52 4M62 12L72 4" stroke="currentColor" stroke-width="5"/>',
  3033: '<path d="M36 34Q36 8 62 8T88 34V44H36Z"/><path d="M42 48H82V72H42Z"/><path d="M14 150V108Q18 82 46 78H78Q106 82 110 108V150Z"/><path d="M88 22L112 2M106 2H116V10" stroke="currentColor" stroke-width="5" fill="none"/><path d="M44 54H80V62H44Z" fill="var(--p)"/><circle cx="62" cy="112" r="11" fill="var(--p)"/>',
  2490: '<ellipse cx="60" cy="28" rx="19" ry="25"/><path d="M28 62H92L84 104H36Z"/><circle cx="24" cy="66" r="9"/><circle cx="96" cy="66" r="9"/><path d="M22 78L16 108M98 78L104 108M44 110L38 150M76 110L82 150" stroke="currentColor" stroke-width="13" stroke-linecap="round"/><path d="M42 28H78" stroke="var(--p)" stroke-width="3"/>',
}
export const cha: World = (box, g, l, end) => {
  const pt = l === 'pt-BR'
  const calm = reducedMotion()
  const KEY = 17
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const plain = pt ? 'TRAGAM A GATINHA PARA CASA' : 'BRING THE KITTEN HOME'
  const shift = (s: string, k: number) => s.replace(/[A-Z]/g, (c) => abc[(abc.indexOf(c) + k + 26) % 26])
  const code = shift(plain, KEY)
  const logo = insignias.find((i) => i.id === 'insurgency')
  const around = (r: number, cls: string, f: string) => `<g class="${cls}">${[...abc].map((c, i) => `<text transform="rotate(${(i * 360) / 26}) translate(0 ${-r})" text-anchor="middle" dominant-baseline="central" fill="${f}">${c}</text>`).join('')}</g>`
  box.innerHTML = `<div class="ch"><header>${logo ? `<img src="${galleryUrl(logo)}" alt="">` : ''}<h1>${esc(g.name[l])}</h1></header>
    <section class="ch-m"><div class="ch-t"><h2>${pt ? 'Mensagem interceptada' : 'Intercepted message'}</h2><p class="ch-c">${code}</p><p class="ch-d" aria-live="polite">${code}</p>
      <label for="ch-k">${pt ? 'Gire o disco até a mensagem fazer sentido.' : 'Turn the disc until the message makes sense.'}</label><div class="ch-k"><button type="button" data-d="-1" aria-label="${pt ? 'Uma letra para trás' : 'One letter back'}">‹</button><input id="ch-k" type="range" min="0" max="25" value="0"><button type="button" data-d="1" aria-label="${pt ? 'Uma letra para a frente' : 'One letter forward'}">›</button></div><p class="ch-s" role="status"></p></div>
      <svg class="ch-w" viewBox="-210 -210 420 420" aria-hidden="true"><circle r="206" fill="#120607"/><circle r="200" fill="#f7efe2"/>${around(174, 'o', '#120607')}<g class="ch-in"><circle r="146" fill="#120607"/>${around(120, 'i', '#f7efe2')}<path d="M0 -92L14 -66H-14Z" fill="#ef3a45"/><circle r="62" fill="#c4141f"/><path d="M-40 -8H40V8H-40Z" fill="#f7efe2"/></g></svg></section>
    <div class="ch-i">${part(g, 'want', l, 'k1')}${part(g, 'found', l, 'k2')}${part(g, 'spot', l, 'k3')}</div>
    <section class="ch-f"><h2>${pt ? 'Alvos conhecidos' : 'Known targets'}</h2><ul>${g.files.map((f) => card(f, l, `<svg viewBox="0 0 124 154" aria-hidden="true" fill="currentColor">${AIM[f.id]}</svg>`)).join('')}</ul></section>
    ${logo ? `<p class="ch-g">${pt ? 'Símbolo do grupo, por' : 'The group’s symbol, by'} ubergoober. CC BY-SA 3.0. <a href="${logo.page}" target="_blank" rel="noopener noreferrer">SCP Wiki</a></p>` : ''}</div>`
  const range = el<HTMLInputElement>(box, '#ch-k')
  const wheel = el<SVGGElement>(box, '.ch-in')
  const say = el(box, '.ch-s')
  const st = { a: 0 }
  let done = false
  const set = () => {
    const k = +range.value
    el(box, '.ch-d').textContent = shift(code, -k)
    range.setAttribute('aria-valuetext', shift(code, -k))
    gsap.to(st, { a: (k * 360) / 26, duration: calm ? 0 : 0.3, overwrite: true, onUpdate: () => wheel.setAttribute('transform', `rotate(${st.a})`) })
    note({ f: 1500 + k * 30, type: 'square', dur: 0.02, vol: 0.03 })
    box.querySelector('.ch-m')!.classList.toggle('is-ok', k === KEY)
    if (k !== KEY) return void (done = false)
    if (done) return
    done = true
    for (let i = 0; i < 6; i++) note({ f: 760, type: 'sine', dur: i % 2 ? 0.16 : 0.06, vol: 0.07, at: 0.2 + i * 0.2 })
    say.innerHTML = pt ? 'A gatinha é a <a href="' + hrefOf('1316') + '">SCP-1316</a>. Ela também manda mensagens em código, e pede para alguém ir buscá-la.' : 'The kitten is <a href="' + hrefOf('1316') + '">SCP-1316</a>. She sends coded messages too, and asks for someone to come and get her.'
  }
  range.addEventListener('input', set)
  els<HTMLButtonElement>(box, '.ch-k button').forEach((b) => b.addEventListener('click', () => { range.value = String((+range.value + +b.dataset.d! + 26) % 26); set() }))
  end(() => gsap.killTweensOf(st))
}

/* ------------------------------------------------------------------ Global Occult Coalition */
const house = (x: number, w: number, h: number, f: string, r: string) => `<path d="M${x} 400V${400 - h}H${x + w}V400Z" fill="${f}"/><path d="M${x - 12} ${400 - h}L${x + w / 2} ${340 - h}L${x + w + 12} ${400 - h}Z" fill="${r}"/>`
const win = (x: number, y: number, f = '#fff6cf') => `<path d="M${x} ${y}h44v54h-44Z" fill="${f}" stroke="#24415f" stroke-width="5"/><path d="M${x + 22} ${y}v54M${x} ${y + 27}h44" stroke="#24415f" stroke-width="3"/>`
const STREET = `<rect width="1200" height="520" fill="#a9d6f2"/><circle cx="1050" cy="90" r="44" fill="#ffd34d"/><path d="M90 110q30 -40 70 -14q40 -30 70 14ZM640 70q30 -40 70 -14q40 -30 70 14Z" fill="#fff"/>${house(60, 230, 190, '#f0a58a', '#b4513a')}${house(350, 210, 250, '#f7dc9a', '#7a5a2c')}${house(640, 250, 170, '#9fcfb4', '#2f6f56')}${house(950, 190, 220, '#d9b7dc', '#6f4378')}
  ${win(90, 240)}${win(210, 240)}${win(385, 185)}${win(482, 185)}${win(385, 275)}${win(482, 275)}${win(670, 262)}${win(816, 262)}${win(976, 215)}${win(1070, 215)}${win(976, 300)}
  <path d="M152 330h46v70h-46ZM436 340h40v60h-40ZM744 320h48v80h-48ZM1066 324h42v76h-42Z" fill="#24415f"/><rect y="400" width="1200" height="34" fill="#cfd6da"/><rect y="434" width="1200" height="86" fill="#5b6871"/><path d="M40 478h90M210 478h90M380 478h90M550 478h90M720 478h90M890 478h90M1060 478h90" stroke="#fff" stroke-width="7"/>`
const THINGS: [number, number, string, string][] = [
  [318, 372, '<path d="M300 414V376M336 414V376" stroke="#24415f" stroke-width="7"/><path d="M288 384V350Q288 330 308 330H340Q352 330 352 350V384Z" fill="#c9303a"/><path d="M298 352H342" stroke="#24415f" stroke-width="5"/>', '<path d="M300 414V376M336 414V376" stroke="#24415f" stroke-width="7"/><path d="M284 388V348Q284 322 308 322H340Q356 322 356 348V388Z" fill="#7d0f2a"/><path d="M286 346H354L348 376H292Z" fill="#14030a"/><path d="M288 346L296 360L304 346L312 360L320 346L328 360L336 346L344 360L352 346ZM294 376L300 364L308 376L316 364L324 376L332 364L340 376Z" fill="#fff"/>'],
  [610, 226, '<path d="M604 402V244H616V402Z" fill="#24415f"/><path d="M586 214Q610 196 634 214L626 248H594Z" fill="#fff6cf" stroke="#24415f" stroke-width="6"/>', '<path d="M604 402Q592 320 604 244H616Q628 330 616 402Z" fill="#3a1f5c"/><ellipse cx="610" cy="224" rx="44" ry="30" fill="#fff" stroke="#3a1f5c" stroke-width="7"/><circle cx="604" cy="226" r="17" fill="#3f8f3a"/><circle cx="604" cy="226" r="8" fill="#0c0714"/><path d="M572 200L562 184M598 190L594 172M626 190L632 172M648 202L660 188" stroke="#3a1f5c" stroke-width="6"/>'],
  [838, 288, '<circle cx="838" cy="290" r="11" fill="#a86a48"/><path d="M822 316Q838 296 854 316Z" fill="#c9303a"/><path d="M826 288Q838 270 850 288Z" fill="#53301c"/>', '<rect x="818" y="264" width="40" height="50" fill="#1b1330"/><circle cx="838" cy="292" r="12" fill="#9fd9b0"/><path d="M820 266H856L848 282H828Z" fill="#c9303a"/><path d="M826 298Q838 330 850 298Z" fill="#53301c"/><circle cx="833" cy="294" r="2.500" fill="#1b1330"/><circle cx="843" cy="294" r="2.500" fill="#1b1330"/><path d="M832 286Q838 280 844 286" stroke="#1b1330" stroke-width="2.500" fill="none"/>'],
]
const CASE: Record<string, string> = {
  1609: '<path d="M30 14H42V62H84V72H78V108H68V72H42V108H30Z"/><path d="M96 26L108 14M98 48L114 46M96 86L110 98M20 30L8 22M20 90L6 98" stroke="currentColor" stroke-width="6"/>',
  1522: '<path d="M8 74H56L48 96H18ZM64 74H112L102 96H72Z"/><path d="M24 70V50H42V70ZM78 70V50H96V70Z"/><path d="M60 44Q40 28 46 17Q54 9 60 20Q66 9 74 17Q80 28 60 44Z"/><path d="M4 106Q18 98 32 106T60 106T88 106T116 106" fill="none" stroke="currentColor" stroke-width="5"/>',
  6987: '<path d="M28 8H76L94 26V112H28Z"/><path d="M40 40H82M40 54H82M40 68H66" stroke="#fff" stroke-width="5"/><circle cx="74" cy="90" r="12" fill="#ff7a1a"/>',
  2565: '<circle cx="60" cy="38" r="22"/><path d="M18 110Q20 68 60 66T102 110Z"/><path d="M30 34H90V46H30ZM30 84H90V96H30Z" fill="#ff7a1a"/>',
}
export const goc: World = (box, g, l, end) => {
  const pt = l === 'pt-BR'
  const calm = reducedMotion()
  const NAMES = pt ? ['Caixa de correio com dentes', 'Poste acordado', 'Vizinha de cabeça para baixo', 'A lente na sua mão'] : ['Letterbox with teeth', 'Lamppost, awake', 'Neighbour, upside down', 'The lens in your hand']
  const AFTER = pt ? ['O correio de hoje não chega.', 'A rua ficou mais escura.', 'Ela estava regando as plantas do teto.', ''] : ['No post today.', 'The street is darker now.', 'She was watering the plants on the ceiling.', '']
  box.innerHTML = `<div class="gc-w"><header><h1>${esc(g.name[l])}</h1>${part(g, 'want', l)}</header>
    <section class="gc-s"><div class="gc-v" tabindex="0" role="application" aria-label="${pt ? 'Rua vista pela lente. Use as setas para mover a lente.' : 'Street seen through the lens. Use the arrow keys to move it.'}"><svg viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice"><defs><clipPath id="gc-lens"><circle class="gc-c" r="92"/></clipPath></defs>${STREET}${THINGS.map((t, i) => `<g class="gc-n" data-i="${i}">${t[2]}</g>`).join('')}<g clip-path="url(#gc-lens)" class="gc-l"><g style="filter:hue-rotate(150deg) saturate(0.7) brightness(0.8)">${STREET}</g>${THINGS.map((t, i) => `<g class="gc-x" data-i="${i}">${t[3]}</g>`).join('')}</g><g class="gc-r"><circle r="98" fill="none" stroke="#0f3f80" stroke-width="13"/><circle r="98" fill="none" stroke="#ff7a1a" stroke-width="4"/><path d="M0 -114V-96M0 114V96M-114 0H-96M114 0H96" stroke="#ff7a1a" stroke-width="6"/><path d="M72 72L120 120" stroke="#0f3f80" stroke-width="22" stroke-linecap="round"/></g></svg></div>
      <div class="gc-p"><h2>${pt ? 'Três ameaças nesta rua' : 'Three threats in this street'}</h2><p>${pt ? 'Passe a lente devagar. Ela mostra o que a rua esconde.' : 'Move the lens slowly. It shows what the street hides.'}</p><ol></ol><button type="button" class="gc-j">${pt ? 'Levar a lente até um sinal' : 'Take the lens to a signal'}</button><p class="gc-a" role="status"></p></div></section>
    <div class="gc-i">${part(g, 'found', l)}${part(g, 'spot', l)}</div>
    <section class="gc-f"><h2>${lab(l).start}</h2><ul>${g.files.map((f) => card(f, l, `<svg viewBox="0 0 120 120" aria-hidden="true" fill="currentColor">${CASE[f.id]}</svg>`)).join('')}</ul></section></div>`
  const svg = el<SVGSVGElement>(box, '.gc-v svg')
  const circ = el<SVGCircleElement>(box, '.gc-c')
  const rim = el<SVGGElement>(box, '.gc-r')
  const list = el(box, '.gc-p ol')
  const say = el(box, '.gc-a')
  const jump = el<HTMLButtonElement>(box, '.gc-j')
  const at = { x: 180, y: 150 }
  const found = new Set<number>()
  const gone = new Set<number>()
  let over = false
  const put = () => {
    circ.setAttribute('cx', String(at.x))
    circ.setAttribute('cy', String(at.y))
    rim.setAttribute('transform', `translate(${at.x} ${at.y})`)
    THINGS.forEach((t, i) => { if (!found.has(i) && Math.hypot(t[0] - at.x, t[1] - at.y) < 58) spot(i) })
  }
  const spot = (i: number) => {
    found.add(i)
    ;[880, 1175].forEach((f, k) => note({ f, type: 'square', dur: 0.07, vol: 0.03, at: k * 0.1 }))
    const li = document.createElement('li')
    li.innerHTML = `<span>${NAMES[i]}</span><button type="button">${pt ? 'Destruir' : 'Destroy'}</button>`
    const b = li.querySelector('button')!
    b.setAttribute('aria-label', `${pt ? 'Destruir' : 'Destroy'}: ${NAMES[i]}`)
    b.addEventListener('click', () => kill(i, li))
    list.append(li)
    if (!calm) gsap.from(li, { x: 30, opacity: 0, duration: 0.35 })
    if (found.size === 3) jump.hidden = true
  }
  const kill = (i: number, li: HTMLElement) => {
    if (gone.has(i)) return
    gone.add(i)
    li.classList.add('is-x')
    li.querySelector('button')!.replaceWith(Object.assign(document.createElement('em'), { textContent: pt ? 'já era' : 'destroyed' }))
    hush({ f: 420, to: 70, q: 0.6, dur: 0.9, vol: 0.28 })
    note({ f: 90, to: 34, type: 'sine', dur: 0.7, vol: 0.22 })
    if (i === 3) {
      over = true
      gsap.to(rim, { opacity: 0, duration: calm ? 0 : 0.5 })
      circ.setAttribute('r', '0')
      say.textContent = pt ? 'Rua segura. Agora ninguém consegue ver se é verdade.' : 'Street secure. Now nobody can check.'
      say.tabIndex = -1
      say.focus()
      return
    }
    // the rubble sits on the pavement, and the neighbour's on her window sill
    const pile = ['translate(318 372)', 'translate(610 370)', 'translate(838 296) scale(0.56)'][i]
    els<SVGGElement>(svg, `[data-i="${i}"]`).forEach((n) => { n.innerHTML = `<g transform="${pile}"><path d="M-44 34L-26 2L-10 20L4 -14L18 16L36 0L46 34Z" fill="#1c232a"/><circle cx="-10" cy="-22" r="13" fill="#3d4a55" opacity="0.7"/><circle cx="10" cy="-46" r="19" fill="#3d4a55" opacity="0.5"/><circle cx="-2" cy="-78" r="25" fill="#3d4a55" opacity="0.3"/></g>` })
    if (!calm) gsap.fromTo(svg, { x: -7 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.2)' })
    say.textContent = AFTER[i]
    if (gone.size === 3) { spot(3); el<HTMLButtonElement>(list, 'li:last-child button').focus() } else (list.querySelector<HTMLButtonElement>('button') ?? jump).focus()
  }
  const go = (x: number, y: number, d = 0) => {
    if (over) return
    gsap.to(at, { x: Math.max(60, Math.min(1140, x)), y: Math.max(60, Math.min(460, y)), duration: calm ? 0 : d, overwrite: true, ease: 'power2.out', onUpdate: put })
    if (calm || !d) put()
  }
  const view = el(box, '.gc-v')
  const from = (e: PointerEvent) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse()); go(p.x, p.y, 0.16) }
  view.addEventListener('pointermove', from)
  view.addEventListener('pointerdown', from)
  view.addEventListener('keydown', (e) => {
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key]
    if (!d) return
    e.preventDefault()
    go(at.x + d[0] * 46, at.y + d[1] * 46, 0.14)
  })
  jump.addEventListener('click', () => { const i = [0, 1, 2].find((k) => !found.has(k)); if (i !== undefined) go(THINGS[i][0], THINGS[i][1], 1) })
  put()
  end(() => gsap.killTweensOf(at))
}

/* ------------------------------------------------------------------ The Serpent's Hand */
export const ser: World = (box, g, l, end) => {
  const pt = l === 'pt-BR'
  const calm = reducedMotion()
  const COL = ['#a3342b', '#2c6e5b', '#d9a33a', '#33538f', '#7c3f74', '#d7c69c', '#bd5d2a', '#4c7f3c', '#1f5a6b', '#b98a4b', '#6b2436', '#e4ddc9']
  const seed = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x) }
  const book = (i: number) => { const c = COL[Math.floor(seed(i + 1) * 12)]; return `<button type="button" tabindex="${i ? -1 : 0}" data-i="${i}" aria-label="${pt ? 'Livro' : 'Book'} ${i + 1}" style="--c:${c};--h:${74 + Math.floor(seed(i + 40) * 25)}%;--g:${(0.7 + seed(i + 90) * 0.95).toFixed(2)};--t:${22 + Math.floor(seed(i + 7) * 40)}%"><i></i></button>` }
  const N = 48
  box.innerHTML = `<div class="se"><header><h1>${esc(g.name[l])}</h1>${part(g, 'want', l)}</header>
    <section class="se-s"><div class="se-b" role="group" aria-label="${pt ? 'Estante' : 'Bookshelf'}">${[0, 1, 2].map((r) => `<div class="se-r">${Array.from({ length: N / 3 }, (_, k) => book(r * (N / 3) + k)).join('')}</div>`).join('')}</div>
      <div class="se-o"><div class="se-pg"><h2>${pt ? 'Puxe um livro' : 'Pull out a book'}</h2><p>${pt ? 'Cada lombada é uma ficha de verdade em que este grupo aparece. A estante escolhe por você.' : 'Every spine is a real file with this group in it. The shelf chooses for you.'}</p><button type="button" class="se-a">${pt ? 'Puxar um livro qualquer' : 'Pull out any book'}</button></div><div class="se-pg se-pr" role="status"><p class="se-em">${pt ? 'Página em branco, por enquanto.' : 'A blank page, for now.'}</p></div></div></section>
    <div class="se-i">${part(g, 'found', l)}${part(g, 'spot', l)}</div>
    <section class="se-f"><h2>${pt ? 'Separados na mesa para você' : 'Left on the table for you'}</h2><ul>${g.files.map((f, i) => card(f, l).replace('<li>', `<li style="--c:${['#33538f', '#4c7f3c', '#a3342b', '#bd5d2a'][i]}">`)).join('')}</ul></section></div>`
  const page = el(box, '.se-pr')
  const books = els<HTMLButtonElement>(box, '.se-b button')
  let rows: FileRow[] = []
  let bag: FileRow[] = []
  let gone = false
  void loadFiles().then((d) => { if (!gone) rows = d.rows.filter((r) => r.tags.includes('serpents-hand')) }).catch(() => { page.innerHTML = `<p>${pt ? 'A estante não respondeu. Recarregue a página para tentar de novo.' : 'The shelf did not answer. Reload the page to try again.'}</p>` })
  let up: HTMLButtonElement | null = null
  const pull = (b: HTMLButtonElement) => {
    if (!rows.length) return
    bag = bag.length ? bag : [...rows].sort(() => Math.random() - 0.5)
    const r = bag.pop()!
    up?.classList.remove('is-up')
    up = b
    b.classList.add('is-up')
    books.forEach((x) => (x.tabIndex = x === b ? 0 : -1))
    hush({ f: 900, to: 500, q: 1.2, dur: 0.35, vol: 0.09 })
    hush({ f: 2600, to: 3600, q: 1, dur: 0.22, vol: 0.05, at: 0.32 })
    note({ f: 140, to: 110, type: 'triangle', dur: 0.12, vol: 0.1, at: 0.3 })
    const who = r.authors.join(', ')
    const hook = hookOf(r.id, l)
    page.innerHTML = `<span class="no">SCP-${r.id}</span><h3>${esc(titleOf(r, l))}</h3>${hook ? `<p>${esc(hook)}</p>` : ''}<p class="se-w">${who ? `${r.sure ? lab(l).by : lab(l).posted} ${esc(who)}. ` : ''}CC BY-SA 3.0</p><a href="${hrefOf(r.id)}">${pt ? 'Abrir a ficha' : 'Open the file'}</a>`
    if (!calm) gsap.fromTo(page, { rotationY: -70, transformOrigin: '0% 50%', opacity: 0.3 }, { rotationY: 0, opacity: 1, duration: 0.55, ease: 'power3.out' })
  }
  books.forEach((b, i) => {
    b.addEventListener('click', () => pull(b))
    b.addEventListener('keydown', (e) => {
      const d = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: N / 3, ArrowUp: -N / 3 } as Record<string, number>)[e.key]
      if (!d || !books[i + d]) return
      e.preventDefault()
      b.tabIndex = -1
      books[i + d].tabIndex = 0
      books[i + d].focus()
    })
  })
  el(box, '.se-a').addEventListener('click', () => {
    const seen = books.filter((b) => b.offsetWidth)
    pull(seen[Math.floor(Math.random() * seen.length)])
  })
  end(() => { gone = true; gsap.killTweensOf(page) })
}

/* ------------------------------------------------------------------ Herman Fuller's Circus */
const SHOW: Record<string, string> = {
  1921: '<path d="M50 150L66 250H94L110 150Z" fill="#fdf0d5"/><path d="M60 150L72 250M80 150V250M100 150L88 250" stroke="#c9202f" stroke-width="6"/><path d="M30 126Q10 92 40 74Q36 36 76 40Q104 18 124 52Q156 60 142 96Q156 134 118 148Q84 166 58 148Q32 150 30 126Z" fill="#15151b"/><path d="M46 104Q62 84 82 96T116 84M58 128Q84 112 108 126" stroke="#4a4a5c" stroke-width="7" fill="none" stroke-linecap="round"/>',
  1884: '<path d="M52 250V168Q34 150 26 118Q24 104 36 106L52 134V58Q53 46 62 47T71 58V112L74 40Q76 28 85 29T94 41V112L100 52Q102 42 111 44T118 56V122L126 84Q130 75 138 79T144 92L134 160Q130 180 120 190V250Z" fill="#fdf0d5"/><circle cx="92" cy="156" r="24" fill="#1a8a8a"/><circle cx="92" cy="156" r="10" fill="#0b1d20"/><path d="M62 156Q92 126 122 156Q92 186 62 156Z" fill="none" stroke="#0b1d20" stroke-width="6"/>',
  2902: '<circle cx="78" cy="58" r="30" fill="#fdf0d5"/><circle cx="67" cy="56" r="8" fill="#0b1d20"/><circle cx="90" cy="56" r="8" fill="#0b1d20"/><path d="M64 78H94V90H64Z" fill="#fdf0d5"/><path d="M70 78V90M78 78V90M86 78V90" stroke="#0b1d20" stroke-width="3"/><path d="M78 92V176M50 108H106M54 124H102M58 140H98M62 176H94M66 176L56 246M90 176L100 246M50 108L30 160M106 108L132 142" stroke="#fdf0d5" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M118 246V206L112 190L124 196H136L148 190L142 206V246" fill="#ffc93f"/><path d="M142 240Q164 232 154 206" stroke="#ffc93f" stroke-width="7" fill="none"/><circle cx="124" cy="206" r="3.500" fill="#0b1d20"/><circle cx="136" cy="206" r="3.500" fill="#0b1d20"/>',
  1860: '<path d="M62 250L58 120Q56 100 80 98T104 120L100 250Z" fill="#fdf0d5"/><path d="M58 60Q56 14 80 14T102 60Q102 96 80 98T58 60Z" fill="#fdf0d5"/><path d="M58 40L102 54M58 70L102 58M58 122L104 138M60 160L102 146M60 176L102 194M62 220L100 206" stroke="#c9a86a" stroke-width="5"/><ellipse cx="80" cy="74" rx="11" ry="15" fill="#0b1d20"/><path d="M124 70V34L150 26V62" stroke="#ffc93f" stroke-width="6" fill="none"/><circle cx="118" cy="72" r="9" fill="#ffc93f"/><circle cx="144" cy="64" r="9" fill="#ffc93f"/><path d="M26 120V88L46 82" stroke="#ffc93f" stroke-width="6" fill="none"/><circle cx="20" cy="122" r="9" fill="#ffc93f"/>',
  2912: [[80, 74, 1.15, '#1a8a8a'], [42, 172, 0.92, '#ffc93f'], [120, 178, 0.92, '#1a8a8a']].map(([x, y, s, c]) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-34" cy="-10" r="17" fill="${c}"/><circle cx="34" cy="-10" r="17" fill="${c}"/><circle r="36" fill="#fdf0d5"/><path d="M-22 -10L-14 -22L-6 -10L-14 2ZM6 -10L14 -22L22 -10L14 2Z" fill="#0b1d20"/><circle cy="6" r="9" fill="#c9202f"/><path d="M-22 14Q0 44 22 14Q0 26 -22 14Z" fill="#c9202f"/></g>`).join(''),
}
export const cir: World = (box, g, l, end) => {
  const pt = l === 'pt-BR'
  const calm = reducedMotion()
  const logo = insignias.find((i) => i.id === 'herman-fuller-2')
  box.innerHTML = `<div class="ci"><div class="ci-r" aria-hidden="true"></div><header><h1>${pt ? '<span>Circo do</span> <b>Inquietante</b> <span>de Herman Fuller</span>' : '<span>Herman Fuller’s</span> <b>Circus</b> <span>of the Disquieting</span>'}</h1></header>
    <section class="ci-z"><canvas width="760" height="620" role="img" aria-label="${pt ? 'Zootrópio: um tambor com doze desenhos de um esqueleto' : 'Zoetrope: a drum with twelve drawings of a skeleton'}"></canvas><div><h2>${pt ? 'O zootrópio' : 'The zoetrope'}</h2><p>${pt ? 'É um tambor com doze desenhos. Gire depressa e eles viram um filme.' : 'It is a drum with twelve drawings. Spin it fast and they become a film.'}</p><div class="ci-b"><button type="button" data-a="go">${pt ? (calm ? 'Próximo desenho' : 'Girar o tambor') : calm ? 'Next drawing' : 'Spin the drum'}</button></div><p class="ci-s" role="status"></p></div></section>
    <div class="ci-i">${part(g, 'want', l)}${part(g, 'found', l)}${part(g, 'spot', l)}</div>
    <section class="ci-f"><h2>${pt ? 'Passe para ver' : 'Step right up'}</h2><ul>${g.files.map((f) => card(f, l, `<svg viewBox="0 0 164 270" aria-hidden="true">${SHOW[f.id]}</svg>`)).join('')}</ul></section>
    ${logo ? `<figure class="ci-g"><img src="${galleryUrl(logo)}" alt="${pt ? 'Marca do circo' : 'The circus mark'}"><figcaption>${pt ? 'Marca do circo, por' : 'The circus mark, by'} Jerden. CC BY-SA 3.0. <a href="${logo.page}" target="_blank" rel="noopener noreferrer">SCP Wiki</a></figcaption></figure>` : ''}</div>`
  const cv = el<HTMLCanvasElement>(box, 'canvas')
  const c = cv.getContext('2d')!
  const say = el(box, '.ci-s')
  let a = 0
  let v = 0
  let told = 0
  /** One of the twelve drawings: a skeleton juggling its own skull. */
  const bones = (x: number, y: number, s: number, f: number, ink: string) => {
    const t = f / 12
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    c.strokeStyle = c.fillStyle = ink
    c.lineCap = c.lineJoin = 'round'
    c.lineWidth = 9
    const line = (...p: number[]) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke() }
    const w = Math.sin(t * Math.PI * 2)
    const d = Math.abs(Math.cos(t * Math.PI * 2)) * 12
    const right = t < 0.5
    const k = right ? t * 2 : t * 2 - 1
    line(w * 8, -58 + d, 0, 34 + d)
    for (const [yy, ww] of [[-44, 30], [-26, 28], [-8, 24], [10, 18]]) line(-ww + w * 6, yy + d, ww + w * 6, yy + d)
    line(-22, 38 + d, 22, 38 + d)
    line(-18, 40 + d, -26 - w * 14, 74 + d * 0.5, -24, 116)
    line(18, 40 + d, 26 - w * 14, 74 + d * 0.5, 24, 116)
    line(-24, 116, -40, 118)
    line(24, 116, 40, 118)
    const lh = [-62, -84 + (right ? 26 * k : 26 - 40 * k)]
    const rh = [62, -84 + (right ? 26 - 40 * k : 26 * k)]
    line(-30 + w * 6, -48 + d, -58, -34 + d, lh[0], lh[1])
    line(30 + w * 6, -48 + d, 58, -34 + d, rh[0], rh[1])
    const sx = right ? -62 + 124 * k : 62 - 124 * k
    const sy = -112 - Math.sin(k * Math.PI) * 74
    c.translate(sx, sy)
    c.rotate((right ? 1 : -1) * k * Math.PI * 2)
    c.beginPath()
    c.arc(0, -4, 25, 0, 7)
    c.fill()
    c.fillRect(-14, 10, 28, 18)
    c.fillStyle = '#fdf0d5'
    c.beginPath()
    c.arc(-9, -4, 6, 0, 7)
    c.arc(9, -4, 6, 0, 7)
    c.fill()
    c.fillRect(-6, 18, 3, 9)
    c.fillRect(3, 18, 3, 9)
    c.restore()
  }
  const draw = () => {
    c.clearRect(0, 0, 760, 620)
    const f = ((Math.floor(a / (Math.PI / 6) + 1e-6) % 12) + 12) % 12
    // the peephole
    c.fillStyle = '#ffc93f'
    c.beginPath()
    c.arc(380, 214, 206, 0, 7)
    c.fill()
    for (let i = 0; i < 24; i++) { const k = (i / 24) * 6.283; c.fillStyle = i % 2 ? '#c9202f' : '#fff7dd'; c.beginPath(); c.arc(380 + Math.cos(k) * 192, 214 + Math.sin(k) * 192, 8, 0, 7); c.fill() }
    c.fillStyle = '#fdf0d5'
    c.beginPath()
    c.arc(380, 214, 176, 0, 7)
    c.fill()
    bones(380, 256, 1.06, f, '#0b1d20')
    // the drum
    const X = 380
    const top = 440
    const rx = 250
    c.fillStyle = '#ffc93f'
    c.fillRect(X - 12, 570, 24, 44)
    c.fillRect(X - 120, 608, 240, 12)
    c.fillStyle = '#0b1d20'
    c.beginPath()
    c.ellipse(X, top, rx, 34, 0, 0, 7)
    c.fill()
    c.fillStyle = '#8f1420'
    c.beginPath()
    c.moveTo(X - rx, top)
    c.ellipse(X, top, rx, 34, 0, Math.PI, 0, true)
    c.lineTo(X + rx, top + 116)
    c.ellipse(X, top + 116, rx, 34, 0, 0, Math.PI)
    c.closePath()
    c.fill()
    for (let i = 0; i < 12; i++) {
      const k = (i / 12) * Math.PI * 2 - a
      const z = Math.cos(k)
      if (z < 0.08) continue
      const x = X + Math.sin(k) * rx
      const y = top + 34 * z
      c.fillStyle = '#0b1d20'
      c.fillRect(x - 6 * z, y + 10, 12 * z, 38)
      const zp = Math.cos(k + 0.13)
      if (zp < 0.12) continue
      c.save()
      c.translate(X + Math.sin(k + 0.13) * rx, top + 34 * zp + 96)
      c.scale(zp, 1)
      c.fillStyle = '#fdf0d5'
      c.fillRect(-30, -36, 60, 58)
      bones(0, -1, 0.17, i, '#0b1d20')
      c.restore()
    }
  }
  draw()
  const push = (k: number) => {
    v = Math.max(-16, Math.min(16, v + k))
    ;[392, 440, 494, 523].forEach((f, i) => note({ f, type: 'square', dur: 0.1, vol: 0.02, at: i * 0.1 }))
  }
  el(box, '[data-a="go"]').addEventListener('click', () => {
    if (calm) { a += Math.PI / 6; draw(); say.textContent = `${pt ? 'Desenho' : 'Drawing'} ${(Math.round(a / (Math.PI / 6)) % 12) + 1} ${pt ? 'de' : 'of'} 12`; return }
    push(9)
  })
  let px = 0
  let down = false
  cv.addEventListener('pointerdown', (e) => { down = true; px = e.clientX; v = 0; cv.setPointerCapture(e.pointerId) })
  cv.addEventListener('pointermove', (e) => { if (!down) return; const d = (px - e.clientX) * 0.012; a += d; v = v * 0.7 + d * 60 * 0.3; px = e.clientX; draw() })
  const off = () => { down = false; v = calm ? 0 : Math.max(-16, Math.min(16, v * 1.4)) }
  cv.addEventListener('pointerup', off)
  cv.addEventListener('pointercancel', off)
  let last = 0
  loop(cv, end, (dt) => {
    if (down || Math.abs(v) < 0.02) return
    a += v * dt
    v *= Math.exp(-dt * 0.34)
    draw()
    const f = Math.floor(a / (Math.PI / 6))
    if (f !== last && Math.abs(v) < 7) hush({ f: 1700, q: 3, dur: 0.02, vol: 0.03 })
    last = f
    if (Math.abs(v) > 6 && !told) { told = 1; say.textContent = pt ? 'Ele está jogando a própria cabeça de uma mão para a outra. Parece contente.' : 'He is throwing his own head from one hand to the other. He looks pleased.' }
    if (Math.abs(v) < 0.6 && told === 1) { told = 2; say.textContent = pt ? 'O tambor parou. São doze desenhos. Você contou treze.' : 'The drum has stopped. There are twelve drawings. You counted thirteen.' }
  })
}

/* ------------------------------------------------------------------ The Factory */
const GOODS: Record<string, string> = {
  585: '<path d="M20 34H120L104 104H36Z" fill="#d9542b"/><path d="M34 34L52 104M106 34L88 104" stroke="#8f3012" stroke-width="5"/><circle cx="70" cy="66" r="15" fill="#211a15"/><path d="M80 24L132 -4L138 6L88 36Z" fill="#e8c04a"/><path d="M48 104Q40 116 52 120T74 116" stroke="#e9d3a3" stroke-width="7" fill="none"/>',
  1200: '<rect x="14" y="40" width="112" height="60" rx="6" fill="#7fa89a"/><path d="M14 56H126V84H14Z" fill="#f6f1e4"/><path d="M30 70H110" stroke="#211a15" stroke-width="6" stroke-dasharray="14 6"/><path d="M34 40V18H50V40M60 40V8H76V40M86 40V22H102V40" fill="#e9b3b0" stroke="#a65c5a" stroke-width="4"/>',
  690: '<g transform="rotate(-24 70 66)"><rect x="2" y="46" width="136" height="42" rx="21" fill="#dfa77f"/><rect x="46" y="46" width="48" height="42" fill="#f3d3b8"/><path d="M58 58L82 76M82 58L58 76" stroke="#b02a1a" stroke-width="8" stroke-linecap="round"/><g fill="#a66f4a"><circle cx="20" cy="60" r="3"/><circle cx="30" cy="74" r="3"/><circle cx="112" cy="60" r="3"/><circle cx="122" cy="74" r="3"/></g></g>',
  133: '<ellipse cx="70" cy="66" rx="56" ry="48" fill="#0e0b09"/><ellipse cx="70" cy="66" rx="56" ry="48" fill="none" stroke="#8f8577" stroke-width="5" stroke-dasharray="12 7"/><path d="M106 26L136 10L128 44Z" fill="#cfc2ab"/><circle cx="58" cy="64" r="4" fill="#ffe9a8"/><circle cx="76" cy="64" r="4" fill="#ffe9a8"/>',
  748: '<path d="M6 110V58L36 40V58L66 40V58L96 40V58H134V110Z" fill="#a84b27"/><path d="M106 58V4H124V58Z" fill="#6e2e15"/><path d="M20 76H34V92H20ZM50 76H64V92H50ZM80 76H94V92H80Z" fill="#ffd36a"/><path d="M6 110H134V122H6Z" fill="#211a15"/><path d="M112 -2Q100 -14 116 -20T140 -26" stroke="#8f8577" stroke-width="9" fill="none" stroke-linecap="round"/>',
}
export const fac: World = (box, g, l, end) => {
  const pt = l === 'pt-BR'
  const calm = reducedMotion()
  const OUT: [string, string][] = pt
    ? [['18:00', 'Recusado. Ainda são 17:59.'], ['17:59', 'Recusado. A sirene não tocou. A sirene está de folga.'], ['17:41', 'Recusado. Um colega precisou do seu horário de saída.'], ['14:20', 'Recusado. O almoço foi antecipado para ontem.'], ['08:00', 'Aceito como entrada. Bom dia!'], ['08:00', 'Você está há seis turnos tentando sair. A Fábrica agradece a dedicação.']]
    : [['18:00', 'Refused. It is still 17:59.'], ['17:59', 'Refused. The siren has not rung. The siren is on holiday.'], ['17:41', 'Refused. A colleague needed your leaving time.'], ['14:20', 'Refused. Lunch was moved forward to yesterday.'], ['08:00', 'Accepted as arrival. Good morning!'], ['08:00', 'You have been leaving for six shifts. The Factory thanks you for your dedication.']]
  box.innerHTML = `<div class="fa"><header><h1${pt ? '' : ' class="is-en"'}>${esc(g.name[l])}</h1>${part(g, 'want', l)}</header>
    <section class="fa-c"><svg viewBox="20 20 300 340" aria-hidden="true"><path d="M20 20H320V360H20Z" fill="#4c5a55"/><path d="M20 20H320V34H20ZM20 346H320V360H20Z" fill="#364039"/><circle cx="170" cy="150" r="108" fill="#f6f1e4" stroke="#211a15" stroke-width="9"/>${Array.from({ length: 12 }, (_, i) => `<path d="M170 54V${i % 3 ? 64 : 74}" stroke="#211a15" stroke-width="${i % 3 ? 4 : 8}" transform="rotate(${i * 30} 170 150)"/>`).join('')}<g class="fa-h"><path d="M170 150V92" stroke="#211a15" stroke-width="11" stroke-linecap="round"/></g><g class="fa-m"><path d="M170 150V68" stroke="#b5421a" stroke-width="6" stroke-linecap="round"/></g><circle cx="170" cy="150" r="9" fill="#211a15"/><rect x="70" y="288" width="200" height="22" rx="4" fill="#120d0a"/><path d="M92 326H248" stroke="#8fa29b" stroke-width="5"/>${[[36, 50], [304, 50], [36, 332], [304, 332]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#8fa29b"/>`).join('')}</svg>
      <div class="fa-t"><h2>${pt ? 'Fim do turno' : 'End of the shift'}</h2><p>${pt ? 'São seis da tarde. É só bater o ponto e ir para casa.' : 'It is six in the evening. Just clock out and go home.'}</p><button type="button">${pt ? 'Bater o ponto e sair' : 'Clock out and leave'}</button><ol role="log" aria-label="${pt ? 'Seu cartão de ponto' : 'Your time card'}"></ol></div></section>
    <section class="fa-f"><h2>${pt ? 'Saindo da esteira' : 'Off the line'}</h2><ul>${g.files.map((f) => card(f, l, `<svg viewBox="-4 -30 148 156" aria-hidden="true">${GOODS[f.id]}</svg>`)).join('')}</ul><div class="fa-b" aria-hidden="true"></div></section>
    <div class="fa-i">${part(g, 'found', l)}${part(g, 'spot', l)}</div></div>`
  const log = el(box, 'ol')
  const h = el<SVGGElement>(box, '.fa-h')
  const m = el<SVGGElement>(box, '.fa-m')
  const st = { t: 18 * 60 }
  const hands = () => { h.setAttribute('transform', `rotate(${((st.t / 60) % 12) * 30} 170 150)`); m.setAttribute('transform', `rotate(${(st.t % 60) * 6} 170 150)`) }
  hands()
  let n = 0
  el(box, '.fa-t button').addEventListener('click', () => {
    const [at, why] = OUT[n % 6]
    if (n % 6 === 0) log.innerHTML = ''
    const li = document.createElement('li')
    li.innerHTML = `<b>${at}</b><span>${why}</span>`
    log.append(li)
    stampSound()
    note({ f: 1980, type: 'sine', dur: 0.7, vol: 0.05, at: 0.12 })
    if (n % 6 === 5) { note({ f: 233, to: 220, type: 'sawtooth', dur: 1.6, vol: 0.045, at: 0.3, attack: 0.3 }); cap(tr('[factory whistle]', '[apito de fábrica]')) }
    n++
    const to = OUT[n % 6][0].split(':').map(Number)
    gsap.to(st, { t: to[0] * 60 + to[1], duration: calm ? 0 : 1.1, ease: 'power2.inOut', onUpdate: hands, onComplete: hands })
    if (!calm) gsap.from(li, { y: -14, opacity: 0, duration: 0.25 })
    box.querySelector<HTMLElement>('.fa-f')!.style.setProperty('--s', `${Math.max(1.4, 7 - n)}s`)
  })
  end(() => gsap.killTweensOf(st))
}
