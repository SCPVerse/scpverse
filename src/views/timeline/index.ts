// A11: the wiki from 2007 to now, as one long blue strip. Every file is a thin line at its date, as tall as its votes.
// Scrolling the page, dragging, the arrow keys and the year slider all move the same strip.
import { goPage } from '../../address'
import './timeline.css'
import { CLASSES, hrefOf, loadFiles, titleOf, type FileRow, type Files } from '../../data/files'
import { FACTS, SPAN, type Kind } from '../../data/timeline'
import type { View } from '../../router'
import { tick } from '../../audio/sound'
import { reducedMotion } from '../../ui/calm'
import { cover } from '../../ui/cover'
import { icons } from '../../ui/icons'
import { put, room, tr } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { calendar } from './years'

const T = {
  en: {
    h: 'From one post to {n} files', p: 'The SCP Wiki, year by year: contests, games, the Portuguese branch and the files people voted for the most.',
    go: 'Start in 2007', cont: 'Go back to {y}', howT: 'Scroll, drag sideways or use the slider below.', linesT: 'Each line is a file, on the day its page was made on Wikidot. More votes, taller line. Touch one to see its name.', how: 'Scroll, drag sideways, use the arrow keys or the slider below.', lines: 'Each line is a file, placed on the day its page was made on Wikidot. The more votes, the taller it is. Point at one to see its name.',
    show: 'Show', all: 'Everything', con: 'Contests', play: 'Games and shows', pt: 'Portuguese branch', wiki: 'The wiki', one: { con: 'contest', play: 'games and shows', pt: 'Portuguese branch', wiki: 'on the wiki' }, src: 'Source', tab: ' (opens in a new tab)',
    loved: 'Most loved files of {y}', votes: '{n} votes', n: '{n} files from this year', year: 'Year', slide: 'Choose a year', none: 'Nothing of this kind in {y}.', next: 'Coming up',
    w07: 'The post had no wiki yet, so there are no pages from 2007 to count.', w08: 'SCP-173 is from 2007, but its page on Wikidot dates from 25 July 2008.',
    end: 'You are up to date', endP: 'What did you miss while you were away?', endA: 'Tear off the calendar', top: 'Back to 2007',
    err: 'The files did not load, so the lines are missing. The events are all here.', by: 'Dates and votes from the SCP Wiki, collected on {d}. A page that was rewritten can carry a newer date than its number suggests. Articles by their authors, CC BY-SA 3.0.', cls: 'Class {c}',
  },
  'pt-BR': {
    h: 'De uma postagem a {n} fichas', p: 'A SCP Wiki ano a ano: concursos, jogos, o ramo em português e as fichas que mais receberam votos.',
    go: 'Começar em 2007', cont: 'Voltar para {y}', howT: 'Role a página, arraste para o lado ou use o controle de baixo.', linesT: 'Cada risco é uma ficha, no dia em que a página foi criada no Wikidot. Mais votos, risco mais alto. Toque em um para ver o nome.', how: 'Role a página, arraste para o lado, use as setas do teclado ou o controle de baixo.', lines: 'Cada risco é uma ficha, no dia em que a página dela foi criada no Wikidot. Quanto mais votos, mais alto. Aponte para um deles e veja o nome.',
    show: 'Mostrar', all: 'Tudo', con: 'Concursos', play: 'Jogos e séries', pt: 'Ramo em português', wiki: 'A wiki', one: { con: 'concurso', play: 'jogos e séries', pt: 'ramo em português', wiki: 'na wiki' }, src: 'Fonte', tab: ' (abre em outra aba)',
    loved: 'As mais queridas de {y}', votes: '{n} votos', n: '{n} fichas deste ano', year: 'Ano', slide: 'Escolher o ano', none: 'Nada desse tipo em {y}.', next: 'Vem aí',
    w07: 'Ainda não havia wiki, então 2007 não tem páginas para contar.', w08: 'O SCP-173 é de 2007, mas a página dele no Wikidot é de 25 de julho de 2008.',
    end: 'Você está em dia', endP: 'E o que você perdeu enquanto esteve longe?', endA: 'Arrancar as folhas do calendário', top: 'Voltar a 2007',
    err: 'As fichas não carregaram, então os riscos não aparecem. Os acontecimentos estão todos aqui.', by: 'Datas e votos da SCP Wiki, colhidos em {d}. Uma página reescrita pode ter data mais nova do que o número dela sugere. Artigos de seus autores, CC BY-SA 3.0.', cls: 'Classe {c}',
  },
}
const MARK: Record<Kind, string> = {
  con: '<path d="M6 3h12v5a6 6 0 0 1-12 0zM10.500 13h3v4h-3zM7 17h10v4H7z"/>', play: '<path d="M5 3l15 9-15 9z"/>',
  pt: '<path d="M3 3h18v13H11l-6 5v-5H3z"/>', wiki: '<path d="M5 2h10l5 5v15H5z"/>',
}
const KINDS: Kind[] = ['con', 'play', 'pt', 'wiki']
/** Where the visitor was, so that coming back from a file is one click. */
let lastYear = 0

