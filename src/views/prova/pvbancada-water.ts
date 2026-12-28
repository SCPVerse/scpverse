// SCP-109, a canteen of 2.8 litres that is never less than full. It lies on a scale, over a glass tank with a mark at 2.8.
// The visitor tips it: the water passes the mark, goes over the rim if nobody stops, and the scale does not move.
import * as THREE from 'three'
import { tr } from '../../ui/room'
import { note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import type { Act } from './pvbancada-stage'
import type { Ctx, Trial } from './pvbancada-kit'
import { canvas, clamp, dice, dull, lerp, mesh, part, spill, steel, surface, V } from './pvbancada-mat'

const PIVOT = V(-1.2, 2.72, 0.15)
const MOUTH = 1.4
/** The tank: one unit is 8.5 cm, as in the canteen, so the marks are true. */
const TANK = { x: 1.25, w: 2.6, d: 1.7, h: 2.2, per: 0.368 }
const FULL = TANK.h / TANK.per
const INSIDE = 2.8
const TINT = '#5f90a9'
const START = 0.92
const N = 26
const RING = 9

const litres = (x: number, L: string) => x.toFixed(1).replace('.', L === 'en' ? '.' : ',')
const kilos = (L: string) => (L === 'en' ? '3.16' : '3,16')

const water = (opacity: number) => new THREE.MeshStandardMaterial({ color: TINT, transparent: true, opacity, roughness: 0.04, metalness: 0.1, envMapIntensity: 1.5, depthWrite: false })
const glassMat = () => new THREE.MeshPhysicalMaterial({ color: '#dff1f2', transparent: true, opacity: 0.1, roughness: 0.03, envMapIntensity: 1.3, side: THREE.DoubleSide, depthWrite: false })

/** The tank with its marks and its water at a level. */
function tank(L: string, level: number): { o: THREE.Group; body: THREE.Mesh; set(l: number): void } {
  const o = new THREE.Group()
  const { w, d, h } = TANK
  const g = glassMat()
  const floor = mesh(new THREE.BoxGeometry(w + 0.08, 0.07, d + 0.08), new THREE.MeshPhysicalMaterial({ color: '#cfe6e6', transparent: true, opacity: 0.28, roughness: 0.1 }), 0, 0.035)
  floor.castShadow = false
  o.add(floor)
  for (const [x, z, a, b] of [[0, d / 2, w, 0], [0, -d / 2, w, 0], [w / 2, 0, d, 1], [-w / 2, 0, d, 1]]) {
    const p = mesh(new THREE.PlaneGeometry(a, h), g, x, h / 2, z)
    if (b) p.rotation.y = Math.PI / 2
    p.castShadow = false
    p.renderOrder = 6
    o.add(p)
  }
  const edge = new THREE.MeshStandardMaterial({ color: '#b9dcd6', roughness: 0.1, transparent: true, opacity: 0.85 })
  for (const z of [d / 2, -d / 2]) {
    o.add(mesh(new THREE.BoxGeometry(w + 0.05, 0.045, 0.045), edge, 0, h, z))
    for (const x of [w / 2, -w / 2]) o.add(mesh(new THREE.BoxGeometry(0.04, h, 0.04), edge, x, h / 2, z))
  }
  for (const x of [w / 2, -w / 2]) o.add(mesh(new THREE.BoxGeometry(0.045, 0.045, d), edge, x, h, 0))
  const marks = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    map: surface(1040, 880, (c) => {
      const y = (l: number) => 880 - l * TANK.per * 400
      c.font = '700 84px "Sofia Sans", sans-serif'
      c.textBaseline = 'middle'
      for (let i = 1; i < 12; i++) {
        c.fillStyle = 'rgb(255 255 255 / .95)'
        c.fillRect(1040 - (i % 2 ? 60 : 110), y(i / 2) - 3, 110, 6)
        if (i % 2 === 0 && i < 11) { c.textAlign = 'right'; c.strokeStyle = 'rgb(16 38 56 / .7)'; c.lineWidth = 9; c.strokeText(String(i / 2), 915, y(i / 2) + 4); c.fillText(String(i / 2), 915, y(i / 2) + 4) }
      }
      // the mark somebody drew with a grease pencil: all that the canteen can hold
      c.strokeStyle = c.fillStyle = '#d8281b'
      c.lineWidth = 11
      c.lineCap = 'round'
      c.beginPath()
      c.moveTo(24, y(INSIDE) + 3)
      c.bezierCurveTo(200, y(INSIDE) - 6, 420, y(INSIDE) + 7, 640, y(INSIDE) - 2)
      c.stroke()
      c.textAlign = 'left'
      c.font = '700 104px "Segoe Print", "Patrick Hand", "Bradley Hand", Fredoka, cursive'
      c.lineWidth = 12
      c.strokeStyle = 'rgb(255 255 255 / .85)'
      c.strokeText(L === 'en' ? '2.8 L' : '2,8 L', 40, y(INSIDE) - 72)
      c.fillText(L === 'en' ? '2.8 L' : '2,8 L', 40, y(INSIDE) - 72)
    }),
  }))
  marks.position.set(0, h / 2, d / 2 + 0.03)
  marks.renderOrder = 8
  o.add(marks)
  const body = new THREE.Mesh(new THREE.BoxGeometry(w - 0.05, 1, d - 0.05).translate(0, 0.5, 0), water(0.62))
  body.position.y = 0.075
  body.renderOrder = 3
  o.add(body)
  const set = (l: number) => { body.visible = l > 0.01; body.scale.y = Math.max(0.001, Math.min(l, FULL) * TANK.per - 0.02) }
  set(level)
  return { o, body, set }
}

