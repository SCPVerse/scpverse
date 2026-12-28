// SCP-173: a bespoke page. Its own palette, type, motion and sound.
import { cassetteFor } from './tapes/cassette'
import '../styles/scp173.css'
import { reducedMotion } from '../ui/calm'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { applyI18n, fill, getLang, onLang, t } from '../i18n'
import { controls, bindTopbar } from '../ui/topbar'
import { playing } from '../address'
import { backTo } from '../ui/history'
import { homeLink } from '../ui/scp-page'
import { icons } from '../ui/icons'
import { setLight, setScene } from '../audio/sound'
import { whenEntered } from '../ui/gate'
import { mountCell } from './scp173/cell'
import { HERE, X, type Mode } from './scp173/modes'
import { boardSvg } from './scp173/art'
import { setHere } from '../ui/here'
import { mountVigil } from './scp173/vigil'
import { mountStalker } from './scp173/stalker'
import { dossierBits, mountDossier } from './scp173/dossier'
import { mountWebcam, webcamMarkup } from './scp173/webcam'
import { acsMarkup, mountAcs } from './scp173/acs'
import { drillMarkup, mountDrill } from './scp173/drill'
import { authorIn, className, upcoming } from '../data/scps'
import { variant } from '../variants'
import { nextMarkup, typeNext, favButton } from '../ui/scp-page'
import { markSeen, toggleFav } from '../store'

// 21: a = the incident report on paper · b = the first slice's end card
const REPORT = variant('report', ['a', 'b'] as const, 'a')
import type { View } from '../router'

gsap.registerPlugin(ScrollTrigger)

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/** "text [[hidden]] text" → redaction buttons; "[[!hidden]]" needs level-2 clearance (27). */
function redact(s: string): string {
  return esc(s).replace(
    /\[\[(!?)(.+?)\]\]/g,
    (_, l2: string, inner: string) =>
      `<button type="button" class="redact${l2 ? ' is-l2' : ''}"><span class="redact-t" aria-hidden="true">${inner}</span></button>`,
  )
}

function planSvg(): string {
  return `<svg class="plan" viewBox="0 0 600 620" aria-hidden="true" focusable="false">
    <defs>
      <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#8b8780" stroke-width="1"/></pattern>
    </defs>
    <rect x="60" y="40" width="480" height="500" class="pl-wall"/>
    <rect x="60" y="40" width="480" height="500" fill="url(#hatch)" opacity="0.12"/>
    <line x1="60" y1="540" x2="250" y2="540" class="pl-wall-line"/>
    <line x1="350" y1="540" x2="540" y2="540" class="pl-wall-line"/>
    <line class="pl-door" x1="250" y1="540" x2="350" y2="540"/>
    <g class="pl-lock"><rect x="290" y="556" width="20" height="16"/><path d="M294 556 v-6 a6 6 0 0 1 12 0 v6"/></g>
    <polygon class="pl-cone pl-cone-a" points=""/>
    <polygon class="pl-cone pl-cone-b" points=""/>
    <line class="pl-sight pl-sight-a" x1="0" y1="0" x2="0" y2="0"/>
    <line class="pl-sight pl-sight-b" x1="0" y1="0" x2="0" y2="0"/>
    <g class="pl-statue" transform="translate(300 210)">
      <path d="M -58 -24 L 54 -30 L 60 22 L -56 28 Z"/>
      <path class="pl-statue-head" d="M -24 -20 L 22 -22 L 26 18 L -22 20 Z"/>
    </g>
    <text x="300" y="272" class="pl-label">SCP-173</text>
    <g class="pl-staff pl-a"><circle r="18"/><text y="44" class="pl-label pl-name pl-name-a"></text></g>
    <g class="pl-staff pl-b"><circle r="18"/><text y="44" class="pl-label pl-name pl-name-b"></text></g>
    <g class="pl-staff pl-c"><circle r="18"/><text y="44" class="pl-label pl-name pl-name-c"></text></g>
    <g class="pl-callout"><rect x="-80" y="-84" width="160" height="38"/><path d="M -8 -46 L 0 -32 L 8 -46 Z" class="pl-callout-tip"/><text y="-58" class="pl-callout-t"></text></g>
  </svg>`
}

