// SCP-005, a key that opens any lock, except, about half the time, one that whoever holds it does not know to be a lock.
// First a padlock. Then a box with three brass ornaments, one of which is the lock. The first blind try at it fails and the
// second opens, so every visitor meets the "half"; whoever looks with the loupe first knows what it is, and the key does too.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { tr } from '../../ui/room'
import { note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import type { Act, Hand } from './pvbancada-stage'
import type { Ctx, Trial } from './pvbancada-kit'
import { clamp, dull, ease, lerp, mesh, steel, surface, V, wood } from './pvbancada-mat'

const S = 0.62
const REST = V(0.75, 0.3, 1.35)
const brass = (c = '#c79a45', r = 0.34) => new THREE.MeshStandardMaterial({ color: c, metalness: 1, roughness: r })
const black = () => new THREE.MeshBasicMaterial({ color: '#0a0806' })

const holeShape = (r: number) => {
  const s = new THREE.Shape()
  s.absarc(0, 0, r, -0.35, Math.PI + 0.35, false)
  s.lineTo(-r * 0.62, -r * 2.9)
  s.lineTo(r * 0.62, -r * 2.9)
  s.closePath()
  return new THREE.ShapeGeometry(s, 24)
}

/** The padlock on its hasp. `open` from 0 to 1 lets the shackle up and the hasp swing. */
function padlock(): { o: THREE.Group; at: THREE.Vector3; open(k: number): void } {
  const o = new THREE.Group()
  const oak = wood(27, 40)
  o.add(mesh(new RoundedBoxGeometry(3, 2.7, 0.3, 3, 0.04), oak, 0, 1.35, -0.75))
  for (const x of [-1, 1]) o.add(mesh(new THREE.BoxGeometry(0.02, 2.7, 0.01), dull('#2c190c'), x * 0.5, 1.35, -0.597))
  const iron = steel('#59626a', 0.5)
  const hasp = new THREE.Group()
  hasp.position.set(-1.15, 2.02, -0.57)
  hasp.add(mesh(new RoundedBoxGeometry(1.42, 0.42, 0.06, 2, 0.03), iron, 0.72, 0, 0.02))
  for (const y of [-0.12, 0.12]) hasp.add(mesh(new THREE.SphereGeometry(0.05, 14, 10), iron, 0.2, y, 0.05))
  o.add(hasp, mesh(new RoundedBoxGeometry(0.42, 0.62, 0.05, 2, 0.02), iron, -1.32, 2.02, -0.58))
  const staple = mesh(new THREE.TorusGeometry(0.15, 0.045, 12, 28), iron, 0, 2.02, -0.42)
  staple.rotation.y = Math.PI / 2
  o.add(staple)
  const lock = new THREE.Group()
  lock.position.set(0, 1.1, -0.2)
  const body = mesh(new RoundedBoxGeometry(1.2, 1.1, 0.42, 6, 0.12), brass('#b98b3a', 0.36))
  lock.add(body, mesh(new RoundedBoxGeometry(1.24, 0.13, 0.46, 3, 0.05), steel('#8b959b'), 0, 0.42), mesh(new RoundedBoxGeometry(1.24, 0.13, 0.46, 3, 0.05), steel('#8b959b'), 0, -0.42))
  const plate = mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.03, 40).rotateX(Math.PI / 2), steel('#a7b0b5'), 0, 0, 0.215)
  const hole = new THREE.Mesh(holeShape(0.085), black())
  hole.position.set(0, 0.06, 0.234)
  lock.add(plate, hole)
  const bow = new THREE.Group()
  const path = new THREE.CurvePath<THREE.Vector3>()
  path.add(new THREE.LineCurve3(V(-0.36, 0, 0), V(-0.36, 0.72, 0)))
  path.add(new THREE.CubicBezierCurve3(V(-0.36, 0.72, 0), V(-0.36, 1.2, 0), V(0.36, 1.2, 0), V(0.36, 0.72, 0)))
  path.add(new THREE.LineCurve3(V(0.36, 0.72, 0), V(0.36, 0, 0)))
  bow.add(mesh(new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, 60, 0.085, 16), steel('#b9c2c6', 0.25)))
  bow.position.set(0, 0.3, 0)
  lock.add(bow)
  o.add(lock)
  return {
    o,
    at: V(0, 1.1, 0.035),
    open(k) {
      bow.position.y = 0.3 + ease(k * 2) * 0.3
      bow.rotation.y = ease(k * 2 - 0.8) * 0.75
    },
  }
}

