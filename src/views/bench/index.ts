// S3: turn the object, bring the loupe closer, lay the ruler. Labels appear only where you look,
// and the sheet writes itself with what you found. Six lines filled: it is signed, filed, and the next object comes.
import './bench.css'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { applyI18n, getLang, onLang, t, type Lang } from '../../i18n'
import type { View } from '../../router'
import { bindTopbar, topbar } from '../../ui/topbar'
import { esc, newTab } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { getNote, setNote } from '../../store'
import { hush, note, setPageScene, stampSound, telexTick } from '../../audio/sound'
import { whenEntered } from '../../ui/gate'
import { className, scpById } from '../../data/scps'
import { OBJECTS } from './objects'
import { focusEnd, setHere, stuck, type Stuck } from '../../ui/here'

const HERE: Record<Lang, string>[] = [
  { en: 'Turn the object and hold the loupe over its parts. What matters is written on the sheet by itself.', 'pt-BR': 'Gire o objeto e segure a lupa sobre as partes dele. O que importa vai sozinho para a folha.' },
  { en: 'With a mouse, move the loupe and drag to turn. With a finger, choose Loupe or Turn and drag.', 'pt-BR': 'Com o mouse, mova a lupa e arraste para girar. Com o dedo, escolha Lupa ou Girar e arraste.' },
  { en: 'The size only goes on the sheet when you lay the ruler.', 'pt-BR': 'O tamanho só entra na folha quando você usa a régua.' },
  { en: 'With the keyboard, the arrows turn the object and Enter examines the part facing you.', 'pt-BR': 'No teclado, as setas giram o objeto e Enter examina a parte virada para você.' },
  { en: 'What you find stays on the sheet for next time. There is no hurry.', 'pt-BR': 'O que você acha continua na folha para a próxima vez. Não há pressa.' },
]
const SIGN = '<svg class="r-sig" viewBox="0 0 190 54" aria-hidden="true"><path pathLength="1" d="M8 38C22 6 34 2 32 20 30 40 14 48 20 34 30 14 48 24 46 36 58 18 62 24 62 36 72 20 80 22 78 34 92 14 98 26 96 36 112 10 122 6 118 24 116 40 128 34 136 26 150 14 160 30 182 22M30 46C70 42 120 44 168 38"/></svg>'

const T: Record<Lang, Record<string, string>> = {
  en: { h: 'Examination bench', lead: 'Turn the object and hold the loupe over a part to find out what it is.', turn: 'Turn', loupe: 'Loupe', rule: 'Ruler', objs: 'Object', tools: 'Tool', who: 'Examined by', filed: 'Filed', next: 'Put this on the table: {n}', blank: 'Take a clean sheet and look again', wrote: 'Written on the sheet: {n}.', look: 'There is something else here: {n}. Turn it if you need to.', meas: 'Nobody has measured it yet. The ruler is beside the loupe.', signed: 'signed', allT: 'Six sheets in the drawer, all signed', allL: 'There is nothing else on the table. The bench asks for a cloth and a coffee.', all: 'Clear the table and start over', open: 'Open the file', orig: 'Read the original', by: 'Facts from “SCP-{id}” by {a}, CC BY-SA 3.0. The drawing, the measures and the report are SCPVerse creations.', cv: 'Object on the bench. Arrow keys turn it, Enter examines the part facing you.', size: 'Size', sheet: 'See the sheet', nothing: 'Nothing new on this side.' },
  'pt-BR': { h: 'Bancada de exame', lead: 'Gire o objeto e segure a lupa sobre uma parte para descobrir o que ela é.', turn: 'Girar', loupe: 'Lupa', rule: 'Régua', objs: 'Objeto', tools: 'Ferramenta', who: 'Examinado por', filed: 'Arquivado', next: 'Pôr na mesa: {n}', blank: 'Pegar uma folha limpa e olhar de novo', wrote: 'Entrou na folha: {n}.', look: 'Tem mais uma coisa aí: {n}. Gire se precisar.', meas: 'Ninguém mediu ainda. A régua fica do lado da lupa.', signed: 'assinado', allT: 'Seis folhas na gaveta, todas assinadas', allL: 'Não sobrou nada na mesa. A bancada pede um pano e um café.', all: 'Limpar a mesa e começar de novo', open: 'Abrir a ficha', orig: 'Ler o original', by: 'Fatos de “SCP-{id}”, de {a}, CC BY-SA 3.0. O desenho, as medidas e o relatório são criação do SCPVerse.', cv: 'Objeto na bancada. As setas giram, Enter examina a parte virada para você.', size: 'Tamanho', sheet: 'Ver a folha', nothing: 'Nada de novo deste lado.' },
}
/** How much a part has to be turned to you to count as in sight: the same for the label and for the loupe. */
const SEEN = 0.18
type Tool = 'turn' | 'loupe' | 'rule'