export function scp173View(): View {
  const reduced = reducedMotion()
  const root = document.createElement('div')
  root.className = 'p173'
  const d = () => t().scp173

  const render = () => {
    const s = d()
    root.innerHTML = `
    <a class="skip" href="#main" data-i18n="common.skip"></a>
    <header class="p173-top">
      <a class="p173-back" href="${playing() ? '/scp/173' : backTo('/scp/173')?.href ?? '/'}">${icons.back}<span class="p173-bl"></span></a>${!playing() && backTo('/scp/173') ? homeLink('p173-back') : ''}${cassetteFor('173')}
      <div class="p173-ctl"><span class="fav-slot"></span>${controls()}</div>
    </header>
    <main id="main" tabindex="-1">
      <section class="cell" aria-labelledby="t173">
        <div class="cell-scene" role="img" tabindex="-1">
          <div class="cell-dark" aria-hidden="true"></div>
          <div class="cell-grain" aria-hidden="true"></div>
          <i class="cell-lid cell-lid-t" aria-hidden="true"></i><i class="cell-lid cell-lid-b" aria-hidden="true"></i>
        </div>
        <div class="cell-title">
          <h1 id="t173"><span class="ct-item">SCP-173</span><span class="ct-name" data-i18n="scp173.name"></span></h1>
          <p class="ct-class"><span data-i18n="scp173.classLabel"></span> <b data-i18n="scp173.className"></b></p>
        </div>
        <button type="button" class="clip-b">${boardSvg()}<span><b></b> <small></small></span></button>
        <div class="cell-rule" aria-hidden="true"><p class="cr-big" data-i18n="scp173.rule"></p><p class="cr-sub" data-i18n="scp173.ruleSub"></p></div>
        <p class="cell-msg" aria-hidden="true"></p>
        <p class="sr-only cell-live" aria-live="polite"></p>
        <div class="cell-hud">
          <div class="hud-dist"><span class="hud-l" data-i18n="scp173.distance"></span><span class="hud-v"><b class="dist-v">6.0</b> m</span></div>
          <div class="hud-eyes">
            <span class="hud-l">${icons.eye}<span data-i18n="scp173.eyes"></span></span>
            <span class="eye-bar"><i class="eye-fill"></i></span>
            <span class="hud-hint"><span data-i18n="scp173.blinkHint"></span></span>
          </div>
          <div class="hud-mate"><span class="hud-l">${icons.eye}<span class="mate-n"></span></span><span class="eye-bar"><i class="eye-fill mate-fill"></i></span><p class="mate-say" role="status"></p><button type="button" class="blink-b mate-b"><span data-i18n="scp173.blinkHold"></span><kbd aria-hidden="true">Enter</kbd></button></div>
          <button type="button" class="blink-b me-b" aria-describedby="blink-hint" aria-keyshortcuts="Space"><span data-i18n="scp173.blinkHold"></span><kbd aria-hidden="true" data-i18n="scp173.spaceKey"></kbd></button>
          <span id="blink-hint" class="sr-only" data-i18n="scp173.blinkHint"></span>
          ${webcamMarkup()}
        </div>
        <div class="cell-end${REPORT === 'a' ? ' is-report' : ''}" hidden>
          ${
            REPORT === 'a'
              ? `<article class="report" aria-labelledby="rep-t">
            <header class="rep-h"><span data-i18n="scp173.repOrg"></span><span class="rep-id"></span></header>
            <h2 class="rep-title" id="rep-t"></h2>
            <dl class="rep-f"></dl>
            <p class="rep-sum"></p>
            <p class="rep-stamp" aria-hidden="true" data-i18n="scp173.repStamp"></p>
          </article>`
              : `<p class="ce-title"></p>
          <p class="ce-body"></p>`
          }
          <div class="ce-a"><button type="button" class="btn-173 ce-retry"></button><button type="button" class="btn-173 ce-save"></button></div>
        </div>
        <div class="cell-out" role="group" aria-labelledby="co-h" tabindex="-1" hidden><h2 id="co-h"></h2><p class="co-p"></p><p class="co-s" role="status"></p><p class="co-c"></p><button type="button" class="btn-173 co-again"></button></div>
        <a class="cell-down" href="#what"><span data-i18n="scp173.scrollHint"></span>${icons.arrow}</a>
        ${reduced ? `<p class="cell-reduced" data-i18n="scp173.reducedNote"></p>` : ''}
      </section>

      <section class="what" id="what" aria-labelledby="what-h">
        <div class="what-in">
          <h2 id="what-h" class="h173"><span data-i18n="scp173.whatHeading"></span><svg class="spray-line" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 14 C 80 6 160 18 240 10 S 360 8 396 13"/></svg></h2>
          <div class="what-text">${s.what.map((p) => `<p>${esc(p)}</p>`).join('')}<p class="src" data-i18n="scp173.source"></p></div>
        </div>
      </section>

      <section class="rules" aria-labelledby="rules-h">
        <div class="rules-sticky">
          <div class="rules-copy">
            <h2 id="rules-h" class="h173" data-i18n="scp173.rulesHeading"></h2>
            <p class="rules-intro" data-i18n="scp173.rulesIntro"></p>
            <ol class="rules-steps">${s.rulesSteps.map((r, i) => `<li data-i="${i}"><span class="rs-n">${i + 1}</span><span>${esc(r)}</span></li>`).join('')}</ol>
          </div>
          <figure class="rules-fig">
            ${planSvg()}
            <figcaption class="sr-only" data-i18n="scp173.rulesLabel"></figcaption>
          </figure>
        </div>
      </section>

      ${drillMarkup()}

      <section class="file" aria-labelledby="file-h">
        <h2 id="file-h" class="h173 file-h" data-i18n="scp173.dossierHeading"></h2>
        <p class="file-hint file-access" role="status"></p>
        <article class="sheet sheet-173">
          ${dossierBits.top()}
          <div class="sheet-row">
            <p><span class="k" data-i18n="scp173.dossier.itemLabel"></span> <b>SCP-173</b></p>
            <p><span class="k" data-i18n="scp173.dossier.classLabel"></span> <b>Euclid</b></p>
            <span class="stamp stamp-red" aria-hidden="true" data-i18n="scp173.dossier.stamp"></span>
          </div>
          ${acsMarkup()}
          <h3 data-i18n="scp173.dossier.proceduresLabel"></h3>
          ${s.dossier.procedures.map((p) => `<p>${redact(p)}</p>`).join('')}
          <h3 data-i18n="scp173.dossier.descriptionLabel"></h3>
          ${dossierBits.photo()}
          ${s.dossier.description.map((p) => `<p>${redact(p)}</p>`).join('')}
          ${dossierBits.stamp()}
          <p class="sheet-foot" data-i18n="scp173.dossier.footer"></p>
          ${dossierBits.foot()}
        </article>
      </section>

      <section class="credit173" aria-labelledby="cr-h">
        <h2 id="cr-h" class="h173 cr-h" data-i18n="scp173.creditHeading"></h2>
        <p data-i18n="scp173.credit"></p>
        <p class="cr-links"><a class="ext" href="/tape/173"><span data-i18n="scp173.tape"></span>${icons.arrow}</a>
          <a class="ext" href="https://scp-wiki.wikidot.com/scp-173" target="_blank" rel="noopener noreferrer"><span data-i18n="scp173.creditLink"></span><span class="sr-only" data-i18n="common.newTab"></span>${icons.external}</a>
           <a class="ext" href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0<span class="sr-only" data-i18n="common.newTab"></span>${icons.external}</a>
          <a class="ext" href="/support" data-i18n="nav.support"></a></p>
        <p class="cr-ours" data-i18n="scp173.creditOurs"></p>
        <div class="cr-end">
          <a class="btn-173" href="/">${icons.back}<span data-i18n="scp173.back"></span></a>
        </div>
        <div class="next-open"></div>
        <div class="next173">
          <h3 data-i18n="scp173.next"></h3>
          <p class="nx-note" data-i18n="scp173.nextNote"></p>
          <ul class="nx-list"></ul>
        </div>
      </section>
    </main>`
    applyI18n(root)
  }

  let cell: ReturnType<typeof mountCell> | null = null
  // ?mode=two starts with both clipboards taken
  let mode: Mode = new URLSearchParams(location.search).get('mode') === 'two' ? 'two' : 'mate'
  setHere(...HERE)
  const paintMode = () => {
    const x = X[getLang()]
    const q = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!
    const two = mode === 'two'
    q('.clip-b b').textContent = two ? x.boardBack : x.board
    q('.clip-b small').textContent = two ? x.boardBackFor : x.boardFor
    q('.clip-b').classList.toggle('is-taken', two)
    q('.mate-n').textContent = two ? x.p2 : x.mate
    q('.ce-save').textContent = x.save
    q('.ce-retry').textContent = x.again
    q('.hud-eyes .hud-l span').textContent = two ? x.p1 : t().scp173.eyes
    q('.cell').dataset.mode = mode
  }
  let dossier: ReturnType<typeof mountDossier> | null = null
  let cam: ReturnType<typeof mountWebcam> | null = null
  let offAcs = () => {}
  let offVigil = () => {}
  let drill: ReturnType<typeof mountDrill> | null = null
  let lenis: Lenis | null = null
  let offStalk: () => void = () => {}
  let tickerFn: ((time: number) => void) | null = null
  let offLang = () => {}
  let offTop = () => {}
  let alive = true
  const triggers: ScrollTrigger[] = []

  const $ = <T extends Element = HTMLElement>(sel: string) => root.querySelector(sel) as T

  // Top-down plan of the procedure, driven by scroll progress 0..1.
  const plan = () => {
    const q = (sel: string) => root.querySelector(sel) as SVGElement
    const A = { x: 180, y: 400 }
    const B = { x: 420, y: 400 }
    const C = { x: 300, y: 450 }
    const DOOR = { x: 300, y: 590 }
    const ST = { x: 300, y: 210 }
    const lerp = (a: number, b: number, k: number) => a + (b - a) * k
    const clamp = (v: number) => Math.max(0, Math.min(1, v))
    const ease = (k: number) => 1 - Math.pow(1 - k, 3)
    const cone = (el: SVGElement, from: { x: number; y: number }, k: number) => {
      const tx = lerp(from.x, ST.x, k)
      const ty = lerp(from.y, ST.y, k)
      const w = 46 * k
      el.setAttribute('points', `${from.x},${from.y} ${tx - w},${ty} ${tx + w},${ty}`)
    }
    const sight = (el: SVGElement, from: { x: number; y: number }, k: number) => {
      el.setAttribute('x1', String(from.x))
      el.setAttribute('y1', String(from.y))
      el.setAttribute('x2', String(lerp(from.x, ST.x, k)))
      el.setAttribute('y2', String(lerp(from.y, ST.y + 24, k)))
    }
    const steps = root.querySelectorAll<HTMLElement>('.rules-steps li')
    return (p: number) => {
      const enter = clamp(p / 0.2)
      const exit = clamp((p - 0.8) / 0.17)
      const look = ease(clamp((p - 0.22) / 0.18))
      const blinkA = p > 0.5 && p < 0.72
      const pos = (pt: { x: number; y: number }, delay: number) => {
        const k = ease(clamp(enter * 1.3 - delay))
        const kOut = ease(clamp(exit * 1.3 - (0.3 - delay)))
        const ix = lerp(DOOR.x, pt.x, k)
        const iy = lerp(DOOR.y, pt.y, k)
        return { x: lerp(ix, DOOR.x, kOut), y: lerp(iy, DOOR.y + 30, kOut) }
      }
      const a = pos(A, 0)
      const b = pos(B, 0.15)
      const c = pos(C, 0.3)
      q('.pl-a').setAttribute('transform', `translate(${a.x} ${a.y})`)
      q('.pl-b').setAttribute('transform', `translate(${b.x} ${b.y})`)
      q('.pl-c').setAttribute('transform', `translate(${c.x} ${c.y})`)
      // at the door the three stand on one another: one name is enough there
      const apart = Math.min(enter, 1 - exit) > 0.62
      q('.pl-name-a').style.opacity = q('.pl-name-b').style.opacity = q('.pl-name-c').style.opacity = apart ? '1' : '0'
      const watching = look * (1 - clamp((p - 0.93) / 0.05))
      cone(q('.pl-cone-a'), a, blinkA ? 0 : watching)
      cone(q('.pl-cone-b'), b, watching)
      sight(q('.pl-sight-a'), a, blinkA ? 0 : watching)
      sight(q('.pl-sight-b'), b, watching)
      q('.pl-a').classList.toggle('is-blink', blinkA)
      q('.pl-b').classList.toggle('is-hold', blinkA)
      const call = q('.pl-callout')
      call.setAttribute('transform', `translate(${a.x} ${a.y})`)
      call.style.opacity = blinkA ? '1' : '0'
      const doorOpen = (p > 0.01 && p < 0.22) || (p > 0.8 && p < 0.97)
      q('.pl-door').classList.toggle('is-open', doorOpen)
      q('.pl-lock').style.opacity = p > 0.97 || p < 0.01 ? '1' : '0'
      const active = p < 0.22 ? 0 : p < 0.5 ? 1 : p < 0.78 ? 2 : 3
      steps.forEach((li, i) => li.classList.toggle('is-on', i === active))
    }
  }

  // S7: the files still to come, each with its one-line hook.
  let offType = () => {}
  const renderNext = () => {
    const L = getLang()
    $('.fav-slot').innerHTML = favButton('173')
    offType()
    $('.next-open').innerHTML = nextMarkup('173')
    offType = typeNext($('.next-open'), reduced)
    $('.next173').hidden = upcoming.length === 0
    $('.nx-list').innerHTML = upcoming
      .map(
        (u) => `<li><a href="/file/${u.id}"><span class="nx-h">${u.hook[L]}</span><b>SCP-${u.id}</b><span class="nx-c">${className(u)}</span><small>${fill(d().nextBy, { author: esc(authorIn(u.author, L)) })}</small></a></li>`,
      )
      .join('')
  }

  const textRefresh = () => {
    // Text only: keep the game state, swap strings.
    const s = d()
    applyI18n(root)
    $('.p173-top .tpc').outerHTML = cassetteFor('173')
    $('.p173-bl').textContent = playing() ? 'SCP-173' : backTo('/scp/173')?.label ?? s.back
    root.querySelectorAll('.what-text > p:not(.src)').forEach((p, i) => (p.textContent = s.what[i]))
    root.querySelectorAll('.rules-steps li > span:last-child').forEach((p, i) => (p.textContent = s.rulesSteps[i]))
    const sheet = $('.sheet-173')
    const all = [...s.dossier.procedures, ...s.dossier.description]
    sheet.querySelectorAll(':scope > p:not(.sheet-foot)').forEach((p, i) => (p.innerHTML = redact(all[i])))
    applyI18n(sheet)
    dossier?.refresh()
    root.querySelector('.pl-name-a')!.textContent = s.staffA
    root.querySelector('.pl-name-b')!.textContent = s.staffB
    root.querySelector('.pl-name-c')!.textContent = s.staffC
    root.querySelector('.pl-callout-t')!.textContent = s.callout
    paintMode()
    cell?.refreshText()
    cam?.refresh()
    drill?.refresh()
    renderNext()
  }

  return {
    el: root,
    title: () => t().meta.title173,
    mount() {
      render()
      dossier = mountDossier(root, reduced)
      textRefresh()
      offLang = onLang(textRefresh)
      offTop = bindTopbar(root)
      markSeen('173')
      root.addEventListener('click', (e) => {
        if (!(e.target as HTMLElement).closest('[data-fav]')) return
        toggleFav('173')
        $('.fav-slot').innerHTML = favButton('173')
        $('.fav-slot').querySelector('button')!.focus()
      })
      document.documentElement.classList.add('in-173')

      root.querySelector('.cell-down')!.addEventListener('click', (e) => {
        e.preventDefault()
        const target = $('#what')
        if (lenis) lenis.scrollTo(target, { duration: 1.4 })
        else target.scrollIntoView()
      })
      root.querySelector('.skip')!.addEventListener('click', (e) => {
        e.preventDefault()
        $('#main').focus()
      })

      cell = mountCell(
        {
          scene: $('.cell-scene'),
          meter: $('.hud-eyes .eye-fill'),
          distance: $('.dist-v'),
          message: $('.cell-msg'),
          live: $('.cell-live'),
          blinkButton: $<HTMLButtonElement>('.me-b'),
          mate: $('.hud-mate'),
          mateBar: $('.mate-fill'),
          mateSay: $('.mate-say'),
          mateButton: $<HTMLButtonElement>('.mate-b'),
          save: $<HTMLButtonElement>('.ce-save'),
          endCard: $('.cell-end'),
          retry: $<HTMLButtonElement>('.ce-retry'),
          rule: $('.cell-rule'),
          out: $('.cell-out'),
          outAgain: $<HTMLButtonElement>('.co-again'),
          report: root.querySelector('.rep-f'),
          reportId: root.querySelector('.rep-id'),
        },
        reduced,
        mode,
      )
      $('.clip-b').addEventListener('click', () => {
        mode = mode === 'two' ? 'mate' : 'two'
        paintMode()
        cell?.mode(mode)
        // the clipboard is in somebody's hands now: Space has to blink again
        $('.me-b').focus({ preventScroll: true })
      })

      offStalk = mountStalker(root)
      if (cell) cam = mountWebcam(root, cell)
      offAcs = mountAcs(root)
      offVigil = mountVigil(root)
      drill = mountDrill(root)

      // Smooth scroll for this page only.
      if (!reduced) {
        lenis = new Lenis({ autoRaf: false, lerp: 0.11 })
        lenis.on('scroll', ScrollTrigger.update)
        tickerFn = (time: number) => lenis?.raf(time * 1000)
        gsap.ticker.add(tickerFn)
      }

      const draw = plan()
      draw(0)
      triggers.push(
        ScrollTrigger.create({
          trigger: $('.rules'),
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => draw(self.progress),
        }),
      )
      if (!reduced) {
        root.querySelectorAll<HTMLElement>('.what-text p, .what .h173, .file-h, .sheet-173').forEach((el) => {
          triggers.push(
            ScrollTrigger.create({
              trigger: el,
              start: 'top 88%',
              once: true,
              onEnter: () => gsap.fromTo(el, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out' }),
            }),
          )
        })
        triggers.push(
          ScrollTrigger.create({
            trigger: $('.what .h173'),
            start: 'top 80%',
            once: true,
            onEnter: () => gsap.fromTo(root.querySelector('.spray-line path'), { strokeDashoffset: 420 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out' }),
          }),
        )
      }

      // Entrance: the tube strikes up, then the watch begins.
      const dark = $('.cell-dark')
      setScene('173')
      const strike = () => {
        if (!alive) return
        if (reduced) {
          dark.style.opacity = '0'
          cell?.start()
          return
        }
        dark.style.opacity = '0.96'
        setLight(false)
        const seq: [number, () => void][] = [
          [500, () => { dark.style.opacity = '0.25'; setLight(true) }],
          [590, () => { dark.style.opacity = '0.96'; setLight(false) }],
          [980, () => { dark.style.opacity = '0'; setLight(true) }],
          [1100, () => cell?.start()],
        ]
        seq.forEach(([ms, fn]) => window.setTimeout(() => alive && fn(), ms))
        gsap.fromTo(root.querySelectorAll('.cell-title, .clip-b, .cell-hud, .p173-top, .cell-down'), { opacity: 0 }, { opacity: 1, duration: 1, delay: 1.2, stagger: 0.08, ease: 'power2.out' })
        gsap.fromTo(root.querySelector('.cell-rule'), { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 1.2, delay: 1, ease: 'expo.out' })
      }
      if (!reduced) dark.style.opacity = '0.96'
      void whenEntered().then(strike)
    },
    unmount() {
      alive = false
      offLang()
      offTop()
      offType()
      cell?.destroy()
      dossier?.destroy()
      cam?.destroy()
      offAcs()
      offVigil()
      drill?.destroy()
      offStalk()
      triggers.forEach((tr) => tr.kill())
      if (tickerFn) gsap.ticker.remove(tickerFn)
      lenis?.destroy()
      lenis = null
      document.documentElement.classList.remove('in-173')
      setLight(true)
    },
  }
}