const NAMES = [tr('sun', 'sol'), tr('flower', 'flor'), tr('moon', 'lua')]
const REAL = 1
/** The box: a sun, a flower and a moon in brass. The flower has a keyhole where the others have a nail. */
function box(L: string): { o: THREE.Group; at: THREE.Vector3[]; lid: THREE.Group; petal: THREE.Group } {
  const o = new THREE.Group()
  const wal = wood(18, 27)
  const gold = brass('#d0a550', 0.3), old = brass('#93702d', 0.5)
  o.add(mesh(new THREE.BoxGeometry(3.2, 1.5, 0.12), wal, 0, 0.87, 0.6), mesh(new THREE.BoxGeometry(3.2, 1.5, 0.12), wal, 0, 0.87, -0.9))
  for (const x of [-1.54, 1.54]) o.add(mesh(new THREE.BoxGeometry(0.12, 1.5, 1.4), wal, x, 0.87, -0.15))
  o.add(mesh(new RoundedBoxGeometry(3.36, 0.14, 1.78, 3, 0.05), wal, 0, 0.08, -0.15), mesh(new THREE.BoxGeometry(3, 0.06, 1.4), dull('#6d1f1a', 1), 0, 0.75, -0.15))
  for (const x of [-1.55, 1.55]) for (const y of [0.24, 1.5]) o.add(mesh(new RoundedBoxGeometry(0.2, 0.2, 0.05, 2, 0.02), old, x, y, 0.655))
  const paper = mesh(new THREE.PlaneGeometry(2.4, 1.2).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide, map: surface(1024, 512, (c) => {
    c.fillStyle = '#fbf6e4'
    c.fillRect(0, 0, 1024, 512)
    c.fillStyle = '#1b3f8c'
    c.font = '700 74px "Segoe Print", "Patrick Hand", "Bradley Hand", Fredoka, cursive'
    c.textBaseline = 'middle'
    const lines = L === 'en' ? ['Not to be used for:', 'vending machines,', 'lockers,', 'your spare house key.'] : ['Não serve para:', 'máquina de refrigerante,', 'armário,', 'chave reserva de casa.']
    lines.forEach((l, i) => c.fillText(l, 60, 82 + i * 114, 930))
  }) }), 0, -0.012, 0.82)
  const lid = new THREE.Group()
  lid.position.set(0, 1.62, -0.96)
  lid.add(mesh(new RoundedBoxGeometry(3.36, 0.24, 1.78, 4, 0.08), wal, 0, 0.12, 0.81), mesh(new RoundedBoxGeometry(2.6, 0.05, 1.1, 2, 0.02), wood(20, 33), 0, 0.245, 0.81), paper)
  o.add(lid)
  const at = [-0.98, 0, 0.98].map((x) => V(x, 0.92, 0.7))
  const nail = (x: number) => { const n = mesh(new THREE.SphereGeometry(0.066, 20, 14), old, x, 0.92, 0.725); n.scale.z = 0.6; o.add(n) }
  // the sun
  const disc = (r: number, x: number, m: THREE.Material, z = 0.68) => mesh(new THREE.CylinderGeometry(r, r, 0.05, 44).rotateX(Math.PI / 2), m, x, 0.92, z)
  o.add(disc(0.22, -0.98, gold))
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2, l = i % 2 ? 0.17 : 0.24
    const r = mesh(new THREE.ConeGeometry(0.05, l, 4), gold, -0.98 + Math.cos(a) * (0.23 + l / 2), 0.92 + Math.sin(a) * (0.23 + l / 2), 0.675)
    r.rotation.z = a - Math.PI / 2
    r.scale.z = 0.5
    o.add(r)
  }
  nail(-0.98)
  // the moon
  const m = new THREE.Shape()
  m.absarc(0, 0, 0.42, 0.9, Math.PI * 2 - 0.9, false)
  m.absarc(0.2, 0, 0.335, Math.PI * 2 - 1.36, 1.36, true)
  o.add(mesh(new THREE.ExtrudeGeometry(m, { depth: 0.04, bevelSize: 0.02, bevelThickness: 0.02, curveSegments: 40 }), gold, 0.93, 0.92, 0.665))
  nail(0.66)
  at[2].x = 0.66
  // the flower, whose heart is not a nail
  const petal = new THREE.Group()
  petal.position.set(0, 0.92, 0.67)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    const p = mesh(new THREE.SphereGeometry(0.16, 24, 16), gold, Math.cos(a) * 0.27, Math.sin(a) * 0.27)
    p.scale.set(1, 0.62, 0.24)
    p.rotation.z = a
    petal.add(p)
  }
  // to the naked eye it is one more nail
  const heart = mesh(new THREE.CylinderGeometry(0.068, 0.076, 0.05, 36).rotateX(Math.PI / 2), old, 0, 0, 0.055)
  const hole = new THREE.Mesh(holeShape(0.019), new THREE.MeshBasicMaterial({ color: '#2b1a06' }))
  hole.position.set(0, 0.016, 0.0812)
  petal.add(heart, hole)
  // the scratches somebody else's key left
  const scr = new THREE.MeshStandardMaterial({ color: '#f3dfa6', metalness: 1, roughness: 0.2 })
  for (const [x, y, r] of [[0.036, 0.022, 0.7], [-0.04, 0.008, -0.5], [0.033, -0.04, -0.9], [-0.036, -0.034, 0.4]]) {
    const q = mesh(new THREE.BoxGeometry(0.03, 0.004, 0.002), scr, x, y, 0.081)
    q.rotation.z = r
    petal.add(q)
  }
  o.add(petal)
  return { o, at, lid, petal }
}

