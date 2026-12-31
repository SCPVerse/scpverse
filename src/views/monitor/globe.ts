// The Earth monitor globe: cobe (MIT) driven by our own loop, drag and tweens.
import createGlobe, { type Arc, type Globe, type Marker } from 'cobe'
import { gsap } from 'gsap'
import { relays, sites, type Site } from '../../data/sites'
import type { World } from '../../data/realities'
import { variant } from '../../variants'
import type { Light } from '../../ui/light'

// Round 3 taste variations.
const ARCS = variant('arcs', ['a', 'b', 'c'] as const, 'a') // 10: a packets travel · b standing links + packets · c none
const SPIN = variant('spin', ['a', 'b'] as const, 'a') // 4: a heavy glide · b the old short stop

export interface Anchor {
  x: number // 0..1 of the stage
  y: number
  visible: boolean
}

export interface GlobeCtl {
  setFlat(flat: boolean): void
  setAuto(on: boolean): void
  isAuto(): boolean
  focus(lat: number, lon: number, duration?: number): Promise<void>
  /** N1: centre the point exactly, then fall into it. Resolves when the fall ends. */
  dive(lat: number, lon: number, duration?: number): Promise<void>
  /** `at` places a signal that is not at a Site (its id is then SIGNAL). */
  setAlert(siteId: string | null, color?: [number, number, number], at?: [number, number]): void
  /** 3: grow one Site's marker while the pointer or the list points at it. */
  setHover(siteId: string | null): void
  /** S23: how the Lusophone facilities are drawn. on = their own colour. */
  setLus(on: boolean): void
  /** S28: the colours, markers and traffic of another canon. */
  setWorld(w: World): void
  /** H1: the light of the site. The globe is flat colour, as everything else on the roof. */
  setLight(l: Light): void
  /** Where a Site's marker is right now (Site-PT1 has two places). */
  where(siteId: string): [number, number]
  /** Where the camera is, for overlays drawn outside cobe. */
  view(): { phi: number; theta: number; scale: number; flatten: number }
  /** True right after a drag that moved: the release is not a click. */
  wasDrag(): boolean
  anchor(id: string): Anchor | null
  /** P15: any point of the Earth on the stage, `lift` above the ground (1 = one radius). Same numbers as cobe's own markers. */
  project(lat: number, lon: number, lift?: number): Anchor
  /** P13: one Site's light goes out (null: they are all lit again). */
  setDark(siteId: string | null): void
  center(): { lat: number; lon: number }
  /** The stage in pixels, without asking the page again. */
  size(): { width: number; height: number }
  onFrame(fn: () => void): void
  destroy(): void
}

export const SIGNAL = 'signal'
const RED: [number, number, number] = [0.86, 0.2, 0.12]
const TAU = Math.PI * 2

/** cobe's frame: phi turns longitude to the viewer, theta tilts latitude. */
function anglesFor(lat: number, lon: number): [number, number] {
  return [Math.PI - ((lon * Math.PI) / 180 - Math.PI / 2), (lat * Math.PI) / 180]
}

type RGB = [number, number, number]
const rgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB
/** Sea, land, the lights of the Sites, the Lusophone ones, the ground of the flat map. */
const LOOK: Record<Light, { sea: RGB; land: RGB; site: RGB; lus: RGB; wall: RGB }> = {
  light: { sea: rgb('#ffe6c4'), land: rgb('#7d2f22'), site: rgb('#c93a22'), lus: rgb('#12665a'), wall: rgb('#ffe6c4') },
  dark: { sea: rgb('#0e1430'), land: rgb('#ffd68a'), site: rgb('#e8492f'), lus: rgb('#58c7a6'), wall: rgb('#0e1430') },
}

