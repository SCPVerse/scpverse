// Round 6: the file on paper.
// 24 a "CLASSIFIED" stamp that lands when the sheet comes into view
// 25 bars you scratch off with the mouse (click, Enter or a tap still reveal the whole bar)
// 26 coffee ring, staple and a photo clipped to the sheet
// 27 the bars marked with a padlock open only with level-2 clearance (see clearance.ts)
// 34 printing gives the official file (the print rules live in style.css)
import { gsap } from 'gsap'
import { variant } from '../../variants'
import { t } from '../../i18n'
import { denySound, playUi, scratchSound, stampSound } from '../../audio/sound'
import { LOCK, hasClearance, onClearance } from './clearance'
import { photoSvg } from './statue'

export const STAMP = variant('stamp', ['a', 'b'] as const, 'a') // a lands on view · b already on the paper
export const SCRATCH = variant('scratch', ['a', 'b'] as const, 'a') // a scratch with the mouse · b click wipe only
export const DECOR = variant('decor', ['a', 'b', 'c'] as const, 'a') // a ring, staple, photo · b ring and staple · c none
export const PRINT = variant('print', ['a', 'b'] as const, 'a') // a the official print · b whatever the browser does

/** Extra markup for the sheet, by position. */
export const dossierBits = {
  top: () =>
    `<header class="print-head" aria-hidden="true"><span data-i18n="scp173.printHead"></span><span class="print-meta"></span></header>` +
    (DECOR !== 'c' ? `<svg class="staple" viewBox="0 0 60 20" aria-hidden="true" focusable="false"><path d="M4 16 V6 Q4 3 7 3 H53 Q56 3 56 6 V16" fill="none" stroke="#8d918f" stroke-width="3.2" stroke-linecap="round"/><path d="M6 5 H54" stroke="#d6dad7" stroke-width="1.2" stroke-linecap="round"/></svg>` : '') +
    (DECOR !== 'c'
      ? `<svg class="coffee" viewBox="0 0 200 200" aria-hidden="true" focusable="false"><defs><filter id="cf-rough" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter></defs><g filter="url(#cf-rough)"><circle cx="100" cy="100" r="74" fill="#8a5a2b" fill-opacity="0.05"/><circle cx="100" cy="100" r="74" fill="none" stroke="#7a4a1f" stroke-opacity="0.32" stroke-width="5"/><path d="M 34 132 A 74 74 0 0 1 60 40" fill="none" stroke="#6b3f18" stroke-opacity="0.28" stroke-width="2.5"/><circle cx="172" cy="150" r="5" fill="#7a4a1f" fill-opacity="0.22"/></g></svg>`
      : ''),
  stamp: () => `<span class="stamp-cls" aria-hidden="true" data-i18n="scp173.stampClassified"></span>`,
  photo: () =>
    DECOR === 'a'
      ? `<figure class="pin-photo" aria-hidden="true"><svg class="clip" viewBox="0 0 24 64" focusable="false"><path d="M8 58 V12 a6 6 0 0 1 12 0 V50 a4 4 0 0 1 -8 0 V16" fill="none" stroke="#9aa09c" stroke-width="2.4" stroke-linecap="round"/></svg><div class="photo-img">${photoSvg()}</div><figcaption data-i18n="scp173.photoCaption"></figcaption></figure>`
      : '',
  foot: () =>
    `<footer class="print-foot" aria-hidden="true"><p class="print-credit"></p><p>scp-wiki.wikidot.com/scp-173 · creativecommons.org/licenses/by-sa/3.0</p></footer>`,
}