interface Data { how: 'known' | 'told' | 'blind' }

function start(c: Ctx): Act {
  const { st, L } = c
  const group = new THREE.Group()
  const pad = padlock()
  group.add(pad.o)
  let bx: ReturnType<typeof box> | null = null
  const hold = new THREE.Group()
  const spin = new THREE.Group()
  const model = c.model()
  model.scale.setScalar(S)
  spin.add(model)
  hold.add(spin)
  hold.position.copy(REST)
  group.add(hold)

  const pos = REST.clone()
  let aim = 0 // 0 lies in the hand, 1 points into the table
  let slot: THREE.Vector3 | null = null
  let which = -1
  let into = 0, turn = 0, open = 0, opened = false
  let mode: 'key' | 'turn' | 'lens' | null = null
  const grab = V()
  let spinAt = 0, t0 = 0
  let knows = false, tries = 0, seen = [false, false, false], dwell = 0, over = -1, auto = 0, lidK = 0, done = false, pick = 0
  let wrong = 0, wait = 0, firm = false
  const targets = () => (bx ? bx.at : [pad.at])
  const lensRest = () => Object.assign(st.lens, { on: true, x: st.lens.r + 18, y: st.H - st.lens.r - (st.W > 700 ? 130 : 44) })

  c.say(tr('Take the key to the padlock.', 'Leve a chave até o cadeado.'), tr('Enter takes the key to the lock. Enter again turns it.', 'Enter leva a chave à fechadura. Enter de novo gira.'))

  const bring = () => {
    // the padlock is done with; the box comes in its place
    pad.o.visible = false
    slot = null
    into = turn = 0
    which = -1
    pos.copy(REST)
    bx = box(L)
    group.add(bx.o)
    sfx('impacto', { vol: 0.18 })
    act.frame = { at: [0, 0.92, 0.6], w: 4.5, h: 3.1, pitch: 0.32, yaw: 0.14 }
    st.aim(act.frame)
    lensRest()
    c.say(tr('This box has no lock in sight. Try the key on it.', 'Esta caixa não tem fechadura à vista. Tente a chave nela.'), tr('Left and right choose an ornament. Enter tries the key. Space uses the loupe.', 'Esquerda e direita escolhem um enfeite. Enter tenta a chave. Espaço usa a lupa.'))
    c.live(L === 'en' ? 'A wooden box with three brass ornaments: a sun, a flower and a moon. No lock in sight.' : 'Uma caixa de madeira com três enfeites de latão: um sol, uma flor e uma lua. Nenhuma fechadura à vista.')
  }
  const click = () => {
    if (!bx) {
      opened = true
      sfx('trinco', { vol: 0.7 })
      sfx('corrente', { vol: 0.35, at: 0.15 })
      c.ok()
      c.write(L === 'en' ? 'Padlock: <b>opened</b> at the first turn.' : 'Cadeado: <b>abriu</b> na primeira volta.')
      c.live(L === 'en' ? 'The padlock opened.' : 'O cadeado abriu.')
      c.say(tr('An easy one. Now something else.', 'Essa foi fácil. Agora outra coisa.'))
      auto = 1.9
      return
    }
    done = true
    sfx('trinco', { vol: 0.7 })
    sfx('porta-madeira', { vol: 0.3, at: 0.25, rate: 1.3 })
    const how: Data['how'] = knows ? (tries > 0 ? 'told' : 'known') : 'blind'
    c.write({
      told: L === 'en' ? 'Flower: <b>opened</b>. The key is the same. What changed is that you know this is a lock.' : 'Flor: <b>abriu</b>. A chave é a mesma. O que mudou é que você sabe que isto é uma fechadura.',
      known: L === 'en' ? 'Flower: <b>opened</b> at the first try. You had already seen that it was a lock.' : 'Flor: <b>abriu</b> na primeira tentativa. Você já tinha visto que era uma fechadura.',
      blind: L === 'en' ? 'Flower: <b>opened</b> at the second try. Nothing changed in between: you still did not know it was a lock.' : 'Flor: <b>abriu</b> na segunda tentativa. Entre uma e outra, nada mudou: você ainda não sabia que era uma fechadura.',
    }[how], 'open')
    c.say(tr('The box is open.', 'A caixa abriu.'))
    const slip = L === 'en' ? 'Not to be used for vending machines, lockers or your spare house key.' : 'Não serve para máquina de refrigerante, armário nem chave reserva de casa.'
    c.write(L === 'en' ? `Inside the lid there is a note: <q class="bc-hw">${slip}</q>` : `Na tampa tem um bilhete: <q class="bc-hw">${slip}</q>`, 'note')
    c.live(L === 'en' ? `The box opened. Inside the lid there is a note: ${slip}` : `A caixa abriu. Na tampa tem um bilhete: ${slip}`)
    st.lens.on = false
    act.frame = { at: [0, 1.75, 0.2], w: 4.4, h: 4, pitch: 0.2, yaw: 0.05 }
    st.aim(act.frame)
    c.end({ how })
  }
  /** The key does not turn: it is not a lock, or the key does not know that it is one. */
  const refuse = () => {
    if (wrong > 0) return
    wrong = 0.5
    firm = true // this try is lost; the next one is another
    sfx('chave', { vol: 0.45 })
    const n = NAMES[which][L]
    if (which === REAL) tries++
    c.write(which === REAL
      ? L === 'en' ? 'Flower: the key <b>did not turn</b>.' : 'Flor: a chave <b>não girou</b>.'
      : L === 'en' ? `${n[0].toUpperCase()}${n.slice(1)}: the key did not turn.` : `${n[0].toUpperCase()}${n.slice(1)}: a chave não girou.`, `no${which}`)
    c.live(L === 'en' ? `The key does not turn on the ${n}.` : `A chave não gira ${which === 0 ? 'no' : 'na'} ${n}.`)
    if (tries || seen.some(Boolean) || which !== REAL) c.say(tr('Either it is not a lock, or the key cannot tell. Use the loupe.', 'Ou não é fechadura, ou a chave não percebeu. Use a lupa.'))
  }
  const works = () => !firm && (!bx || (which === REAL && (knows || tries >= 1)))
  const learn = (k: number) => {
    if (seen[k]) return
    seen[k] = true
    note({ f: 880, dur: 0.12, vol: 0.05 })
    if (k === REAL) {
      knows = true
      c.ok()
      c.write(L === 'en' ? 'Under the loupe, the heart of the flower has a <b>keyhole</b> and scratches around it. It is a lock.' : 'Com a lupa, o miolo da flor tem um <b>buraco de chave</b> e riscos em volta. É uma fechadura.', 'see')
      c.live(L === 'en' ? 'The flower has a keyhole. It is a lock.' : 'A flor tem um buraco de chave. É uma fechadura.')
      c.say(tr('Now you know it is a lock. Try the key again.', 'Agora você sabe que é uma fechadura. Tente a chave de novo.'))
    } else {
      const n = NAMES[k][L]
      c.write(L === 'en' ? `Under the loupe, the middle of the ${n} is the head of a nail.` : `Com a lupa, o meio ${k === 0 ? 'do' : 'da'} ${n} é a cabeça de um prego.`, `nail${k}`)
    }
  }
  const plug = (k: number) => {
    slot = targets()[k]
    which = k
    pick = k
    turn = 0
    sfx('chave', { vol: 0.5 })
  }
  const pull = () => { slot = null; which = -1; turn = 0 }
  const lensOver = () => {
    if (!bx || !st.lens.on) return -1
    for (let k = 0; k < 3; k++) if (!seen[k] && st.gap(st.lens, bx.at[k]) < st.lens.r * 0.5) return k
    return -1
  }
  const angle = (h: Hand) => { const q = st.px(slot!); return Math.atan2(h.x - q.x, q.y - h.y) }

  const act: Act = {
    group,
    frame: { at: [0.1, 1.2, 0.1], w: 4.7, h: 3.7, pitch: 0.26, yaw: 0.2 },
    hover(h) {
      if (!h || done) return
      if (bx && Math.hypot(h.x - st.lens.x, h.y - st.lens.y) < st.lens.r * 1.2) return 'grab'
      return st.gap(h, hold.position) < 110 ? 'grab' : undefined
    },
    down(h) {
      if (done || auto > 0) return false
      const k = st.gap(h, hold.localToWorld(V(-1.3 * S * (1 - aim), 0, aim ? 1.4 * S : 0)))
      const reach = Math.max(74, st.unit(hold.position) * 1.05)
      if (bx && st.lens.on && Math.hypot(h.x - st.lens.x - st.lens.r * 0.3, h.y - st.lens.y - st.lens.r * 0.3) < st.lens.r * 1.35 && !(slot && k < 60)) {
        mode = 'lens'
        grab.set(st.lens.x - h.x, st.lens.y - h.y, 0)
        return true
      }
      if (Math.min(k, st.gap(h, hold.position)) > reach) return false
      if (slot && into > 0.9) {
        mode = 'turn'
        spinAt = angle(h)
        t0 = turn
        grab.set(h.x, h.y, 0)
      } else {
        mode = 'key'
        const q = st.px(hold.position)
        grab.set(q.x - h.x, q.y - h.y, 0)
      }
      return true
    },
    move(h) {
      if (mode === 'lens') Object.assign(st.lens, { x: clamp(h.x + grab.x, 0, st.W), y: clamp(h.y + grab.y, 0, st.H) })
      else if (mode === 'key') {
        // the same spot of the key stays under the finger while it comes up from the table
        const to = { x: h.x + grab.x, y: h.y + grab.y }
        const z = lerp(REST.z, 1.05, clamp((st.upright(to, REST.z).y - 0.3) / 0.7))
        const p = st.upright(to, z)
        pos.set(clamp(p.x, -2.6, 2.6), clamp(p.y, 0.25, 2.7), z)
        const tip = st.px(hold.localToWorld(V(2 * S, 0, 0)))
        const near = Math.max(40, st.unit(targets()[0]) * 0.38)
        const k = targets().findIndex((q) => st.gap(h, q) < near || (!slot && st.gap(tip, q) < near * 0.7))
        if (k >= 0 && !slot) plug(k)
        else if (slot && k < 0 && st.gap(h, slot) > near * 2.2) { pull(); const q = st.px(hold.position); grab.set(q.x - h.x, q.y - h.y, 0) }
      } else if (mode === 'turn' && slot) {
        const d = Math.hypot(h.x - grab.x, h.y - grab.y)
        let a = angle(h) - spinAt
        a = Math.atan2(Math.sin(a), Math.cos(a))
        // close to the middle an angle means nothing: a sideways pull turns it too
        const want = t0 + (Math.abs(a) > 0.05 && st.gap(h, slot) > 26 ? a : clamp((h.x - grab.x) / 70, -1, 1) * (d > 4 ? 1 : 0))
        if (st.gap(h, slot) > Math.max(170, st.unit(slot) * 1.9)) { pull(); mode = null; pos.copy(REST) }
        else if (works()) { turn = clamp(want, -0.1, 1.6); if (turn > 1.35 && !opened) { opened = true; turn = 1.57; click() } }
        else { turn = clamp(want, -0.09, 0.09); if (Math.abs(want) > 0.3) refuse() }
      }
    },
    up() {
      if (mode === 'key' && !slot) { /* it stays where it was left */ if (pos.y < 0.5) pos.copy(REST) }
      mode = null
      firm = false
    },
    key(k) {
      if (done || auto > 0 || wait > 0) return false
      if (bx && (k === 'ArrowLeft' || k === 'ArrowRight')) {
        pick = (pick + (k === 'ArrowLeft' ? 2 : 1)) % 3
        pull()
        pos.set(bx.at[pick].x + 0.1, 0.45, 1.6)
        c.live(NAMES[pick][L])
      } else if (bx && k === ' ') {
        const q = st.px(bx.at[pick])
        Object.assign(st.lens, { on: true, x: q.x, y: q.y })
        learn(pick)
      } else if (k === 'Enter' || (!bx && k === ' ')) {
        if (!slot) { if (bx) lensRest(); pos.copy(targets()[bx ? pick : 0]).add(V(0, 0, 0.9)); plug(bx ? pick : 0) }
        else if (works()) { opened = true; wait = 0.45 }
        else { refuse(); firm = false; wait = 0.3 }
      } else return false
      return true
    },
    tick(dt) {
      const k = c.calm ? 1 : Math.min(1, dt * 14)
      aim = lerp(aim, slot ? 1 : clamp((pos.y - 0.5) * 1.6), k)
      into = c.calm ? (slot ? 1 : 0) : clamp(into + (slot && aim > 0.8 ? dt * 5 : slot ? 0 : -dt * 8))
      if (wait > 0) {
        wait -= dt
        if (opened) { turn = lerp(turn, 1.57, c.calm ? 1 : Math.min(1, dt * 12)); if (wait <= 0) { turn = 1.57; click() } }
      }
      wrong = Math.max(0, wrong - dt)
      const target = V()
      if (slot) target.copy(slot).add(V(0, 0, lerp(1.75, 1.02, into) * S + (bx && which !== REAL ? 0.5 : 0)))
      else target.copy(pos)
      hold.position.lerp(target, mode === 'key' && !slot ? 1 : k)
      hold.rotation.y = lerp(0.18, Math.PI / 2, aim)
      hold.rotation.x = 0
      model.position.z = 0
      spin.rotation.x = -(turn + (wrong > 0 && !c.calm ? Math.sin(wrong * 50) * 0.05 : 0)) + (1 - aim) * -0.35
      let more = hold.position.distanceTo(target) > 0.003 || wait > 0 || wrong > 0 || Math.abs(aim - (slot ? 1 : clamp((pos.y - 0.5) * 1.6))) > 0.004 || (into < 1 && !!slot) || (into > 0 && !slot)
      if (opened && !bx) { open = c.calm ? 1 : Math.min(1, open + dt * 1.4); pad.open(open); more = true }
      if (auto > 0) { auto -= dt; more = true; if (auto <= 0) { opened = false; bring() } }
      if (bx) {
        const o = lensOver()
        if (o !== over) { over = o; dwell = 0 } else if (o >= 0 && (dwell += dt) > 0.4) learn(o)
        if (over >= 0 && !seen[over]) more = true
        bx.petal.rotation.z = which === REAL && works() ? -turn : 0
        if (done && lidK < 1) { lidK = c.calm ? 1 : Math.min(1, lidK + dt * 0.9); bx.lid.rotation.x = -ease(lidK) * 1.75; more = true }
      }
      return more
    },
  }
  return act
}