export function mountGlobe(stage: HTMLElement, reducedMotion: boolean): GlobeCtl {
  const canvas = document.createElement('canvas')
  canvas.className = 'globe-canvas'
  stage.append(canvas)

  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const state = {
    phi: anglesFor(30, -40)[0],
    theta: 0.32,
    flatten: 0,
    shading: 0,
    scale: 1,
    base: 0,
    flat: false,
    auto: !reducedMotion,
    dragging: false,
    tweening: false,
    vPhi: 0,
    vTheta: 0,
  }
  let alertId: string | null = null
  let hoverId: string | null = null
  let darkId: string | null = null
  let alertColor = RED
  let signalAt: [number, number] | null = null
  let dragDist = 0
  let lusOn = false
  let W: World['globe']
  let look = LOOK.light
  let spots: [number, number][] = []
  // S23: Site-PT1 is in two cities at once. Its one marker goes out, then lights in the other city.
  // With reduced motion it stays in the first and a plain dot marks the second.
  let atAlt = false
  let altDark = false
  const locOf = (s: Site): [number, number] => (s.alt && atAlt ? s.alt : [s.lat, s.lon])

  // On the flat map the dots spread out, so markers grow to stay findable. They go without an id: for a marker with one, cobe
  // keeps a <div> and a :root rule in step at every frame, and the whole page is styled again. project() has the same numbers.
  const baseMarkers = (): Marker[] => {
    const k = state.flat ? 1.7 : 1
    return [
    ...(W && !W.relays ? [] : relays.map((r) => ({ location: r, size: 0.012 * k }))),
    ...spots.map((at) => ({ location: at, size: 0.045 * k })),
    ...(reducedMotion ? sites.filter((s) => s.alt).map((s) => ({ location: s.alt!, size: 0.022 * k, color: lusOn ? look.lus : look.site })) : []),
    ...sites.map((s) => ({
      location: locOf(s),
      size: (s.id === darkId ? 0.001 : s.id === alertId ? 0.06 : s.id === hoverId ? 0.052 : s.alt && altDark ? 0.001 : s.group === 'main' ? 0.035 : lusOn ? 0.03 : 0.022) * k * (W && s.id !== alertId && s.id !== hoverId ? W.siteK || 0.02 : 1),
      color: s.id === alertId ? alertColor : s.group === 'lus' && lusOn && !W ? look.lus : (W?.marker ?? look.site),
    })),
    ...(signalAt ? [{ location: signalAt, size: 0.06 * k, color: alertColor }] : []),
    ]
  }

  /** Flat land needs more points to read as land; a phone has fewer pixels to put them in. */
  const dense = () => (stage.clientWidth > 600 ? 32000 : 20000)
  const size = () => ({ width: Math.max(1, stage.clientWidth), height: Math.max(1, stage.clientHeight) })
  /** The stage as last measured, so that no frame has to ask the page for its layout. */
  let box = size()

  const globe: Globe = createGlobe(canvas, {
    devicePixelRatio: dpr,
    ...box,
    phi: state.phi,
    theta: state.theta,
    dark: 0,
    diffuse: 1,
    scale: 1,
    mapSamples: dense(),
    mapBrightness: 6,
    mapBaseBrightness: 0,
    baseColor: look.sea,
    markerColor: look.site,
    glowColor: look.sea,
    mapColor: look.land,
    markers: baseMarkers(),
    markerElevation: 0,
    arcs: [],
    arcColor: look.site,
    arcWidth: 0.55,
    arcHeight: 0.22,
    shading: 0,
    flatten: 0,
    opacity: 1,
  })

  // cobe wraps the canvas
  const wrapper = canvas.parentElement as HTMLElement
  wrapper.classList.add('globe-wrap')

  const ro = new ResizeObserver(() => globe.update((box = size())))
  ro.observe(stage)
  // Scrolled out of sight (the lists are below the globe on a phone), one frame a second keeps the traffic honest.
  let seen = true
  const io = new IntersectionObserver((e) => (seen = e[e.length - 1].isIntersecting))
  io.observe(stage)

  // Drag to turn, with inertia.
  let lastX = 0
  let lastY = 0
  let lastT = 0
  let autoK = 1 // auto rotation fades back in after a throw
  const FRICTION = SPIN === 'a' ? 0.962 : 0.94
  const down = (e: PointerEvent) => {
    state.dragging = true
    state.vPhi = state.vTheta = 0
    dragDist = 0
    lastT = performance.now()
    lastX = e.clientX
    lastY = e.clientY
    canvas.setPointerCapture(e.pointerId)
    stage.classList.add('is-dragging')
  }
  const move = (e: PointerEvent) => {
    if (!state.dragging) return
    const k = 3.2 / Math.max(300, stage.clientWidth)
    const dx = (e.clientX - lastX) * k
    const dy = (e.clientY - lastY) * k
    lastX = e.clientX
    lastY = e.clientY
    dragDist += Math.abs(e.movementX) + Math.abs(e.movementY)
    state.phi += dx
    if (!state.flat) state.theta = Math.max(-0.9, Math.min(0.9, state.theta + dy))
    // velocity per 60 Hz frame, smoothed so a jittery last sample does not decide the throw
    const now = performance.now()
    const frames = Math.max(0.5, (now - lastT) / 16.67)
    lastT = now
    const cap = 0.12
    state.vPhi = Math.max(-cap, Math.min(cap, state.vPhi * 0.4 + (dx / frames) * 0.6))
    state.vTheta = Math.max(-cap, Math.min(cap, state.vTheta * 0.4 + (dy / frames) * 0.6))
  }
  const up = () => {
    // A pause before letting go means no throw.
    if (performance.now() - lastT > 90) state.vPhi = state.vTheta = 0
    autoK = 0
    state.dragging = false
    stage.classList.remove('is-dragging')
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)

  // 10: transmissions. Each packet is a short bright segment running along an arc.
  type Packet = { from: [number, number]; to: [number, number]; t0: number; dur: number }
  const nodes: [number, number][] = [...sites.map((x) => [x.lat, x.lon] as [number, number]), ...relays]
  const standing: Arc[] =
    ARCS === 'b'
      ? sites.filter((x) => x.group === 'main').slice(1).map((x) => ({ from: [sites[0].lat, sites[0].lon], to: [x.lat, x.lon], color: [0.42, 0.3, 0.13], progress: 1 }) as Arc)
      : []
  const packets: Packet[] = []
  let nextPacket = performance.now() + 600
  let arcsDirty = true
  /** The arcs of this frame, or nothing when they are the same. Every globe.update() draws the whole Earth: one a frame. */
  const arcsNow = (now: number): { arcs?: Arc[] } => {
    if (reducedMotion) {
      const first = arcsDirty
      arcsDirty = false
      return first ? { arcs: standing } : {}
    }
    if (now > nextPacket && packets.length < (W ? W.traffic : 3)) {
      // one end is always a Site, so the traffic reads as the Foundation's
      const a = sites[Math.floor(Math.random() * sites.length)]
      let b = nodes[Math.floor(Math.random() * nodes.length)]
      if (b[0] === a.lat && b[1] === a.lon) b = nodes[(nodes.indexOf(b) + 5) % nodes.length]
      const out = Math.random() < 0.5
      const A = locOf(a)
      packets.push({ from: out ? A : b, to: out ? b : A, t0: now, dur: 2600 + Math.random() * 1600 })
      nextPacket = now + 1400 + Math.random() * 2200
    }
    for (let i = packets.length - 1; i >= 0; i--) if (now - packets[i].t0 > packets[i].dur) packets.splice(i, 1)
    if (!packets.length && !arcsDirty) return {}
    arcsDirty = packets.length > 0
    return {
      arcs: [
        ...standing,
        ...packets.map((p) => {
          const t = (now - p.t0) / p.dur
          const head = Math.min(1, t * 1.32)
          const tail = Math.max(0, Math.min(1, t * 1.32 - 0.32))
          return { from: p.from, to: p.to, progress: [tail, head] as [number, number] }
        }),
      ],
    }
  }

  const swapTimers: number[] = []
  if (!reducedMotion && sites.some((s) => s.alt)) {
    const redraw = () => globe.update({ markers: baseMarkers() })
    const cycle = () => {
      altDark = true
      redraw()
      swapTimers[1] = window.setTimeout(() => {
        atAlt = !atAlt
        altDark = false
        redraw()
        swapTimers[0] = window.setTimeout(cycle, 5000)
      }, 450)
    }
    swapTimers[0] = window.setTimeout(cycle, 5000)
  }

  const frameFns = new Set<() => void>()
  let raf = 0
  let last = performance.now()
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop)
    if (!seen && now - last < 1000) return
    const dt = Math.min(64, now - last) / 16.67
    last = now
    if (!state.dragging && !state.tweening) {
      if (Math.abs(state.vPhi) > 0.00005 || Math.abs(state.vTheta) > 0.00005) {
        state.phi += state.vPhi * dt
        if (!state.flat) state.theta = Math.max(-0.9, Math.min(0.9, state.theta + state.vTheta * dt))
        state.vPhi *= Math.pow(FRICTION, dt)
        state.vTheta *= Math.pow(FRICTION, dt)
      } else if (state.auto) {
        autoK = Math.min(1, autoK + 0.012 * dt)
        state.phi += 0.0018 * dt * autoK
      }
    }
    globe.update({
      ...(ARCS !== 'c' ? arcsNow(now) : null),
      phi: state.phi,
      theta: state.theta,
      flatten: state.flatten,
      shading: state.shading,
      scale: state.scale,
      // the sphere colour fades to the wall on the flat map, so the ocean leaves no plate
      baseColor: (W?.base ?? look.sea).map((v, i) => v + ((W?.wall ?? look.wall)[i] - v) * state.base) as [number, number, number],
    })
    frameFns.forEach((fn) => fn())
  }
  raf = requestAnimationFrame(loop)

  // cobe 2.2.1's own projection (its marker anchors). What depends only on the camera is worked out once for each view.
  const cam = { phi: NaN, theta: NaN, flatten: NaN, scale: NaN, w: 0, h: 0, cp: 1, sp: 0, r: 1, o: 0.8, f: 1, c: 0, E: 1, asp: 1 }
  const aim = () => {
    const v = state
    if (cam.phi === v.phi && cam.theta === v.theta && cam.flatten === v.flatten && cam.scale === v.scale && cam.w === box.width && cam.h === box.height) return
    const r = Math.max(1 - v.flatten, 0.01)
    const asp = box.width / box.height
    const w = Math.sin(Math.min(r * Math.PI, Math.PI / 2)) / r
    const z = Math.sin((r * Math.PI) / 2) / r
    Object.assign(cam, { phi: v.phi, theta: v.theta, flatten: v.flatten, scale: v.scale, w: box.width, h: box.height, cp: Math.cos(v.phi), sp: Math.sin(v.phi), r, o: 0.8 / r, f: Math.cos(v.theta * r), c: Math.sin(v.theta * r), asp, E: (v.scale * Math.min(asp / w, 1 / z)) / Math.min(asp, 1) })
  }
  const project = (lat: number, lon: number, lift = 0): Anchor => {
    aim()
    const { cp, sp, r, o, f, c, E, asp } = cam
    const a = (lat * Math.PI) / 180
    const b = (lon * Math.PI) / 180 - Math.PI
    const k = (0.8 + 0.015) * (1 + lift)
    const ex = -Math.cos(a) * Math.cos(b) * k
    const ez = Math.cos(a) * Math.sin(b) * k
    // on the sphere itself the point is only turned; the unrolling needs its angles
    let h = cp * ex + sp * ez
    let A = Math.sin(a) * k
    let B = cp * ez - sp * ex
    if (r !== 1) {
      const n = Math.hypot(h, A, B)
      const u = r * Math.asin(A / n)
      const v = r * Math.atan2(h, B)
      const d = o + n - 0.8
      h = Math.cos(u) * Math.sin(v) * d
      A = Math.sin(u) * d
      B = Math.cos(u) * Math.cos(v) * d
    }
    const g = f * A - c * (B + 0.8 - o)
    return { x: ((h / asp) * E + 1) / 2, y: (-g * E + 1) / 2, visible: c * A + f * B >= 0 || Math.hypot(h, g - c * (o - 0.8)) >= o }
  }

  /** Paints the Earth again: another world, or the light of this one. */
  const paint = () => {
    state.shading = W && !state.flat ? 1 : 0
    globe.update({
      dark: W?.dark ?? 0,
      diffuse: W?.diffuse ?? 1,
      mapBrightness: W?.bright ?? 6,
      mapColor: W?.map ?? look.land,
      glowColor: W?.glow ?? look.sea,
      markerColor: W?.marker ?? look.site,
      arcColor: W?.marker ?? look.site,
      markers: baseMarkers(),
      arcs: [],
    })
  }
  return {
    setLight(l) {
      look = LOOK[l]
      arcsDirty = true
      paint()
    },
    setFlat(flat) {
      state.flat = flat
      // cobe's shader decodes sample indices only up to 32767.
      globe.update({ mapSamples: flat ? 30000 : dense(), markers: baseMarkers() })
      gsap.to(state, {
        flatten: flat ? 1 : 0,
        theta: flat ? 0 : 0.32,
        // the 2:1 map spans the stage width instead of the globe's diameter
        // the flat map is about 0.82 x height wide at scale 1; fit it to the stage width
        scale: flat ? Math.min(1.24, (box.width * 0.97) / (0.82 * box.height)) : (W?.scale ?? 1),
        base: flat ? 1 : 0,
        shading: flat || !W ? 0 : 1,
        duration: reducedMotion ? 0 : 1.4,
        ease: 'expo.inOut',
      })
    },
    setAuto(on) {
      state.auto = on
    },
    isAuto() {
      return state.auto
    },
    focus(lat, lon, duration = 1.8) {
      const [p, th] = anglesFor(lat, lon)
      // Shortest way round.
      let target = p
      const diff = ((((target - state.phi) % TAU) + TAU * 1.5) % TAU) - Math.PI
      target = state.phi + diff
      state.tweening = true
      state.vPhi = state.vTheta = 0
      return new Promise((resolve) => {
        gsap.to(state, {
          phi: target,
          theta: state.flat ? 0 : Math.max(-0.9, Math.min(0.9, th * 0.85)),
          duration: reducedMotion ? 0 : duration,
          ease: 'power3.inOut',
          onComplete: () => {
            state.tweening = false
            resolve()
          },
        })
      })
    },
    dive(lat, lon, duration = 1.5) {
      const [p, th] = anglesFor(lat, lon)
      const diff = ((((p - state.phi) % TAU) + TAU * 1.5) % TAU) - Math.PI
      state.tweening = true
      state.auto = false
      state.vPhi = state.vTheta = 0
      return new Promise((resolve) => {
        gsap
          .timeline({ onComplete: () => resolve() })
          .to(state, { phi: state.phi + diff, theta: state.flat ? 0 : th, duration: reducedMotion ? 0 : 0.55, ease: 'power2.inOut' })
          .to(state, { scale: state.flat ? 7 : 4.6, duration: reducedMotion ? 0 : duration, ease: 'power3.in' })
      })
    },
    setAlert(siteId, color = RED, at) {
      alertId = siteId
      signalAt = at ?? null
      alertColor = color
      globe.update({ markers: baseMarkers() })
    },
    setHover(siteId) {
      if (siteId === hoverId) return
      hoverId = siteId
      globe.update({ markers: baseMarkers() })
    },
    setLus(on) {
      if (on === lusOn) return
      lusOn = on
      globe.update({ markers: baseMarkers() })
    },
    setWorld(w) {
      W = w.globe
      spots = (w.places ?? []).flatMap((p) => (p.at ? [p.at] : []))
      packets.length = 0
      arcsDirty = true
      paint()
      if (!state.flat) gsap.to(state, { scale: W?.scale ?? 1, duration: reducedMotion ? 0 : 1.6, ease: 'expo.out' })
    },
    where(id) {
      return locOf(sites.find((s) => s.id === id)!)
    },
    view() {
      return { phi: state.phi, theta: state.theta, scale: state.scale, flatten: state.flatten }
    },
    wasDrag() {
      return dragDist > 6
    },
    anchor(id) {
      const s = sites.find((x) => x.id === id)
      const at = id === SIGNAL ? signalAt : s ? locOf(s) : null
      return at && project(...at)
    },
    project,
    size: () => box,
    setDark(siteId) {
      darkId = siteId
      globe.update({ markers: baseMarkers() })
    },
    center() {
      const lonRad = 1.5 * Math.PI - state.phi
      let lon = ((((lonRad * 180) / Math.PI + 180) % 360) + 360) % 360 - 180
      return { lat: (state.theta * 180) / Math.PI, lon }
    },
    onFrame(fn) {
      frameFns.add(fn)
    },
    destroy() {
      cancelAnimationFrame(raf)
      swapTimers.forEach(clearTimeout)
      ro.disconnect()
      io.disconnect()
      gsap.killTweensOf(state)
      globe.destroy()
      wrapper.remove()
    },
  }
}
