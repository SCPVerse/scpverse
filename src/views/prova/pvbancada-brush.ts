// SCP-063, a toothbrush whose bristles erase whatever is dead or was never alive. Under them go steel bolts, the plate that
// holds them and, if the visitor strays, the linoleum of the bench. Then the visitor's gloved hand: the glove goes, the hand stays.
import * as THREE from 'three'
import { tr } from '../../ui/room'
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import type { Act } from './pvbancada-stage'
import type { Ctx, Trial } from './pvbancada-kit'
import { brushed, canvas, clamp, lerp, mesh, steel, V, wood } from './pvbancada-mat'
import { hand, type Palm } from './pvbancada-hand'

const PLATE = { w: 3.6, d: 1.9, y: 0.46, z: -0.15, thick: 0.13 }
const PX = 250
const BOLTS: [number, number][] = [[-1.25, -0.42], [-0.42, 0.12], [0.42, -0.42], [1.25, 0.12]]
const TABLE = { x: -4, z: -2.6, w: 8, d: 5.4, px: 128 }
const YAW = Math.PI - 0.62
const S = 0.8
/** Half the head of the brush, in the world. */
const HEAD: [number, number] = [0.33, 0.18]

/** The steel plate: a pile of thin sheets, all pierced by the same mask, so that a hole shows its depth. */
function plate(mask: HTMLCanvasElement): { o: THREE.Group; t: THREE.CanvasTexture; mat: THREE.MeshStandardMaterial } {
  const o = new THREE.Group()
  const t = new THREE.CanvasTexture(mask)
  t.anisotropy = 8
  const face = new THREE.MeshStandardMaterial({ map: brushed(), metalness: 1, roughness: 0.42, alphaMap: t, alphaTest: 0.5 })
  const cut = new THREE.MeshStandardMaterial({ color: '#5d676d', metalness: 0.9, roughness: 0.3, alphaMap: t, alphaTest: 0.5, side: THREE.DoubleSide })
  const g = new THREE.PlaneGeometry(PLATE.w, PLATE.d).rotateX(-Math.PI / 2)
  for (let i = 0; i < 12; i++) {
    const m = mesh(g, i ? cut : face, 0, -i * (PLATE.thick / 11))
    m.castShadow = i === 0 || i === 11
    m.receiveShadow = i === 0
    o.add(m)
  }
  return { o, t, mat: face }
}
const bolt = (m: THREE.Material) => {
  const g = new THREE.Group()
  g.add(mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.035, 36), m, 0, 0.018), mesh(new THREE.CylinderGeometry(0.155, 0.16, 0.15, 6), m, 0, 0.11), mesh(new THREE.CylinderGeometry(0.115, 0.15, 0.02, 30), m, 0, 0.19))
  return g
}
const blank = (w: number, h: number, fill: string) => {
  const s = canvas(w, h, false)
  s.c.fillStyle = fill
  s.c.fillRect(0, 0, w, h)
  return s
}
/** The groove in the bench: under the linoleum there is wood. */
function groove(mask: HTMLCanvasElement): { o: THREE.Mesh; t: THREE.CanvasTexture } {
  const t = new THREE.CanvasTexture(mask)
  t.anisotropy = 8
  const m = wood(30, 46)
  Object.assign(m, { alphaMap: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  m.map!.wrapS = m.map!.wrapT = THREE.RepeatWrapping
  m.map!.repeat.set(3, 2)
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <alphamap_fragment>', `float in0 = texture2D( alphaMap, vAlphaMapUv ).g;
      float wall = min( texture2D( alphaMap, vAlphaMapUv + vec2( -0.006, 0.010 ) ).g, texture2D( alphaMap, vAlphaMapUv + vec2( -0.003, 0.005 ) ).g );
      diffuseColor.a *= smoothstep( 0.4, 0.6, in0 ); diffuseColor.rgb *= mix( 0.16, 0.8, smoothstep( 0.3, 0.7, wall ) );`)
  }
  const o = new THREE.Mesh(new THREE.PlaneGeometry(TABLE.w, TABLE.d).rotateX(-Math.PI / 2), m)
  o.position.set(TABLE.x + TABLE.w / 2, 0.006, TABLE.z + TABLE.d / 2)
  o.receiveShadow = true
  o.renderOrder = 1
  return { o, t }
}

/** Points of the fingers laid bare that settle the matter. */
const ENOUGH = 9

interface Data { plate: HTMLCanvasElement; table: HTMLCanvasElement; left: boolean[]; cut: boolean }

function start(c: Ctx): Act {
  const { st, L } = c
  const group = new THREE.Group()
  const hole = blank(PLATE.w * PX, PLATE.d * PX, '#fff')
  const pl = plate(hole.c.canvas)
  const work = new THREE.Group()
  work.position.set(0, 0, PLATE.z)
  pl.o.position.y = PLATE.y
  const block = wood(26, 34)
  for (const x of [-1.62, 1.62]) work.add(mesh(new THREE.BoxGeometry(0.34, PLATE.y - PLATE.thick, 1.9), block, x, (PLATE.y - PLATE.thick) / 2))
  work.add(pl.o)
  const iron = steel('#c3b68e', 0.36)
  iron.onBeforeCompile = (s) => {
    // a bolt goes where the plate goes
    s.uniforms.uGone = { value: pl.t }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPl;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvec4 wp = modelMatrix * vec4( position, 1.0 ); vPl = vec2( wp.x / ${PLATE.w.toFixed(2)} + 0.5, 0.5 - ( wp.z - ${PLATE.z.toFixed(2)} ) / ${PLATE.d.toFixed(2)} );`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uGone; varying vec2 vPl;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif ( texture2D( uGone, vPl ).g < 0.5 ) discard;')
  }
  const bolts = BOLTS.map(([x, z], i) => {
    const b = bolt(iron)
    b.position.set(x, PLATE.y, z)
    b.rotation.y = i * 0.7
    work.add(b)
    return { o: b, x, z: z + PLATE.z, gone: false, fell: false }
  })
  group.add(work)
  const lin = blank(TABLE.w * TABLE.px, TABLE.d * TABLE.px, '#000')
  const gr = groove(lin.c.canvas)
  group.add(gr.o)
  // the brush, bristles down, its handle towards the right hand
  const brush = new THREE.Group()
  const model = c.model()
  model.children[0].rotation.x = Math.PI
  model.scale.setScalar(S)
  model.position.set(-1.56 * S, 0.54 * S, 0)
  brush.add(model)
  brush.rotation.set(0, YAW, -0.14, 'YXZ')
  brush.position.set(1.05, 0.3, 1.5)
  group.add(brush)

  const at = V(1.05, 0, 1.5)
  let last: THREE.Vector3 | null = null
  let grab: THREE.Vector3 | null = null
  let fin: Palm | null = null
  let inHand = 0, down = false, cut = false, done = false, asked = false, quiet = 0, walk: THREE.Vector3[] = []
  let landed = 0
  const over = (x: number, z: number) => work.visible && Math.abs(x) < PLATE.w / 2 + HEAD[0] && Math.abs(z - PLATE.z) < PLATE.d / 2 + HEAD[0]
  const floor = (x: number, z: number) => {
    if (fin) return Math.max(0, ...[-0.2, 0, 0.2].map((d) => fin!.top(x + d, z)))
    return over(x, z) ? PLATE.y : 0
  }
  const stamp = (g: CanvasRenderingContext2D, x: number, y: number, px: number, fill: string) => {
    g.save()
    g.translate(x, y)
    g.rotate(Math.PI - YAW)
    g.fillStyle = fill
    g.beginPath()
    g.roundRect(-HEAD[0] * px, -HEAD[1] * px, HEAD[0] * 2 * px, HEAD[1] * 2 * px, 0.07 * px)
    g.fill()
    g.restore()
  }
  const rub = (x: number, z: number) => {
    let ate = false
    if (fin) ate = fin.rub(x, z, (g, a, b, px) => stamp(g, a, b, px, '#000'))
    else if (over(x, z)) {
      stamp(hole.c, (x / PLATE.w + 0.5) * PLATE.w * PX, ((z - PLATE.z) / PLATE.d + 0.5) * PLATE.d * PX, PX, '#000')
      pl.t.needsUpdate = true
      ate = true
      for (const b of bolts) {
        if (b.gone || b.fell) continue
        const d = hole.c.getImageData((b.x / PLATE.w + 0.5) * PLATE.w * PX - 40, ((b.z - PLATE.z) / PLATE.d + 0.5) * PLATE.d * PX - 40, 80, 80).data
        let n = 0
        for (let i = 0; i < d.length; i += 16) if (d[i] < 128) n++
        if (n > (d.length / 16) * 0.86) lose(b)
      }
    }
    if (!ate) {
      stamp(lin.c, (x - TABLE.x) * TABLE.px, (z - TABLE.z) * TABLE.px, TABLE.px, '#fff')
      gr.t.needsUpdate = true
      if (!cut) {
        cut = true
        c.write(L === 'en' ? 'The bench has a groove in it now.' : 'A bancada ganhou um sulco.', 'cut')
      }
      ate = true
    }
    if (ate && quiet <= 0) {
      quiet = 0.11
      hush({ f: 2600, to: 1500, q: 0.8, dur: 0.12, vol: 0.05 })
    }
  }
  const lose = (b: (typeof bolts)[number]) => {
    b.gone = true
    b.o.visible = false
    c.ok()
    note({ f: 1240, to: 310, dur: 0.28, vol: 0.05 })
    const n = bolts.filter((x) => x.gone).length
    const en = ['', 'One steel bolt is gone.', 'Two steel bolts are gone.', 'Three steel bolts are gone.', 'All four steel bolts are gone.'][n]
    const pt = ['', 'Um parafuso de aço sumiu.', 'Dois parafusos de aço sumiram.', 'Três parafusos de aço sumiram.', 'Os quatro parafusos de aço sumiram.'][n]
    c.write(L === 'en' ? `<b>${en}</b> No filings and no dust on the plate, only the path of the bristles.` : `<b>${pt}</b> Na chapa não há limalha nem pó, só o caminho das cerdas.`, 'bolts')
    c.live(L === 'en' ? en : pt)
    if (!asked) dare()
  }
  const dare = () => {
    asked = true
    c.say(tr('It erases steel. What about you?', 'Ela apaga aço. E você?'), tr('Arrows move the brush, or go on to the button on the sheet.', 'As setas levam a escova, ou siga até o botão na folha.'))
    c.ask(`<button type="button" class="bc-b">${L === 'en' ? 'Lay my hand on the table' : 'Pôr minha mão na mesa'}</button>`, (el) => { el.querySelector('button')!.onclick = lay })
  }
  /** What is no longer joined to either block of wood falls. */
  const falls: { o: THREE.Group; to: number; v: number }[] = []
  const loose = () => {
    const W = 72, H = 38
    const src = hole.c.canvas
    const small = canvas(W, H, false)
    small.c.drawImage(src, 0, 0, W, H)
    const d = small.c.getImageData(0, 0, W, H).data
    const seen = new Uint8Array(W * H)
    for (let s0 = 0; s0 < W * H; s0++) {
      if (seen[s0] || d[s0 * 4] < 128) continue
      const cells = [s0]
      let held = false
      seen[s0] = 1
      for (let i = 0; i < cells.length; i++) {
        const x = cells[i] % W, y = (cells[i] / W) | 0
        if (x < 6 || x > W - 7) held = true
        for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
          const n = b * W + a
          if (a < 0 || b < 0 || a >= W || b >= H || seen[n] || d[n * 4] < 128) continue
          seen[n] = 1
          cells.push(n)
        }
      }
      if (held) continue
      // its own mask: the cells of the piece, a little wider, over what is left of the plate
      const m = blank(src.width, src.height, '#000')
      const k = src.width / W, j = src.height / H
      m.c.fillStyle = '#fff'
      for (const q of cells) m.c.fillRect((q % W) * k - k, ((q / W) | 0) * j - j, k * 3, j * 3)
      const shape = blank(src.width, src.height, '#000')
      shape.c.drawImage(m.c.canvas, 0, 0)
      m.c.globalCompositeOperation = 'multiply'
      m.c.drawImage(src, 0, 0)
      hole.c.globalCompositeOperation = 'difference'
      hole.c.drawImage(m.c.canvas, 0, 0)
      hole.c.globalCompositeOperation = 'source-over'
      if (cells.length < 5) continue
      const piece = plate(m.c.canvas).o
      piece.position.set(0, PLATE.y, 0)
      for (const b of bolts) {
        const cell = Math.floor(((b.z - PLATE.z) / PLATE.d + 0.5) * H) * W + Math.floor((b.x / PLATE.w + 0.5) * W)
        if (b.gone || !cells.includes(cell)) continue
        const w = bolt(steel('#c3b68e', 0.36))
        w.position.set(b.x, 0, b.z - PLATE.z)
        w.rotation.y = b.o.rotation.y
        piece.add(w)
        b.o.visible = false
        b.fell = true
      }
      work.add(piece)
      falls.push({ o: piece, to: PLATE.thick + 0.01, v: 0 })
      sfx('metal', { vol: 0.4, at: 0.22 })
    }
    pl.t.needsUpdate = true
    if (falls.length && !asked) dare()
  }
  /** The hand comes in from the visitor's side of the table. */
  const lay = () => {
    if (fin) return
    c.ask('')
    work.visible = false
    fin = hand()
    fin.o.position.z = 2.4
    group.add(fin.o)
    landed = c.calm ? 1 : 0
    if (c.calm) fin.o.position.z = 0
    at.set(1.45, 0, -0.35)
    sfx('tecido', { vol: 0.35 })
    act.frame = { at: [0.12, 0.3, 0.42], w: 4, h: 2.75, pitch: 0.78 }
    st.aim(act.frame)
    c.say(tr('That is your hand, in a rubber glove. Pass the bristles over the fingers.', 'É a sua mão, de luva de borracha. Passe as cerdas nos dedos.'), tr('Enter passes the bristles over the fingers.', 'Enter passa as cerdas nos dedos.'))
    c.live(L === 'en' ? 'Your left hand is on the table, palm up, in a rubber glove.' : 'Sua mão esquerda está na mesa, com a palma para cima e luva de borracha.')
    st.gl.domElement.focus({ preventScroll: true })
  }
  const finish = () => {
    if (done) return
    done = true
    note({ f: 660, dur: 0.5, vol: 0.05, type: 'triangle' })
    c.write(L === 'en' ? '<b>The glove is gone</b> where the bristles passed. The skin underneath has no scratch.' : '<b>A luva sumiu</b> por onde as cerdas passaram. A pele que estava embaixo não tem um arranhão.')
    c.live(L === 'en' ? 'The glove is gone and your hand is whole.' : 'A luva sumiu e a sua mão está inteira.')
    c.say(tr('Your hand is still there.', 'Sua mão continua aí.'))
    // the brush is put aside, so that the hand can be seen
    grab = null
    walk = [V(1.75, 1, -0.55)]
    const data: Data = { plate: hole.c.canvas, table: lin.c.canvas, left: bolts.map((b) => !b.gone && !b.fell), cut }
    c.end(data)
  }
  c.say(tr('Pass the bristles over the bolts.', 'Passe as cerdas nos parafusos.'), tr('Arrows move the brush. Enter passes it over the next bolt.', 'As setas levam a escova. Enter passa no próximo parafuso.'))
  const act: Act = {
    group,
    frame: { at: [0.15, 0.4, 0.35], w: 4.7, h: 2.9, pitch: 0.66 },
    hover: () => (grab ? 'grabbing' : 'grab'),
    down(h) {
      if (done) return false
      walk = []
      const p = st.level(h, fin ? 0.5 : PLATE.y)
      grab = at.clone().sub(p).setY(0)
      down = true
      last = at.clone()
      return true
    },
    move(h) {
      if (!grab) return
      const p = st.level(h, fin ? 0.5 : PLATE.y).add(grab)
      const lim = fin ? [-1.7, 1.8, -1, 1.7] : [-2.5, 2.5, -1.7, 1.9]
      at.set(clamp(p.x, lim[0], lim[1]), 0, clamp(p.z, lim[2], lim[3]))
    },
    up() {
      grab = null
      down = false
      last = null
      if (!fin) loose()
      if (fin && !done && fin.bare() >= ENOUGH) finish()
    },
    key(k) {
      if (done || walk.length) return false
      const d = { ArrowLeft: [-0.22, 0], ArrowRight: [0.22, 0], ArrowUp: [0, -0.22], ArrowDown: [0, 0.22] }[k]
      if (d) walk = [V(clamp(at.x + d[0], -2.4, 2.4), 0, clamp(at.z + d[1], -1.6, 1.8))]
      else if (k === 'Enter' || k === ' ') {
        if (fin) walk = [V(0.75, 1, 0.05), V(-0.95, 0, -0.35), V(0.6, 0, 0.2), V(-0.8, 0, 0.1)]
        else {
          const b = bolts.find((x) => !x.gone && !x.fell)
          if (!b) return false
          walk = [V(b.x + 0.3, 1, b.z + 0.1), V(b.x - 0.3, 0, b.z - 0.12), V(b.x + 0.3, 0, b.z + 0.12)]
        }
      } else return false
      last = null
      return true
    },
    tick(dt) {
      quiet -= dt
      if (walk.length) {
        const w = walk[0]
        const flat = V(w.x, 0, w.z)
        const step = dt * (w.y ? 6 : 2.4)
        const gap = at.distanceTo(flat)
        down = !w.y
        if (!last && down) last = at.clone()
        if (gap <= step || c.calm) { at.copy(flat); walk.shift() } else at.lerp(flat, step / gap)
      }
      if (c.calm) inHand = down ? 1 : 0
      const press = down && inHand > 0.6
      if (!c.calm) inHand = clamp(inHand + (down ? dt * 9 : -dt * 5))
      if (press && last) {
        const gap = last.distanceTo(at)
        const n = Math.max(1, Math.ceil(gap / 0.04))
        for (let i = 1; i <= n; i++) rub(lerp(last.x, at.x, i / n), lerp(last.z, at.z, i / n))
        last.copy(at)
        if (fin && !done && !grab && !walk.length && fin.bare() >= ENOUGH) { finish(); down = false }
      }
      if (!walk.length && !grab && down && inHand >= 1) { down = false; last = null; if (!fin) loose() }
      let falling = false
      for (const f of falls) {
        if (f.o.position.y <= f.to) continue
        falling = true
        f.v += dt * 9
        f.o.position.y = c.calm ? f.to : Math.max(f.to, f.o.position.y - f.v * dt)
      }
      const y = floor(at.x, at.z) + (1 - inHand) * 0.17 + 0.005
      brush.position.set(at.x, brush.position.y + (y - brush.position.y) * (c.calm ? 1 : Math.min(1, dt * 20)), at.z)
      if (fin && landed < 1) {
        landed = Math.min(1, landed + dt / 0.7)
        const k = 1 - (1 - landed) ** 3
        fin.o.position.z = (1 - k) * 2.4
      }
      return falling || down || walk.length > 0 || Math.abs(y - brush.position.y) > 0.002 || inHand > 0 || (!!fin && landed < 1)
    },
  }
  return act
}