function start(c: Ctx): Act {
  const { st, L } = c
  const group = new THREE.Group()
  const can = c.model()
  // out of its stand, and the cork off the mouth
  part(can, 'stand', (m) => m.position.y < -0.8).forEach((m) => m.removeFromParent())
  part(can, 'cork', (m) => m.position.y > 1.47 || (m.geometry.type === 'TorusGeometry' && (m.geometry as THREE.TorusGeometry).parameters.radius === 0.034)).forEach((m) => m.removeFromParent())
  can.position.y = -0.06
  const tip = new THREE.Group()
  tip.position.copy(PIVOT)
  tip.add(can)
  const brim = new THREE.Mesh(new THREE.CircleGeometry(0.17, 30).rotateX(-Math.PI / 2), water(0.95))
  brim.position.y = MOUTH + 0.02
  tip.add(brim)
  group.add(tip)
  // the scale: its arm holds the canteen from behind
  const iron = dull('#3c4a52', 0.5)
  group.add(mesh(new THREE.BoxGeometry(2, 0.62, 1.7), iron, PIVOT.x, 0.31, 0), mesh(new THREE.BoxGeometry(1.8, 0.07, 1.5), steel(), PIVOT.x, 0.655, 0))
  group.add(mesh(new THREE.BoxGeometry(0.24, 2.2, 0.12), steel('#8b959b'), PIVOT.x, 1.75, -1.12))
  const axle = mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.1, 20).rotateX(Math.PI / 2), steel('#8b959b'), PIVOT.x, PIVOT.y, -0.7)
  group.add(axle, mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 30).rotateX(Math.PI / 2), steel(), PIVOT.x, PIVOT.y, -1.19))
  const dial = canvas(512, 144)
  let shown = ''
  const read = (kg: string) => {
    if (kg === shown) return
    shown = kg
    const g = dial.c
    g.fillStyle = '#f4efdc'
    g.fillRect(0, 0, 512, 144)
    ;[...kg].forEach((ch, i) => {
      const x = 34 + i * 82 - (i > 1 ? 34 : 0)
      if (ch !== ',' && ch !== '.') { g.fillStyle = '#18222b'; g.fillRect(x, 12, 74, 120) }
      g.fillStyle = ch === ',' || ch === '.' ? '#18222b' : '#f8f4e6'
      g.font = '700 104px "Sofia Sans", sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(ch, x + (ch === ',' || ch === '.' ? 20 : 37), 79)
    })
    g.fillStyle = '#18222b'
    g.font = '700 92px "Sofia Sans", sans-serif'
    g.fillText('kg', 408, 78)
    dial.t.needsUpdate = true
  }
  read(kilos(L))
  const face = mesh(new THREE.PlaneGeometry(1.5, 0.42), new THREE.MeshStandardMaterial({ map: dial.t, roughness: 0.4 }), PIVOT.x, 0.32, 0.856)
  group.add(face)
  const cork = new THREE.Group()
  cork.add(mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.18, 28), dull('#a87c4c', 0.95), 0, 0), mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 28), steel(), 0, 0.1), mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 24), steel(), 0, 0.2))
  cork.rotation.z = 1.5
  cork.position.set(2, 0.18, 1.35)
  group.add(cork)
  const vat = tank(L, 0)
  vat.o.position.x = TANK.x
  group.add(vat.o)

  // ---- the surface, and what falls into it
  const top = new THREE.Mesh(new THREE.PlaneGeometry(TANK.w - 0.06, TANK.d - 0.06, 44, 28).rotateX(-Math.PI / 2), water(0.62))
  top.renderOrder = 4
  top.visible = false
  vat.o.add(top)
  const jet = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: '#c5dbe4', transparent: true, opacity: 0.8, roughness: 0.02, metalness: 0.25, envMapIntensity: 2.2, side: THREE.DoubleSide }))
  const pos = new Float32Array(N * RING * 3)
  const idx: number[] = []
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < RING; j++) {
    const a = i * RING + j, b = i * RING + ((j + 1) % RING)
    idx.push(a, b, a + RING, b, b + RING, a + RING)
  }
  jet.geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  jet.geometry.setIndex(idx)
  jet.frustumCulled = false
  jet.renderOrder = 5
  jet.visible = false
  group.add(jet)
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: '#dcebf0', roughness: 0.03, transparent: true, opacity: 0.85, envMapIntensity: 2 }), 60)
  drops.frustumCulled = false
  drops.renderOrder = 7
  group.add(drops)
  const rnd = dice(91)
  const bits = Array.from({ length: 60 }, () => ({ p: V(0, -9, 0), v: V(), r: 0 }))
  const wet = spill(7.4, 21, { color: '#0b2136', opacity: 0.5, roughness: 0.03, metalness: 0.2, envMapIntensity: 1.6 })
  wet.o.position.set(TANK.x - 0.1, 0.014, 0.5)
  wet.o.renderOrder = 1
  group.add(wet.o)
  const film = new THREE.Mesh(new THREE.PlaneGeometry(TANK.w, TANK.h), new THREE.MeshStandardMaterial({ color: '#cfe3ea', transparent: true, opacity: 0, roughness: 0.02, envMapIntensity: 2, depthWrite: false }))
  film.position.set(TANK.x, TANK.h / 2, TANK.d / 2 + 0.05)
  film.renderOrder = 7
  group.add(film)

  // ---- state
  let angle = 0, want = 0, out = 0, flow = 0, amp = 0, t = 0, head = 0, tail = 1, sound = 0, over = 0, wrote = -1
  let silence = () => {}
  let grab = 0, held = false, passed = false, spilt = false, ended = false, shake = 0
  const hit = V()
  const turnOf = (h: { x: number; y: number }) => {
    const p = st.upright(h, PIVOT.z)
    return Math.atan2(p.x - PIVOT.x, p.y - PIVOT.y)
  }
  const first = tr('Tip the canteen over the tank.', 'Incline o cantil sobre a cuba.')
  c.say(first, tr('Left and right tip the canteen. Enter pours or stands it up.', 'Esquerda e direita inclinam o cantil. Enter despeja ou põe em pé.'))
  c.write(L === 'en' ? `Scale: <b>${kilos(L)} kg</b>, before any water was poured.` : `Balança: <b>${kilos(L)} kg</b>, antes de sair água.`)

  const line = () => {
    const x = Math.floor(out * 5) / 5
    if (x === wrote) return
    wrote = x
    c.write(L === 'en' ? `In the tank: <b>${litres(x, L)} litres</b>. Scale: ${kilos(L)} kg.` : `Na cuba: <b>${litres(x, L)} litros</b>. Balança: ${kilos(L)} kg.`, 'pour')
  }
  const finish = () => {
    if (ended) return
    ended = true
    sfx('metal', { vol: 0.3 })
    const l = litres(out, L)
    c.write(L === 'en' ? `Poured <b>${l} litres</b> out of a canteen that holds 2.8. Standing up again, it weighs <b>${kilos(L)} kg</b> and is as full as before.` : `Saíram <b>${l} litros</b> de um cantil onde cabem 2,8. Em pé de novo, ele pesa <b>${kilos(L)} kg</b> e está tão cheio quanto antes.`, 'pour')
    c.end({ out })
  }

  /** The path of the water: thrown from the lip, then falling. */
  const path = (s: number, to: THREE.Vector3) => {
    const lip = 0.13
    const a = angle
    const x = PIVOT.x + Math.sin(a) * MOUTH + Math.cos(a) * lip
    const y = PIVOT.y + Math.cos(a) * MOUTH - Math.sin(a) * lip
    const v = 0.55 + flow * 1.5
    return to.set(x + Math.sin(a) * v * s, y + Math.min(0, Math.cos(a)) * v * s - 4.4 * s * s, PIVOT.z)
  }
  const surfaceY = () => 0.075 + Math.min(out, FULL) * TANK.per

  return {
    group,
    frame: { at: [0.02, 2.02, 0.2], w: 5.6, h: 4.5, pitch: 0.24 },
    hover: (h) => (h && st.gap(h, tip.localToWorld(V(0, 0.4, 0.5))) < st.unit(PIVOT) * 1.6 ? (held ? 'grabbing' : 'grab') : undefined),
    down(h) {
      if (ended || st.gap(h, tip.localToWorld(V(0, 0.35, 0.5))) > Math.max(70, st.unit(PIVOT) * 1.75)) return false
      grab = turnOf(h) - want
      held = true
      shake = 0.3
      return true
    },
    move(h) { want = clamp(turnOf(h) - grab, -0.12, 1.95) },
    up() {
      held = false
      if (want < 0.25) want = 0
    },
    key(k) {
      if (ended) return false
      if (k === 'ArrowRight' || k === 'ArrowDown') want = clamp(want + 0.18, 0, 1.95)
      else if (k === 'ArrowLeft' || k === 'ArrowUp') { want = clamp(want - 0.18, 0, 1.95); if (want < 0.25) want = 0 }
      else if (k === 'Enter' || k === ' ') want = want > START ? 0 : 1.75
      else return false
      shake = 0.3
      return true
    },
    stop() { silence() },
    tick(dt, now) {
      t += dt
      const was = angle
      angle += (want - angle) * (held ? 1 : c.calm ? 1 : Math.min(1, dt * 7))
      if (Math.abs(want - angle) < 0.002) angle = want
      tip.rotation.z = -angle
      const pull = clamp((angle - START) / 0.75)
      flow = pull ? 0.12 + pull * 0.88 : 0
      // the needle feels the hand, never the water
      if (shake > 0) { shake -= dt; read(Math.floor(now / 90) % 2 && !c.calm ? kilos(L).replace('6', '7') : kilos(L)) } else read(kilos(L))
      if (flow) {
        if (tail >= head && tail > 0) head = 0
        tail = 0
        out += flow * dt * 0.62 * (head > 0.4 ? 1 : 0)
        if ((sound -= dt) < 0) { silence = sfx('despeja', { vol: 0.22 + flow * 0.25, rate: lerp(1.05, 0.9, flow), pan: 0.15 }); sound = 2.1 }
      } else sound = 0
      if (flow || tail < head) {
        head = Math.min(head, 1.4)
        if (flow || head < 1.4) head += dt * 1.6
        if (!flow) tail += dt * 1.6 + (head >= 1.4 ? dt * 1.6 : 0)
        if (tail > 1.4) head = tail = 1.4
      }
      // where it lands
      let end = 0
      const y1 = surfaceY()
      for (let s = 0; s < 1.4; s += 0.015) { path(s, hit); if (hit.y < y1) { end = s; break } }
      const s0 = Math.min(tail, end), s1 = Math.min(head, end)
      const running = s1 - s0 > 0.02
      jet.visible = running
      const landed = running && s1 >= end - 0.001
      if (running) {
        const a = V(), b = V(), n = V(), side = V(0, 0, 1)
        const p = jet.geometry.getAttribute('position') as THREE.BufferAttribute
        for (let i = 0; i < N; i++) {
          const s = lerp(s0, s1, i / (N - 1))
          path(s, a)
          path(s + 0.01, b)
          n.subVectors(b, a).normalize().cross(side)
          const w = (0.05 + 0.1 * Math.sqrt(Math.max(flow, 0.1))) / Math.sqrt(1 + s * 3.4)
          for (let j = 0; j < RING; j++) {
            const f = (j / RING) * Math.PI * 2
            const k = c.calm ? w : w * (1 + 0.2 * Math.sin(f * 2 + s * 26 - t * 21) + 0.1 * Math.sin(f * 3 - s * 47 + t * 33))
            p.setXYZ(i * RING + j, a.x + n.x * Math.cos(f) * k, a.y + n.y * Math.cos(f) * k, a.z + Math.sin(f) * k * 1.15)
          }
        }
        p.needsUpdate = true
        jet.geometry.computeVertexNormals()
      }
      if (landed) amp = lerp(amp, 0.02 + flow * 0.035, Math.min(1, dt * 5))
      else amp *= Math.max(0, 1 - dt * 1.7)
      if (c.calm) amp = 0
      // the surface
      top.visible = out > 0.01
      top.position.y = y1
      vat.set(out)
      if (top.visible) {
        const p = top.geometry.getAttribute('position') as THREE.BufferAttribute
        const ix = clamp(hit.x - TANK.x, -1.2, 1.2), iz = PIVOT.z
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i), z = p.getZ(i)
          const d = Math.hypot(x - ix, z - iz)
          p.setY(i, amp * (Math.sin(d * 13 - t * 15) * Math.exp(-d * 1.3) + 0.35 * Math.sin(x * 7 + t * 5.3) * Math.sin(z * 6 - t * 4.1) - 1.2 * Math.exp(-d * d * 60)))
        }
        p.needsUpdate = true
        top.geometry.computeVertexNormals()
      }
      // drops
      let flying = false
      const m = new THREE.Matrix4()
      bits.forEach((b, i) => {
        if (landed && !c.calm && b.r === 0 && rnd() < flow * 0.16) {
          const a = rnd() * 6.3
          b.p.set(clamp(hit.x, TANK.x - 1.2, TANK.x + 1.2), y1, hit.z)
          b.v.set(Math.cos(a) * (0.3 + rnd() * 0.7), 1 + rnd() * 1.7, Math.sin(a) * (0.3 + rnd() * 0.6))
          b.r = 0.012 + rnd() * 0.022
        }
        if (b.r) {
          flying = true
          b.v.y -= 8.6 * dt
          b.p.addScaledVector(b.v, dt)
          b.p.x = clamp(b.p.x, TANK.x - 1.26, TANK.x + 1.26)
          b.p.z = clamp(b.p.z, -0.8, 0.8)
          if (b.p.y < y1 && b.v.y < 0) b.r = 0
        }
        m.makeScale(b.r, b.r * 1.15, b.r).setPosition(b.p)
        drops.setMatrixAt(i, m)
      })
      drops.instanceMatrix.needsUpdate = true
      // over the rim
      if (out > FULL) {
        over = clamp((out - FULL) / 5)
        wet.grow(0.2 + Math.sqrt(over) * 0.8)
        if (!spilt) {
          spilt = true
          sfx('agua', { vol: 0.5 })
          c.say(tr('It is running over the table. Stand the canteen up.', 'Já está escorrendo pela mesa. Ponha o cantil em pé.'))
          c.live(L === 'en' ? 'The tank is overflowing onto the table.' : 'A cuba transborda e molha a mesa.')
        }
      }
      ;(film.material as THREE.MeshStandardMaterial).opacity = lerp((film.material as THREE.MeshStandardMaterial).opacity, spilt && landed ? 0.3 : 0, Math.min(1, dt * 3))
      if (out > 0.05 && !ended) line()
      if (out > INSIDE + 0.1 && !passed) {
        passed = true
        c.ok()
        note({ f: 392, dur: 0.5, vol: 0.05, type: 'triangle' })
        c.write(L === 'en' ? 'It passed the red mark. An ordinary canteen would be empty by now.' : 'Passou do risco vermelho. Um cantil comum já estaria vazio.', 'mark')
        c.say(tr('Pour as much as you like. To stop, stand it up.', 'Despeje o quanto quiser. Para parar, ponha o cantil em pé.'))
        c.live(L === 'en' ? 'The water passed the 2.8 litre mark. The scale still reads 3.16 kilos.' : 'A água passou da marca de 2,8 litros. A balança continua em 3,16 quilos.')
      }
      if (angle === 0 && was === 0 && out > 0.05 && !held && tail >= head) {
        if (passed) finish()
        else if (wrote >= 0 && !shake) {
          c.say(tr('Any canteen could give that much. Go past the red mark.', 'Isso sai de qualquer cantil. Passe do risco vermelho.'))
          shake = 0
        }
      }
      return angle !== want || flow > 0 || tail < head || amp > 0.0015 || flying || shake > 0 || (passed && !ended && want === 0)
    },
  }
}