export function benchView(): View {
  setHere(...HERE)
  const root = document.createElement('div')
  root.className = 'bn'
  const reduced = reducedMotion()
  let cur = Math.max(0, OBJECTS.findIndex((o) => o.id === new URLSearchParams(location.search).get('obj')))
  let tool: Tool = 'loupe'
  let alive = true
  let end = () => {}
  let offLang = () => {}
  const found = (id: string) => getNote<number[]>(`bench.${id}`, [])

  const build = () => {
    const L = getLang()
    const s = T[L]
    root.innerHTML = `${topbar('none')}
      <main id="main" class="bn-main" tabindex="-1">
        <section class="bn-stage" aria-label="${s.h}">
          <svg class="bn-lines" aria-hidden="true"></svg>
          <div class="bn-tags" aria-hidden="true"></div>
          <div class="bn-h"><h1>${s.h}</h1><p>${s.lead}</p><p class="bn-ask" hidden></p><p class="bn-now" hidden></p></div>
          <button type="button" class="bn-sh">${s.sheet}</button>
          <div class="bn-obj">
            <div class="bn-seg" role="group" aria-label="${s.objs}">${OBJECTS.map((o, i) => `<button type="button" data-obj="${i}">${o.name[L]} <i></i></button>`).join('')}</div>
            <div class="bn-seg" role="group" aria-label="${s.tools}">${(['loupe', 'turn', 'rule'] as const).map((k) => `<button type="button" data-tool="${k}">${s[k]}</button>`).join('')}</div>
          </div>
        </section>
        <aside class="bn-rep"></aside><p class="sr-only" role="status"></p>
      </main>`
    applyI18n(root)
    const offTop = bindTopbar(root)
    const $ = <E extends Element>(q: string) => root.querySelector(q) as E
    const stage = $<HTMLElement>('.bn-stage')
    const live = (x: string) => ($<HTMLElement>('[role=status]').textContent = x)

    // ---- scene
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#17191b')
    const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 60)
    const mk = (cv?: HTMLCanvasElement) => {
      const r = new THREE.WebGLRenderer({ antialias: true, canvas: cv })
      r.toneMapping = THREE.ACESFilmicToneMapping
      r.shadowMap.enabled = true
      r.shadowMap.type = THREE.PCFShadowMap
      return r
    }
    const main = mk()
    const lens = mk()
    main.setPixelRatio(Math.min(2, devicePixelRatio || 1))
    main.domElement.tabIndex = 0
    main.domElement.setAttribute('role', 'img')
    main.domElement.setAttribute('aria-label', s.cv)
    stage.prepend(main.domElement)
    const loupe = document.createElement('div')
    loupe.className = 'bn-loupe'
    loupe.hidden = true
    loupe.append(lens.domElement)
    stage.append(loupe)
    lens.setPixelRatio(1)
    lens.setSize(384, 384, false)
    const envOf = (r: THREE.WebGLRenderer) => new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture
    // each renderer needs its own copy of the room's reflections
    const envMain = envOf(main)
    const envLens = envOf(lens)
    scene.environmentIntensity = 0.5
    const key = new THREE.SpotLight('#ffe9cc', 90, 30, 0.6, 0.6)
    key.position.set(2.6, 7, 3.6)
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    key.shadow.bias = -0.0006
    scene.add(key)
    const table = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshStandardMaterial({ color: '#2b2f32', roughness: 0.75 }))
    table.rotation.x = -Math.PI / 2
    table.position.y = -1.9
    table.receiveShadow = true
    scene.add(table)
    const holder = new THREE.Group()
    scene.add(holder)
    let obj = OBJECTS[cur]
    const ruler = new THREE.Group()
    const rot = { x: 0.32, y: -0.5, tx: 0.32, ty: -0.5 }

    const makeRuler = () => {
      ruler.clear()
      const a = new THREE.Vector3(...obj.rule[0])
      const b = new THREE.Vector3(...obj.rule[1])
      const len = a.distanceTo(b)
      const cv = document.createElement('canvas')
      cv.width = 1024
      cv.height = 128
      const g = cv.getContext('2d')!
      g.fillStyle = '#e8c65a'
      g.fillRect(0, 0, 1024, 128)
      g.fillStyle = '#1d1b18'
      g.font = '700 34px "Martian Mono", monospace'
      const cm = parseFloat(obj.size.en)  || parseFloat(obj.size.en.replace(/\D+/, ''))
      const n = Math.ceil(cm)
      for (let i = 0; i <= n * 2; i++) {
        const x = (i / (cm * 2)) * 1024
        g.fillRect(x, 0, 3, i % 2 ? 24 : 46)
        if (i % 2 === 0 && (n < 12 || (i / 2) % 5 === 0)) g.fillText(String(i / 2), x + 8, 88)
      }
      const tex = new THREE.CanvasTexture(cv)
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = 8
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.34, 0.03), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }))
      m.position.copy(a).lerp(b, 0.5)
      m.rotation.z = Math.atan2(b.y - a.y, b.x - a.x)
      ruler.add(m)
    }
    const show = () => {
      holder.clear()
      obj = OBJECTS[cur]
      holder.add(obj.build(), ruler)
      makeRuler()
      ruler.visible = tool === 'rule'
    }

    // ---- report
    const rep = $<HTMLElement>('.bn-rep')
    let typing: number[] = []
    const report = (fresh?: number) => {
      typing.forEach(clearTimeout)
      typing = []
      const have = found(obj.id)
      const own = scpById(obj.id)
      const scp = own ?? obj.src!
      const line = (i: number) => (i < 5 ? [obj.spots[i].label[L], obj.spots[i].fact[L]] : [s.size, obj.size[L]])
      const full = have.length >= 6
      rep.classList.toggle('is-full', full)
      rep.innerHTML = `<h2>${obj.title[L]}</h2><p class="r-sub">${className(scp)}</p>
        <ol>${have.map((i) => `<li data-i="${i}"><b>${esc(line(i)[0])}</b><span>${esc(line(i)[1])}</span></li>`).join('')}${Array.from({ length: 6 - have.length }, () => '<li class="is-blank" aria-hidden="true"></li>').join('')}</ol>
        <p class="r-ask" hidden></p>
        <div class="r-end">${full ? `<p><b class="r-st">${s.filed}</b>${esc(obj.end[L])}</p>` : ''}<p class="r-who"><span>${s.who}</span>${full ? `${SIGN}<span class="sr-only">${s.signed}</span>` : ''}</p><div class="r-go"></div>
        ${own?.route || !own ? `<p><a href="${own?.route ?? `#/file/${obj.id}`}">${s.open}</a></p>` : ''}${own?.route ? '' : `<p><a href="https://scp-wiki.wikidot.com/scp-${obj.id}" target="_blank" rel="noopener noreferrer">${s.orig}${newTab()}</a></p>`}
        <p><small>${s.by.replace('{id}', obj.id).replace('{a}', esc(scp.author === 'Unknown Author' && L === 'pt-BR' ? 'autoria desconhecida' : scp.author))}</small></p></div>`
      if (full) {
        // signed: the next thing goes on the table. After the last one, the table is empty
        const go = OBJECTS.map((_, k) => (cur + 1 + k) % OBJECTS.length).find((k) => found(OBJECTS[k].id).length < 6)
        const box = rep.querySelector<HTMLElement>('.r-go')!
        box.innerHTML = go === undefined
          ? `<div class="r-all"><h3>${s.allT}</h3><p>${s.allL}</p><button type="button" data-all>${s.all}</button></div>`
          : `<button type="button" data-obj="${go}">${s.next.replace('{n}', OBJECTS[go].name[L])}</button><button type="button" class="is-q" data-blank>${s.blank}</button>`
        if (fresh !== undefined) {
          rep.classList.add('is-new')
          stampSound()
          window.setTimeout(() => {
            if (!box.isConnected) return
            rep.querySelector('.r-end')!.scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' })
            focusEnd(rep.querySelector<HTMLElement>('.r-all') ?? rep.querySelector<HTMLElement>('.r-end')!)
          }, reduced ? 100 : 1500)
        } else rep.classList.remove('is-new')
      }
      if (fresh === undefined || reduced) return
      const sp = rep.querySelector<HTMLElement>(`li[data-i="${fresh}"] span`)!
      const text = sp.textContent!
      sp.innerHTML = `<span class="sr-only">${esc(text)}</span><span aria-hidden="true"></span>`
      const out = sp.lastElementChild!
      for (let c = 1; c <= text.length; c++)
        typing.push(
          window.setTimeout(() => {
            out.textContent = text.slice(0, c)
            if (c % 2) telexTick()
          }, c * 18),
        )
    }
    const discover = (i: number) => {
      const have = found(obj.id)
      if (have.includes(i)) return false
      setNote(`bench.${obj.id}`, [...have, i])
      note({ f: 880, dur: 0.12, vol: 0.05 })
      note({ f: 1318, dur: 0.3, vol: 0.04, at: 0.09 })
      report(i)
      live(s.wrote.replace('{n}', i < 5 ? obj.spots[i].label[L] : s.size))
      help.ok()
      paint()
      // on a phone the sheet is below the table: what was found is also said here
      const now = $<HTMLElement>('.bn-now')
      now.hidden = false
      now.innerHTML = i < 5 ? `<b>${esc(obj.spots[i].label[L])}</b>${esc(obj.spots[i].fact[L])}` : `<b>${esc(s.size)}</b>${esc(obj.size[L])}`
      return true
    }

    /** Pencil on the sheet, from whoever examined it last week. */
    const ask = (x: string) => {
      const el = rep.querySelector<HTMLElement>('.r-ask')
      if (!el) return
      for (const n of [el, $<HTMLElement>('.bn-ask')]) {
        n.hidden = false
        n.textContent = x
      }
      live(x)
    }
    const help: Stuck = stuck(() => {
      const i = [0, 1, 2, 3, 4].find((k) => !found(obj.id).includes(k))
      ask(i === undefined ? s.meas : s.look.replace('{n}', obj.spots[i].label[L]))
      note({ f: 520, dur: 0.1, vol: 0.04, type: 'triangle' })
    }, { after: 25, times: 6, when: () => found(obj.id).length < 6 })

    // ---- tools
    const paint = () => {
      root.querySelectorAll<HTMLElement>('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === tool)))
      stage.querySelectorAll<HTMLElement>('[data-obj]').forEach((b, i) => {
        b.setAttribute('aria-pressed', String(i === cur))
        b.querySelector('i')!.innerHTML = found(OBJECTS[i].id).length > 5 ? `${SIGN}<span class="sr-only">, ${s.signed}</span>` : ''
      })
      $<HTMLElement>('.bn-ask').hidden = true
      stage.classList.toggle('is-loupe', tool === 'loupe')
      ruler.visible = tool === 'rule'
      if (tool !== 'loupe') loupe.hidden = true
      draw()
    }
    const p = { x: 0, y: 0, on: false }
    let hold = { i: -1, at: 0 }
    const v = new THREE.Vector3()
    const nrm = new THREE.Vector3()
    let W = 1
    let H = 1
    const onScreen = (sp: { at: [number, number, number]; n: [number, number, number] }) => {
      holder.updateMatrixWorld()
      v.set(...sp.at).applyMatrix4(holder.matrixWorld)
      nrm.set(...sp.n).transformDirection(holder.matrixWorld)
      const facing = nrm.dot(cam.position.clone().sub(v).normalize())
      v.project(cam)
      return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, facing }
    }
    const tagEls = new Map<number, [HTMLElement, SVGLineElement]>()
    const tags = () => {
      const have = found(obj.id)
      const host = $<HTMLElement>('.bn-tags')
      const lines = $<SVGElement>('.bn-lines')
      if (tagEls.size !== have.filter((i) => i < 5).length || host.dataset.o !== obj.id) {
        host.innerHTML = ''
        lines.innerHTML = ''
        tagEls.clear()
        host.dataset.o = obj.id
        for (const i of have) {
          if (i > 4) continue
          const el = document.createElement('span')
          el.className = 'bn-tag'
          el.textContent = obj.spots[i].label[L]
          const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line')
          host.append(el)
          lines.append(ln)
          tagEls.set(i, [el, ln])
        }
      }
      tagEls.forEach(([el, ln], i) => {
        const q = onScreen(obj.spots[i])
        const vis = q.facing > SEEN
        const side = q.x > W / 2 ? 1 : -1
        const w = el.offsetWidth
        const tx = Math.max(8, Math.min(W - w - 8, q.x + side * 90 + (side < 0 ? -w : 0)))
        const ty = Math.max(130, Math.min(H - (W < 600 ? 230 : 150), q.y - 60))
        el.style.transform = `translate(${tx}px, ${ty}px)`
        el.style.opacity = vis ? '1' : '0'
        ln.style.opacity = vis ? '1' : '0'
        ln.setAttribute('x1', String(q.x))
        ln.setAttribute('y1', String(q.y))
        ln.setAttribute('x2', String(side > 0 ? tx : tx + w))
        ln.setAttribute('y2', String(ty + 14))
      })
    }
    const draw = () => {
      holder.rotation.set(rot.x, rot.y, 0)
      scene.environment = envMain
      cam.clearViewOffset()
      main.render(scene, cam)
      tags()
      if (tool === 'loupe' && p.on) {
        const D = loupe.offsetWidth || 210
        loupe.hidden = false
        loupe.style.transform = `translate(${p.x - D / 2}px, ${p.y - D / 2}px)`
        const z = 2.6
        scene.environment = envLens
        cam.setViewOffset(W, H, p.x - D / 2 / z, p.y - D / 2 / z, D / z, D / z)
        lens.render(scene, cam)
        cam.clearViewOffset()
      } else loupe.hidden = true
    }
    const fit = () => {
      W = stage.clientWidth
      H = stage.clientHeight
      main.setSize(W, H, false)
      cam.aspect = W / H
      cam.position.set(0, 1.5, W < 600 ? 13.6 : 9.2)
      cam.lookAt(0, W < 600 ? -0.5 : -0.05, 0)
      cam.updateProjectionMatrix()
      draw()
    }
    const near = (x: number, y: number, reach: number) => {
      let best = -1
      let bd = reach
      obj.spots.forEach((sp, i) => {
        const q = onScreen(sp)
        const d = Math.hypot(q.x - x, q.y - y)
        if (q.facing > SEEN && d < bd && !found(obj.id).includes(i)) {
          bd = d
          best = i
        }
      })
      return best
    }

    let raf = 0
    let dirty = true
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dx = rot.tx - rot.x
      const dy = rot.ty - rot.y
      if (Math.abs(dx) + Math.abs(dy) > 0.0006) {
        rot.x += dx * (reduced ? 1 : 0.14)
        rot.y += dy * (reduced ? 1 : 0.14)
        dirty = true
      }
      if (tool === 'loupe' && p.on) {
        const i = near(p.x, p.y, 58)
        if (i !== hold.i) hold = { i, at: now }
        else if (i >= 0 && now - hold.at > 450) {
          discover(i)
          hold = { i: -1, at: now }
          dirty = true
        }
      }
      if (dirty) {
        dirty = false
        draw()
      }
    }

    // ---- input
    let drag: { x: number; y: number } | null = null
    const at = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const cvs = main.domElement
    cvs.addEventListener('pointerdown', (e) => {
      const q = at(e)
      // with a finger the loupe is what you drag; the object turns with the Turn tool
      if (e.pointerType === 'mouse' || tool !== 'loupe') drag = q
      if (tool === 'loupe') Object.assign(p, q, { on: true })
      cvs.setPointerCapture(e.pointerId)
      dirty = true
    })
    cvs.addEventListener('pointermove', (e) => {
      const q = at(e)
      if (drag) {
        rot.ty += (q.x - drag.x) * 0.009
        rot.tx = Math.max(-1.35, Math.min(1.35, rot.tx + (q.y - drag.y) * 0.009))
        drag = q
      }
      if (e.pointerType === 'mouse' || p.on) Object.assign(p, q, { on: tool === 'loupe' })
      dirty = true
    })
    const up = () => (drag = null)
    cvs.addEventListener('pointerup', up)
    cvs.addEventListener('pointercancel', up)
    cvs.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse' && !drag) {
        p.on = false
        dirty = true
      }
    })
    cvs.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [0, -0.26], ArrowRight: [0, 0.26], ArrowUp: [-0.26, 0], ArrowDown: [0.26, 0] }[e.key]
      if (d) {
        e.preventDefault()
        rot.tx = Math.max(-1.35, Math.min(1.35, rot.tx + d[0]))
        rot.ty += d[1]
      } else if (e.key === 'Enter') {
        const i = near(W / 2, H / 2, Math.min(W, H) * 0.42)
        if (i >= 0) discover(i)
        else {
          if (found(obj.id).length < 6) ask(s.nothing)
          help.miss()
        }
        dirty = true
      }
    })
    const click = (e: Event) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('button')
      if (!b) return
      if (b.classList.contains('bn-sh')) return void rep.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' })
      if (b.dataset.obj) {
        const sheet = !!b.closest('.bn-rep')
        cur = Number(b.dataset.obj)
        if (tool === 'rule') tool = 'loupe' // nobody has measured this one
        p.on = false
        rot.x = rot.tx = 0.32
        rot.y = rot.ty = -0.5
        hush({ f: 240, type: 'lowpass', dur: 0.2, vol: 0.2 })
        $<HTMLElement>('.bn-now').hidden = true
        show()
        report()
        paint()
        if (sheet) {
          stage.scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' })
          cvs.focus({ preventScroll: true })
        }
      } else if (b.dataset.all !== undefined || b.dataset.blank !== undefined) {
        ;(b.dataset.all !== undefined ? OBJECTS : [obj]).forEach((o) => setNote(`bench.${o.id}`, []))
        hush({ f: 1500, to: 700, dur: 0.35, vol: 0.14 })
        report()
        paint()
        stage.scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' })
        cvs.focus({ preventScroll: true })
      } else if (b.dataset.tool) {
        tool = b.dataset.tool as Tool
        hush({ f: 2200, q: 3, dur: 0.06, vol: 0.08 })
        if (tool === 'rule') discover(5)
        paint()
      }
    }
    const mainEl = $<HTMLElement>('main')
    mainEl.addEventListener('click', click)
    const ro = new ResizeObserver(fit)
    show()
    report()
    fit()
    paint()
    ro.observe(stage)
    raf = requestAnimationFrame(loop)
    end = () => {
      offTop()
      help.stop()
      cancelAnimationFrame(raf)
      ro.disconnect()
      typing.forEach(clearTimeout)
      scene.traverse((o) => (o as THREE.Mesh).geometry?.dispose())
      main.dispose()
      lens.dispose()
      main.forceContextLoss()
      lens.forceContextLoss()
    }
  }

  return {
    el: root,
    title: () => `${T[getLang()].h} · ${t().common.brand}`,
    mount() {
      build()
      offLang = onLang(() => {
        end()
        build()
        root.querySelector<HTMLElement>(`.lang-b[data-lang="${getLang()}"]`)?.focus()
      })
      void whenEntered().then(() => {
        if (!alive) return
        setPageScene('bench', (c, out) => {
          const nodes = [100, 200.6].map((f, i) => {
            const o = c.createOscillator()
            const g = c.createGain()
            o.frequency.value = f
            g.gain.value = i ? 0.004 : 0.012
            o.connect(g).connect(out)
            o.start()
            return o
          })
          return { nodes }
        })
      })
    },
    unmount() {
      alive = false
      offLang()
      end()
    },
  }
}