export const toothbrush: Trial = {
  id: '063',
  go: tr('Pick it up by the handle', 'Pegar pelo cabo'),
  spots: [
    [0, tr('Lettering', 'Letreiro'), tr('It says it is the best in the world, with a letter missing: “TothBrush”.', 'Diz, em inglês, que é a melhor escova do mundo. Falta uma letra: “TothBrush”.')],
    [2, tr('Handle', 'Cabo'), tr('Somebody has to use it at least once a day. Otherwise whatever is within 60 cm warps and turns to dust.', 'Alguém precisa usar a escova pelo menos uma vez por dia. Se não, o que estiver a até 60 cm dela entorta e vira pó.')],
    [3, tr('Underside', 'Verso'), tr('Common plastic, says the laboratory. It was found on a thief in St. Petersburg, who opened safes with it.', 'Plástico comum, diz o laboratório. Estava com um ladrão de São Petersburgo, que abria cofres com ela.')],
  ],
  start,
  remain(d: Data) {
    const o = new THREE.Group()
    const p = plate(d.plate)
    p.o.scale.setScalar(0.34)
    p.o.rotation.x = 1.05
    p.o.position.set(0, 0.42, 0)
    const m = steel('#c3b68e', 0.36)
    BOLTS.forEach(([x, z], i) => { if (d.left[i]) { const b = bolt(m); b.position.set(x, 0, z); p.o.add(b) } })
    o.add(p.o, mesh(new THREE.BoxGeometry(1.1, 0.3, 0.3), wood(26, 34), 0, 0.15, -0.22))
    return { o, mark: d.cut ? groove(d.table).o : undefined }
  },
  close: (_d, L) =>
    L === 'en'
      ? '<p>The file says the bristles erase what is dead or was never alive. Your hand is neither.</p><p>The brush goes back to the bathroom of one of the doctors, at Site-19. He has to brush his teeth with it today.</p>'
      : '<p>Segundo a ficha, as cerdas apagam o que está morto ou nunca viveu. A sua mão está viva.</p><p>A escova volta para o banheiro de um dos doutores, no Sítio-19. Ele precisa escovar os dentes com ela hoje.</p>',
}