export const key: Trial = {
  id: '005',
  go: tr('Fetch a padlock', 'Buscar um cadeado'),
  spots: [
    [0, tr('Bow', 'Cabeça'), tr('Ornate, but made by the thousand: an ordinary key from the 1920s.', 'Enfeitada, mas feita aos milhares: uma chave comum dos anos 1920.')],
    [2, tr('Shaft', 'Haste'), tr('It was found in the hand of a civilian who had used it to walk into a high-security building.', 'Estava com um civil, que tinha entrado com ela num prédio de alta segurança.')],
    [1, tr('Bit', 'Dentes'), tr('They open mechanical and digital locks alike.', 'Abrem fechadura mecânica e também digital.')],
  ],
  start,
  remain(_d, L) {
    const b = box(L)
    b.lid.rotation.x = -1.75
    b.o.scale.setScalar(0.32)
    return { o: b.o }
  },
  close: (_d: Data, L) =>
    L === 'en'
      ? '<p>In the tests of the file, with a disguised lock and a volunteer who did not recognise it, the key failed about half the time.</p><p>That is why the Foundation suspects that SCP-005 thinks.</p>'
      : '<p>Nos testes da ficha, com a fechadura disfarçada e um voluntário que não a reconhecia, a chave falhou em cerca de metade das vezes.</p><p>Por isso a Fundação desconfia que o SCP-005 pensa.</p>',
}