export const canteen: Trial = {
  id: '109',
  go: tr('Take the cork out', 'Tirar a rolha'),
  spots: [
    [1, tr('Cover', 'Capa'), tr('Thick cotton outside, a tin alloy inside. The United States Army used canteens like this one around 1899.', 'Algodão grosso por fora, liga de estanho por dentro. O Exército dos Estados Unidos usava cantis assim por volta de 1899.')],
    [3, tr('Cold side', 'Lado frio'), tr('It holds about 2.8 litres. The water inside is slightly blue-grey and always at 19 °C.', 'Lá dentro cabem uns 2,8 litros. A água é meio azul-acinzentada e fica sempre a 19 °C.')],
    [4, tr('Stand', 'Suporte'), tr('It has to be kept upright and tightly closed. The stand was moulded for it.', 'Precisa ficar em pé e bem fechado. O suporte foi moldado para ele.')],
  ],
  start,
  remain(data: { out: number }, L) {
    const v = tank(L, Math.min(data.out, FULL))
    v.o.scale.setScalar(0.4)
    const w = spill(7.4, 21, { color: '#0b2136', opacity: 0.45, roughness: 0.04, metalness: 0.2, envMapIntensity: 1.6 })
    w.grow(data.out > FULL ? 0.2 + Math.sqrt(clamp((data.out - FULL) / 5)) * 0.8 : 0.16)
    w.o.position.set(TANK.x - 0.1, 0.014, 0.5)
    return { o: v.o, mark: w.o }
  },
  close: (_d, L) => {
    return L === 'en'
      ? `<p>The water in the tank is for an okra plant. One of the doctors waters his with this canteen on Fridays, with permission.</p>`
      : `<p>A água da cuba vai para um pé de quiabo. Um dos doutores rega o dele com este cantil às sextas, com autorização.</p>`
  },
}