export function mountDossier(root: HTMLElement, reduced: boolean) {
  const sheet = root.querySelector('.sheet-173') as HTMLElement
  const access = root.querySelector('.file-access') as HTMLElement
  const stamp = sheet.querySelector('.stamp-cls') as HTMLElement | null
  root.dataset.print = PRINT
  if (PRINT === 'a') document.documentElement.classList.add('print-173')
  const fine = matchMedia('(pointer: fine)').matches
  const scratchOn = SCRATCH === 'a' && fine
  const revealed = new Set<number>()
  let layer: HTMLElement | null = null
  let canvases: { i: number; c: HTMLCanvasElement; x: number; y: number }[] = []
  let suppressClick = false
  const offs: (() => void)[] = []

  const bars = () => [...sheet.querySelectorAll<HTMLButtonElement>('.redact')]
  const locked = (b: HTMLElement) => b.classList.contains('is-l2') && !hasClearance()

  const writeAccess = (flash = false) => {
    const m = t().scp173
    const lockedAny = LOCK === 'a' && sheet.querySelector('.redact.is-l2')
    const parts = [hasClearance() && LOCK === 'a' ? m.fileAccess2 : m.fileAccess1, scratchOn ? m.fileScratch : m.fileTap]
    if (lockedAny && !hasClearance()) parts.push(m.fileLocked)
    access.textContent = parts.join(' ')
    if (flash) {
      access.classList.remove('is-flash')
      void access.offsetWidth
      access.classList.add('is-flash')
    }
  }

  // ------------------------------------------------------------ reveal
  const reveal = (b: HTMLButtonElement, how: 'wipe' | 'scratch' | 'instant') => {
    const i = Number(b.dataset.i)
    revealed.add(i)
    canvases
      .filter((c) => c.i === i)
      .forEach((c) => (how === 'scratch' && !reduced ? gsap.to(c.c, { opacity: 0, duration: 0.25, onComplete: () => c.c.remove() }) : c.c.remove()))
    canvases = canvases.filter((c) => c.i !== i)
    const mark = document.createElement('mark')
    mark.className = 'revealed'
    mark.textContent = b.textContent ?? ''
    b.replaceWith(mark)
    if (how === 'instant' || how === 'scratch' || reduced) {
      mark.style.setProperty('--wipe', '100%')
      return mark
    }
    gsap.fromTo(mark, { '--wipe': '0%' }, { '--wipe': '100%', duration: 0.55, ease: 'power2.inOut' })
    return mark
  }

  const deny = (b: HTMLButtonElement) => {
    denySound()
    writeAccess(true)
    if (!reduced) gsap.fromTo(b, { x: 0 }, { keyframes: { x: [-5, 5, -3, 3, 0] }, duration: 0.32, ease: 'none' })
    // say it again so screen readers hear it
    const m = t().scp173
    access.textContent = m.denied
    window.setTimeout(() => writeAccess(), 2600)
  }

  // ------------------------------------------------------------ scratch layer (25)
  const ink = (c: HTMLCanvasElement, w: number, h: number) => {
    const g = c.getContext('2d')!
    g.fillStyle = '#121110'
    g.fillRect(0, 0, w, h)
    // marker strokes: a few lighter streaks along the bar
    g.globalAlpha = 0.18
    g.strokeStyle = '#2b2926'
    for (let k = 0; k < 4; k++) {
      g.lineWidth = 1 + Math.random() * 1.5
      g.beginPath()
      const y = (h / 5) * (k + 1) + (Math.random() - 0.5) * 2
      g.moveTo(0, y)
      g.lineTo(w, y + (Math.random() - 0.5) * 2)
      g.stroke()
    }
    g.globalAlpha = 1
  }
  const build = () => {
    if (!scratchOn) return
    layer?.remove()
    canvases = []
    layer = document.createElement('div')
    layer.className = 'scratch-layer'
    layer.setAttribute('aria-hidden', 'true')
    sheet.append(layer)
    const base = sheet.getBoundingClientRect()
    const dpr = Math.min(2, devicePixelRatio || 1)
    for (const b of bars()) {
      if (locked(b)) {
        b.classList.remove('is-scratch')
        continue
      }
      b.classList.add('is-scratch')
      const i = Number(b.dataset.i)
      for (const r of b.getClientRects()) {
        const c = document.createElement('canvas')
        const x = r.left - base.left
        const y = r.top - base.top
        c.width = Math.ceil(r.width * dpr)
        c.height = Math.ceil(r.height * dpr)
        c.style.cssText = `left:${x}px;top:${y}px;width:${r.width}px;height:${r.height}px`
        const g = c.getContext('2d')!
        g.scale(dpr, dpr)
        ink(c, r.width, r.height)
        layer.append(c)
        canvases.push({ i, c, x, y })
      }
    }
  }

  let drawing = false
  let lx = 0
  let ly = 0
  let moved = 0
  let lastGrain = 0
  const touched = new Set<number>()
  const local = (e: PointerEvent) => {
    const base = sheet.getBoundingClientRect()
    return [e.clientX - base.left, e.clientY - base.top]
  }
  const scrape = (x0: number, y0: number, x1: number, y1: number) => {
    let hit = false
    for (const k of canvases) {
      const w = parseFloat(k.c.style.width)
      const h = parseFloat(k.c.style.height)
      const minX = Math.min(x0, x1) - 14
      const maxX = Math.max(x0, x1) + 14
      const minY = Math.min(y0, y1) - 14
      const maxY = Math.max(y0, y1) + 14
      if (maxX < k.x || minX > k.x + w || maxY < k.y || minY > k.y + h) continue
      const g = k.c.getContext('2d')!
      g.globalCompositeOperation = 'destination-out'
      g.lineCap = 'round'
      g.lineWidth = 18
      g.beginPath()
      g.moveTo(x0 - k.x, y0 - k.y)
      g.lineTo(x1 - k.x + 0.01, y1 - k.y)
      g.stroke()
      g.globalCompositeOperation = 'source-over'
      touched.add(k.i)
      hit = true
    }
    return hit
  }
  const cleared = (i: number) => {
    let clear = 0
    let all = 0
    for (const k of canvases.filter((c) => c.i === i)) {
      const d = k.c.getContext('2d')!.getImageData(0, 0, k.c.width, k.c.height).data
      for (let p = 3; p < d.length; p += 16) {
        all++
        if (d[p] < 100) clear++
      }
    }
    return all ? clear / all : 1
  }
  const onDown = (e: PointerEvent) => {
    if (!scratchOn || e.pointerType === 'touch' || e.button !== 0) return
    ;[lx, ly] = local(e)
    drawing = true
    moved = 0
  }
  const onMove = (e: PointerEvent) => {
    if (!drawing) return
    const [x, y] = local(e)
    moved += Math.hypot(x - lx, y - ly)
    if (scrape(lx, ly, x, y)) {
      e.preventDefault()
      const now = performance.now()
      if (now - lastGrain > 60) {
        scratchSound()
        lastGrain = now
      }
    }
    lx = x
    ly = y
  }
  const onUp = () => {
    if (!drawing) return
    drawing = false
    if (moved > 6) suppressClick = true
    for (const i of touched) {
      if (cleared(i) > 0.5) {
        const b = sheet.querySelector<HTMLButtonElement>(`.redact[data-i="${i}"]`)
        if (b) reveal(b, 'scratch')
      }
    }
    touched.clear()
    window.setTimeout(() => (suppressClick = false), 0)
  }
  sheet.addEventListener('pointerdown', onDown)
  addEventListener('pointermove', onMove)
  addEventListener('pointerup', onUp)
  offs.push(() => {
    sheet.removeEventListener('pointerdown', onDown)
    removeEventListener('pointermove', onMove)
    removeEventListener('pointerup', onUp)
  })
  // keep text from being selected while scratching
  const noSelect = (e: Event) => drawing && e.preventDefault()
  sheet.addEventListener('selectstart', noSelect)

  // ------------------------------------------------------------ bind (after every render)
  const bind = () => {
    bars().forEach((b, i) => {
      b.dataset.i = String(i)
      if (revealed.has(i)) {
        reveal(b, 'instant')
        return
      }
      const isLocked = locked(b)
      b.classList.toggle('is-locked', isLocked)
      b.setAttribute('aria-label', isLocked ? t().scp173.lockedLabel : t().scp173.revealLabel)
      b.addEventListener('click', () => {
        if (suppressClick) return
        if (locked(b)) return deny(b)
        playUi('press')
        const mark = reveal(b, 'wipe')
        mark.tabIndex = -1
        mark.focus({ preventScroll: true })
      })
    })
    writeAccess()
    requestAnimationFrame(build)
  }

  // rebuild the ink when the text reflows (fonts, resize, language)
  let rebuild = 0
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(rebuild)
    rebuild = requestAnimationFrame(build)
  })
  ro.observe(sheet)
  offs.push(() => ro.disconnect())

  offs.push(
    onClearance(() => {
      bars().forEach((b) => {
        b.classList.remove('is-locked')
        b.setAttribute('aria-label', t().scp173.revealLabel)
      })
      writeAccess()
      build()
    }),
  )

  // ------------------------------------------------------------ stamp (24)
  if (stamp) {
    if (STAMP === 'b' || reduced) stamp.classList.add('is-in')
    else {
      const io = new IntersectionObserver(
        (es) => {
          if (!es.some((e) => e.isIntersecting)) return
          io.disconnect()
          gsap.fromTo(
            stamp,
            { scale: 2.3, opacity: 0 },
            {
              scale: 1,
              opacity: 0.88,
              duration: 0.2,
              ease: 'power3.in',
              delay: 0.25,
              onComplete: () => {
                stamp.classList.add('is-in')
                stampSound()
                gsap.fromTo(sheet, { y: 0 }, { keyframes: { y: [2, -1, 0] }, duration: 0.18, ease: 'none' })
              },
            },
          )
        },
        { threshold: 0.5 },
      )
      io.observe(stamp)
      offs.push(() => io.disconnect())
    }
  }

  // ------------------------------------------------------------ print (34)
  const beforePrint = () => {
    const d = new Date()
    const p2 = (n: number) => String(n).padStart(2, '0')
    const when = `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`
    const m = t().scp173
    const meta = sheet.querySelector('.print-meta')
    if (meta) meta.textContent = m.printMeta.replace('{date}', when).replace('{n}', hasClearance() ? '2' : '1')
    const credit = sheet.querySelector('.print-credit')
    if (credit) credit.textContent = `${m.credit} ${m.dossier.footer}`
  }
  addEventListener('beforeprint', beforePrint)
  offs.push(() => removeEventListener('beforeprint', beforePrint))
  beforePrint()

  return {
    bind,
    refresh() {
      bind()
    },
    destroy() {
      offs.forEach((f) => f())
      document.documentElement.classList.remove('print-173')
      layer?.remove()
    },
  }
}