/** `at`: /years is this same room, opened in front of the calendar at its end. */
export function timelineView(at: '' | 'years' = ''): View {
  const hang = calendar()
  /** Until the visitor moves, the calendar stays in front of them while the strip finds its length. */
  let hold = at === 'years'
  let kind: Kind | '' = ''
  let year = 0
  let data: Files | null = null
  let failed = false
  return room('tl', at ? tr('What year did you stop?', 'Em que ano você parou?') : tr('Timeline of the wiki', 'Linha do tempo da wiki'), (main, L, end) => {
    const s = T[L]
    const num = (n: number) => n.toLocaleString(L)
    const when = (y: number, m?: number, d?: number) => (m ? new Date(Date.UTC(y, m - 1, d ?? 1)).toLocaleDateString(L === 'en' ? 'en-GB' : L, { month: 'long', ...(d ? { day: 'numeric' } : {}), timeZone: 'UTC' }) : '')
    const touch = matchMedia('(pointer: coarse)').matches
    const heading = () => put(s.h, { n: data ? num(data.rows.length) : num(9900) })
    main.innerHTML = `<section class="tl-run"><div class="tl-st">
        <div class="tl-bar" role="group" aria-label="${s.show}">${(['', ...KINDS] as const).map((k) => `<button type="button" data-k="${k}" aria-pressed="${k === kind}">${k ? `<svg viewBox="0 0 24 24" aria-hidden="true">${MARK[k]}</svg>` : ''}${s[k || 'all']}</button>`).join('')}</div>
        <div class="tl-win"><div class="tl-strip">
          <div class="tl-in"><div><h1>${heading()}</h1><p>${s.p}</p><p class="tl-go"><button type="button" class="tl-b" data-y="2007">${s.go}${icons.arrow}</button>${lastYear > 2007 ? `<button type="button" class="tl-b is-l" data-y="${lastYear}">${put(s.cont, { y: lastYear })}</button>` : ''}</p></div>
            <div class="tl-hw"><p>${touch ? s.howT : s.how}</p><p>${touch ? s.linesT : s.lines}</p></div></div>
          ${SPAN.map((y) => `<section class="tl-y" data-y="${y}" aria-labelledby="tl${y}"><h2 id="tl${y}">${y}</h2>
            <div class="tl-g">${FACTS[y].map((f) => `<div class="tl-f" data-k="${f.k}"><p class="tl-k"><svg viewBox="0 0 24 24" aria-hidden="true">${MARK[f.k]}</svg><b>${[when(y, f.m, f.d) || (y > 2026 ? s.next : ''), s.one[f.k]].filter(Boolean).join(', ')}</b></p><p>${f.t[L]}</p><a href="${f.src}" target="_blank" rel="noopener noreferrer">${s.src}<span class="sr-only">: ${esc(f.t[L])}${s.tab}</span></a></div>`).join('')}
              <p class="tl-no" hidden>${put(s.none, { y })}</p><div class="tl-lv" data-lv="${y}"></div></div></section>`).join('')}
          <div class="tl-out"><h2>${s.end}</h2><p>${s.endP}</p><p class="tl-go"><button type="button" class="tl-b" data-cal>${s.endA}${icons.arrow}</button><button type="button" class="tl-b is-l" data-y="2007">${s.top}</button></p></div>
        </div></div>
        <div class="tl-cvb"><canvas aria-hidden="true"></canvas><a class="tl-tip" hidden></a></div>
        <div class="tl-nav"><div class="tl-mini" aria-hidden="true">${SPAN.map((_, i) => `<i style="left:${(i / (SPAN.length - 1)) * 100}%"></i>`).join('')}</div><input type="range" min="${SPAN[0]}" max="${SPAN[SPAN.length - 1]}" step="1" aria-label="${s.slide}" /><output aria-hidden="true"></output></div>
      </div></section><section class="yr"></section><p class="tl-by" role="status"></p>`
    const cal = main.querySelector<HTMLElement>('.yr')!
    hang(cal, L, end)
    const q = <E extends Element = HTMLElement>(x: string) => main.querySelector<E>(x)!
    const run = q('.tl-run')
    const st = q('.tl-st')
    const win = q('.tl-win')
    const strip = q('.tl-strip')
    const cv = q<HTMLCanvasElement>('canvas')
    const c = cv.getContext('2d')!
    const tip = q<HTMLAnchorElement>('.tl-tip')
    const slide = q<HTMLInputElement>('input')
    const out = q<HTMLOutputElement>('output')
    const cols = [...main.querySelectorAll<HTMLElement>('.tl-y')]
    const nums = cols.map((e) => e.querySelector('h2')!)
    let left: number[] = []
    let wide: number[] = []
    let numW: number[] = []
    let vw = 1
    let max = 1
    let x = -1
    let ph = 0
    let pw = 0
    let lines: { x: number; h: number; f: FileRow; top: boolean }[] = []
    let hot: (typeof lines)[number] | null = null
    let dead = false

    /** Every file of a year, in date order, inside its month. */
    const spread = () => {
      lines = []
      if (!data) return
      const by = new Map<string, FileRow[]>()
      for (const f of data.rows) {
        const k = f.date.slice(0, 7)
        if (by.has(k)) by.get(k)!.push(f)
        else by.set(k, [f])
      }
      // the opening panel shows all of them at once
      const t0 = Date.UTC(2008, 6, 1)
      const t1 = Date.parse(data.date)
      const all = data.rows.map((f) => ({ x: vw * (0.03 + 0.94 * Math.min(1, (Date.parse(f.date) - t0) / (t1 - t0))), h: Math.sqrt(Math.max(4, f.rating) / 11300), f, top: false }))
      ;[...all].sort((a, b) => b.f.rating - a.f.rating).slice(0, vw > 900 ? 14 : 7).forEach((l) => { l.top = true })
      lines.push(...all)
      cols.forEach((_, i) => {
        const y = SPAN[i]
        const all: typeof lines = []
        for (let m = 0; m < 12; m++) {
          const g = (by.get(`${y}-${String(m + 1).padStart(2, '0')}`) ?? []).sort((a, b) => a.date.localeCompare(b.date) || +a.id - +b.id)
          g.forEach((f, j) => all.push({ x: left[i] + ((m + (j + 0.5) / g.length) / 12) * wide[i], h: Math.sqrt(Math.max(4, f.rating) / 11300), f, top: false }))
        }
        ;[...all].sort((a, b) => b.f.rating - a.f.rating).slice(0, 3).forEach((l) => { l.top = true })
        lines.push(...all)
      })
    }
    const draw = () => {
      const d = Math.min(2, devicePixelRatio)
      if (cv.width !== Math.round(pw * d) || cv.height !== Math.round(ph * d)) {
        cv.width = Math.round(pw * d)
        cv.height = Math.round(ph * d)
      }
      c.setTransform(d, 0, 0, d, 0, 0)
      c.clearRect(0, 0, pw, ph)
      const base = ph - 26
      const room = base - 26
      const calm = reducedMotion()
      c.fillStyle = '#fff4dc'
      c.fillRect(0, base, pw, 2)
      // months, and years on the opening panel
      c.font = "600 14px Archivo, sans-serif"
      c.textBaseline = 'top'
      if (x < vw)
        for (let y = 2009; y < 2027; y += vw > 900 ? 1 : 3) {
          const px = vw * (0.03 + (0.94 * (Date.UTC(y, 0, 1) - Date.UTC(2008, 6, 1))) / (Date.UTC(2026, 11, 22) - Date.UTC(2008, 6, 1))) - x
          c.fillRect(px, base, 1, 7)
          c.fillText(String(y), px + 5, base + 9)
        }
      SPAN.forEach((_, i) => {
        if (left[i] - x > pw || left[i] + wide[i] - x < 0) return
        for (let m = 0; m < 12; m++) {
          const px = left[i] - x + (m / 12) * wide[i]
          c.fillRect(px, base, m ? 1 : 3, m ? 7 : 20)
          if (m % (wide[i] > 620 ? 1 : 3) === 0) c.fillText(new Date(Date.UTC(2020, m, 1)).toLocaleDateString(L, { month: 'short', timeZone: 'UTC' }).replace('.', ''), px + 6, base + 9)
        }
        // what happened, on its day
        for (const f of FACTS[SPAN[i]]) {
          if (!f.m || (kind && f.k !== kind)) continue
          const px = left[i] - x + ((f.m - 1 + ((f.d ?? 15) - 1) / 31) / 12) * wide[i]
          c.beginPath()
          c.moveTo(px, base - 7)
          c.lineTo(px + 7, base)
          c.lineTo(px, base + 7)
          c.lineTo(px - 7, base)
          c.fillStyle = '#ffd23c'
          c.fill()
          c.fillStyle = '#fff4dc'
        }
      })
      const grow = (px: number) => (calm ? 1 : Math.min(1, Math.max(0, (pw - px) / 220)) ** 0.6)
      c.globalAlpha = 0.72
      for (const l of lines) {
        const px = l.x - x
        if (px < -4 || px > pw + 4 || l.top) continue
        const h = l.h * room * grow(px)
        c.fillRect(px, base - h, 1, h)
      }
      c.globalAlpha = 1
      c.font = "800 16px Archivo, sans-serif"
      c.textBaseline = 'alphabetic'
      c.textAlign = 'center'
      const names: [number, number, number, string, boolean][] = []
      for (const l of lines) {
        const px = l.x - x
        if (px < -40 || px > pw + 40 || !(l.top || l === hot)) continue
        const h = l.h * room * grow(px)
        c.fillStyle = l === hot ? '#ffd23c' : '#fff4dc'
        c.fillRect(px - 2, base - h, 4, h)
        if (l.top) names.push([px, base - h - 7, l.f.rating, l.f.id, l === hot])
      }
      // numbers last, the most loved first; one that would run into another stays out
      names.sort((a, b) => b[2] - a[2]).forEach(([px, y, , id, on], i) => {
        if (names.slice(0, i).some((o) => o[3] && Math.abs(o[0] - px) < 46 && o[1] < y + 20)) return void (names[i][3] = '')
        c.fillStyle = on ? '#ffd23c' : '#fff4dc'
        c.fillText(id, Math.max(18, px), y)
      })
      c.fillStyle = '#fff4dc'
      c.textAlign = 'left'
    }
    const here = () => {
      const p = x + vw * 0.4
      let i = 0
      while (i < left.length - 1 && left[i + 1] <= p) i++
      return p < left[0] ? -1 : i
    }
    const showTip = (l: (typeof lines)[number] | null) => {
      hot = l
      tip.hidden = !l
      if (!l) return
      tip.href = hrefOf(l.f.id)
      tip.innerHTML = `<b>SCP-${l.f.id}</b> ${titleOf(l.f, L) === `SCP-${l.f.id}` ? '' : esc(titleOf(l.f, L))}<span>${[l.f.cls >= 0 ? put(s.cls, { c: CLASSES[l.f.cls] }) : '', new Date(`${l.f.date}T00:00Z`).toLocaleDateString(L === 'en' ? 'en-GB' : L, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }), put(s.votes, { n: num(l.f.rating) })].filter(Boolean).join(', ')}</span>`
      const w = tip.offsetWidth
      tip.style.left = `${Math.max(8, Math.min(pw - w - 8, l.x - x - w / 2))}px`
    }
    /** Page scroll at which the strip starts to move. */
    const zero = () => run.offsetTop - parseFloat(getComputedStyle(st).top)
    const frame = () => {
      if (dead) return
      const nx = Math.max(0, Math.min(max, scrollY - zero()))
      if (nx === x) return
      x = nx
      strip.style.transform = `translate3d(${-x}px,0,0)`
      nums.forEach((n, i) => {
        if (left[i] - x > vw || left[i] + wide[i] - x < 0) return
        n.style.transform = `translateX(${Math.max(0, Math.min(wide[i] - numW[i] - 40, x - left[i]))}px)`
      })
      const i = here()
      const y = i < 0 ? 0 : SPAN[i]
      if (y !== year) {
        if (year) tick(0.5 + Math.max(0, i) * 0.03)
        year = y
        if (y) lastYear = y
      }
      const v = String(y || SPAN[0])
      if (document.activeElement !== slide || slide.value !== v) slide.value = v
      slide.setAttribute('aria-valuetext', v)
      out.textContent = v
      out.style.left = `${((+v - SPAN[0]) / (SPAN.length - 1)) * 100}%`
      if (hot) showTip(null)
      draw()
    }
    const goTo = (px: number, soft = true) => scrollTo({ top: zero() + Math.max(0, Math.min(max, px)), behavior: soft && !reducedMotion() ? 'smooth' : 'instant' as ScrollBehavior })
    const goYear = (y: number, soft = true) => goTo(left[SPAN.indexOf(y)] - (vw > 900 ? 48 : 0), soft)
    const layout = (keep = true) => {
      const i = here()
      const off = i >= 0 && left.length ? (x - left[i]) / wide[i] : 0
      vw = win.clientWidth
      // as many rows as the tallest line of text allows
      strip.style.setProperty('--rows', '1')
      const g = q('.tl-g')
      const room = g.clientHeight
      const tall = Math.max(...[...main.querySelectorAll<HTMLElement>('.tl-f:not([hidden])')].map((e) => e.scrollHeight), 60)
      strip.style.setProperty('--rows', String(Math.max(1, Math.floor((room + 18) / (tall + 18)))))
      left = cols.map((e) => e.offsetLeft)
      wide = cols.map((e) => e.offsetWidth)
      numW = nums.map((e) => e.offsetWidth)
      max = strip.scrollWidth - vw
      run.style.height = `${st.offsetHeight + max}px`
      pw = cv.clientWidth
      ph = cv.clientHeight
      spread()
      x = -1
      // in calm mode a new height only counts one frame later
      if (hold) [0, 60, 200].forEach((ms) => window.setTimeout(() => { if (hold && !dead) cal.scrollIntoView({ behavior: 'instant' as ScrollBehavior }) }, ms))
      else if (keep && i >= 0 && scrollY < zero() + max) scrollTo({ top: zero() + left[i] + off * wide[i], behavior: 'instant' as ScrollBehavior })
      frame()
    }
    const fill = () => {
      main.querySelectorAll<HTMLElement>('.tl-lv').forEach((e) => {
        const y = +e.dataset.lv!
        if (!data) return
        const of = data.rows.filter((f) => f.date.startsWith(String(y))).sort((a, b) => b.rating - a.rating)
        if (!of.length) {
          e.innerHTML = y === 2007 ? `<p>${s.w07}</p>` : ''
          return
        }
        e.innerHTML = `<h3>${put(s.loved, { y })}</h3><ul>${of.slice(0, 3).map((f) => `<li><a href="${hrefOf(f.id)}"><span class="tl-cv">${cover(f)}</span><b${L === 'pt-BR' && !f.pt ? ' lang="en"' : ''}>${esc(titleOf(f, L))}</b><span>${put(s.votes, { n: num(f.rating) })}</span></a></li>`).join('')}</ul><p>${put(s.n, { n: num(of.length) })}. ${y === 2008 ? s.w08 : ''}</p>`
      })
      if (data) {
        q('h1').textContent = heading()
        const count = SPAN.map((y) => data!.rows.filter((f) => f.date.startsWith(String(y))).length)
        const top = Math.max(...count)
        main.querySelectorAll<HTMLElement>('.tl-mini i').forEach((e, i) => { e.style.height = `${(count[i] / top) * 100}%` })
      }
      q('.tl-by').textContent = failed ? s.err : data ? put(s.by, { d: new Date(`${data.date}T00:00Z`).toLocaleDateString(L === 'en' ? 'en-GB' : L, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) }) : ''
    }
    const sieve = () => {
      main.querySelectorAll<HTMLElement>('.tl-f').forEach((e) => { e.hidden = !!kind && e.dataset.k !== kind })
      cols.forEach((e) => { e.querySelector<HTMLElement>('.tl-no')!.hidden = !!e.querySelector('.tl-f:not([hidden])') })
      main.querySelectorAll<HTMLElement>('.tl-bar button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === kind)))
    }

    // hands: drag the strip sideways, with a little glide at the end
    let from: { x: number; y: number; t: number; id: number; on: boolean } | null = null
    let speed = 0
    let glide = 0
    let ate = false
    st.addEventListener('dragstart', (e) => e.preventDefault())
    st.addEventListener('pointerdown', (e) => {
      cancelAnimationFrame(glide)
      ate = false
      if (e.button || (e.target as Element).closest('input,.tl-bar')) return
      from = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, on: false }
      speed = 0
    })
    const near = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect()
      const px = e.clientX - r.left + x
      let best: (typeof lines)[number] | null = null
      const reach = e.pointerType === 'touch' ? 14 : 5
      for (const l of lines) if (Math.abs(l.x - px) <= reach && (!best || l.f.rating > best.f.rating)) best = l
      if (best !== hot) {
        showTip(best)
        draw()
      }
    }
    const move = (e: PointerEvent) => {
      if (!from) {
        if (e.target === cv && e.pointerType === 'mouse') near(e)
        return
      }
      if (!from.on) {
        if (Math.abs(e.clientX - from.x) < 7) return
        from.on = true
        st.setPointerCapture(from.id)
        st.classList.add('is-drag')
        from.x = e.clientX
      }
      const dx = from.x - e.clientX
      speed = speed * 0.6 + (dx / Math.max(1, e.timeStamp - from.t)) * 0.4
      from.x = e.clientX
      from.t = e.timeStamp
      scrollBy({ top: dx, behavior: 'instant' as ScrollBehavior })
    }
    const drop = (e: PointerEvent) => {
      if (!from) return
      const on = from.on
      from = null
      st.classList.remove('is-drag')
      if (!on) {
        if (e.type === 'pointerup' && e.target === cv && e.pointerType !== 'mouse') near(e)
        return
      }
      ate = true
      setTimeout(() => { ate = false }, 60)
      if (reducedMotion() || Math.abs(speed) < 0.1) return
      let t = performance.now()
      const go = (now: number) => {
        scrollBy({ top: speed * (now - t), behavior: 'instant' as ScrollBehavior })
        speed *= 0.994 ** (now - t)
        t = now
        if (Math.abs(speed) > 0.03 && !dead) glide = requestAnimationFrame(go)
      }
      glide = requestAnimationFrame(go)
    }
    st.addEventListener('pointermove', move)
    st.addEventListener('pointerup', drop)
    st.addEventListener('pointercancel', drop)
    cv.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse' || (e.relatedTarget as Element | null)?.closest?.('.tl-tip')) return
      showTip(null)
      draw()
    })
    cv.addEventListener('click', () => { if (hot && !ate && matchMedia('(hover: hover)').matches) goPage(hrefOf(hot.f.id)) })
    st.addEventListener('click', (e) => {
      if (ate) {
        e.preventDefault()
        e.stopPropagation()
      }
    }, true)
    const ears = new AbortController()
    main.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('button')
      if (b?.dataset.y) goYear(+b.dataset.y)
      else if (b?.dataset.cal !== undefined) cal.scrollIntoView({ behavior: reducedMotion() ? 'instant' as ScrollBehavior : 'smooth' })
      else if (b?.dataset.k !== undefined) {
        kind = b.dataset.k as Kind | ''
        sieve()
        layout()
      }
    }, { signal: ears.signal })
    slide.addEventListener('input', () => goYear(+slide.value, false))
    // a link reached with Tab may be off the strip
    strip.addEventListener('focusin', (e) => {
      const r = (e.target as Element).getBoundingClientRect()
      if (!(e.target as Element).matches(':focus-visible') || (r.left >= 12 && r.right <= vw - 12)) return
      goTo(x + r.left - vw * 0.3, false)
    })
    const keys = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.('input,[role=dialog],.mn-p') || scrollY > zero() + max + 40) return
      const i = here()
      const edge = i >= 0 && x - left[i] > (vw > 900 ? -47 : 1) + 4
      if (e.key === 'ArrowRight') { if (i < SPAN.length - 1) goYear(SPAN[i + 1]) } else if (e.key === 'ArrowLeft') i < 1 && !edge ? goTo(0) : goYear(SPAN[edge ? i : i - 1])
      else if (e.key === 'Home') goTo(0)
      else if (e.key === 'End') goTo(max)
      else return
      e.preventDefault()
    }
    const size = () => layout()
    const free = () => { hold = false }
    for (const k of ['wheel', 'pointerdown', 'keydown', 'touchmove']) addEventListener(k, free, { passive: true })
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => { ticking = false; frame() })
    }
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', size)
    addEventListener('keydown', keys)
    end(() => {
      dead = true
      ears.abort()
      cancelAnimationFrame(glide)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', size)
      removeEventListener('keydown', keys)
      for (const k of ['wheel', 'pointerdown', 'keydown', 'touchmove']) removeEventListener(k, free)
    })
    const back = year
    sieve()
    fill()
    layout(false)
    if (back) goYear(back, false) // the language changed: stay in the same year
    document.fonts.ready.then(() => !dead && layout())
    if (!data) loadFiles().then((d) => { data = d }, () => { failed = true }).then(() => {
      if (dead) return
      fill()
      layout()
    })
  })
}
