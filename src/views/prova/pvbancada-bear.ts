// A teddy bear that may be SCP-1048 or a bear from a shop. The file says that no test tells one from the other, so neither
// do these: the seam is undone and there is cotton, the light goes out and nothing certain happens. The visitor decides,
// and the bear goes to security either way.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Lang } from '../../i18n'
import { tr } from '../../ui/room'
import { hush } from '../../audio/sound'
import { loop, sfx, type Layer } from '../../audio/samples'
import type { Act } from './pvbancada-stage'
import type { Ctx, Trial } from './pvbancada-kit'
import { OBJECTS } from '../bench/objects'
import { clamp, dice, dull, ease, lerp, mesh, part, surface, V } from './pvbancada-mat'

const SEAM = new THREE.CatmullRomCurve3([V(0, 0.3, -0.53), V(0, 0, -0.585), V(0, -0.3, -0.6), V(0, -0.56, -0.565)])
const CRAYONS = ['#c8321f', '#2f6fb4', '#e0a51c', '#3f8a4a']
const SAY: Record<Lang, Record<string, string>> = {
  en: {
    cotton: 'Under the seam there is <b>cotton</b>, and nothing else. The three bears SCP-1048 made have other things inside.', cottonLive: 'The seam is open. There is only cotton inside.',
    off: 'Turn the light off and wait', on: 'Turn the light on', dark: 'The light is off. The clock is ticking.', wait: '{n} seconds in the dark. The paper is <b>blank</b> and the bear is in the same place. The crayon rolled over to its foot, and that may have been the table.', wait1: 'One second in the dark. The paper is <b>blank</b> and the bear is in the same place. The crayon rolled over to its foot, and that may have been the table.',
    ask: 'Write down what it is:', toy: 'It is an ordinary teddy bear', him: 'It is SCP-1048, keeping still',
  },
  'pt-BR': {
    cotton: 'Embaixo da costura só tem <b>algodão</b>. Os três ursos que o SCP-1048 montou têm outras coisas dentro.', cottonLive: 'A costura está aberta. Dentro só tem algodão.',
    off: 'Apagar a luz e esperar', on: 'Acender a luz', dark: 'A luz está apagada. O relógio está andando.', wait: '{n} segundos no escuro. O papel está <b>em branco</b> e o urso está no mesmo lugar. O giz rolou até o pé dele, e pode ter sido a mesa.', wait1: 'Um segundo no escuro. O papel está <b>em branco</b> e o urso está no mesmo lugar. O giz rolou até o pé dele, e pode ter sido a mesa.',
    ask: 'Escreva o que ele é:', toy: 'É um urso de pelúcia comum', him: 'É o SCP-1048, bem quieto',
  },
}

function crayon(color: string): THREE.Group {
  const g = new THREE.Group()
  const wax = dull(color, 0.6)
  const paper = dull(`#${new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35).getHexString()}`, 0.95)
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.62, 24), paper), mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.74, 24), wax), mesh(new THREE.CylinderGeometry(0.026, 0.06, 0.12, 24), wax, 0, 0.43))
  for (const y of [-0.24, 0.24]) g.add(mesh(new THREE.CylinderGeometry(0.0715, 0.0715, 0.03, 24), dull('#22262b', 0.9), 0, y))
  g.rotation.z = Math.PI / 2
  return g
}
const cottonBall = (seed: number) => {
  const g = new THREE.SphereGeometry(1, 30, 20)
  const p = g.getAttribute('position'), v = V()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const n = Math.sin(v.x * 5 + seed) * Math.sin(v.y * 6 + seed * 2) * Math.sin(v.z * 5.5 + seed) * 0.22 + Math.sin(v.x * 13 + v.y * 11 + seed) * 0.05
    p.setXYZ(i, v.x * (1 + n), v.y * (1 + n), v.z * (1 + n))
  }
  g.computeVertexNormals()
  return g
}

function start(c: Ctx): Act {
  const { st, L } = c
  const T = SAY[L]
  const group = new THREE.Group()
  const bear = c.model()
  bear.position.set(0, 1.17, 0)
  bear.rotation.y = Math.PI
  group.add(bear)
  const threads = part(bear, 'threads', (m) => m.geometry.type === 'TubeGeometry').slice(-10)
  const [line, ...stitches] = threads
  // the tufts by the seam lie flat where it is open
  const m4 = new THREE.Matrix4(), v3 = V()
  const near: { f: THREE.InstancedMesh; i: number; m: THREE.Matrix4; x: number; y: number }[] = []
  bear.traverse((o) => {
    const f = o as THREE.InstancedMesh
    if (!f.isInstancedMesh) return
    for (let i = 0; i < f.count; i++) {
      f.getMatrixAt(i, m4)
      v3.setFromMatrixPosition(m4)
      if (Math.abs(v3.x) < 0.3 && v3.z < -0.32 && v3.y > -0.66 && v3.y < 0.4) near.push({ f, i, m: m4.clone(), x: v3.x, y: v3.y })
    }
  })
  const flock = new THREE.MeshStandardMaterial({ color: '#fbf8ef', roughness: 1 })
  const r = dice(48)
  const puffs = Array.from({ length: 34 }, (_, i) => {
    const o = mesh(cottonBall(i), flock)
    o.visible = false
    bear.add(o)
    return { o, t: (i + 0.5) / 34, x: (r() - 0.5) * 1.1, s: 0.75 + r() * 0.5 }
  })
  const cloth = dull('#7c5228', 1)
  const lips = [-1, 1].map((side) => {
    const o = mesh(new THREE.BufferGeometry(), cloth)
    bear.add(o)
    return { o, side }
  })
  const loose = mesh(new THREE.BufferGeometry(), dull('#2a1a12', 0.75))
  group.add(loose)

  type Step = 'seam' | 'turn' | 'crayon' | 'ready' | 'dark' | 'say' | 'over'
  let step: Step = 'seam'
  let prog = 0, shown = -1, held = false, t = 0, since = 0, clock: Layer | null = null, rolled = 0
  const end = V()
  const width = (k: number) => 0.21 * Math.sqrt(clamp(k / 0.16)) * ease(clamp((prog - k) / 0.3))
  const seam = (k: number) => bear.localToWorld(SEAM.getPointAt(clamp(k)))
  const idle = () => seam(prog).add(V(0.17, -0.24, 0.12))
  const tube = (pts: THREE.Vector3[], rad: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, rad, 8)
  const open = () => {
    if (Math.abs(prog - shown) < 0.002) return
    shown = prog
    stitches.forEach((s, i) => { s.visible = prog < (i + 0.6) / 9 })
    line.visible = prog < 0.02
    for (const { o, side } of lips) {
      o.geometry.dispose()
      o.geometry = tube(Array.from({ length: 16 }, (_, i) => SEAM.getPointAt(i / 15).add(V(side * (width(i / 15) + 0.012), 0, -0.035 + width(i / 15) * 0.16))), 0.024)
    }
    for (const p of puffs) {
      const w = width(p.t)
      p.o.visible = w > 0.03
      p.o.position.copy(SEAM.getPointAt(p.t)).add(V(p.x * w, 0, -0.02 - w * 0.22))
      p.o.scale.setScalar(Math.max(0.001, w * 0.62 * p.s))
    }
    for (const n of near) n.f.setMatrixAt(n.i, Math.abs(n.x) < width((0.3 - n.y) / 0.86) + 0.05 && prog > 0.02 ? m4.makeScale(0, 0, 0) : n.m)
    for (const f of new Set(near.map((n) => n.f))) f.instanceMatrix.needsUpdate = true
  }
  const pull = (k: number) => {
    const was = Math.floor(prog * 9)
    prog = Math.max(prog, clamp(k))
    if (Math.floor(prog * 9) > was) sfx('tecido', { vol: 0.16, rate: 1.5 })
    if (prog < 0.985) return
    prog = 1
    held = false
    step = 'turn'
    t = 0
    c.ok()
    c.write(T.cotton)
    c.live(T.cottonLive)
  }

  // paper and crayons
  const desk = new THREE.Group()
  desk.visible = false
  group.add(desk)
  const paper = mesh(new THREE.BoxGeometry(1.5, 0.012, 1.02), dull('#fffdf6', 0.95), -0.15, 0.012, 1.1)
  paper.rotation.y = 0.07
  const box = new THREE.Group()
  box.position.set(1.42, 0, 0.72)
  box.rotation.y = -0.35
  box.add(mesh(new RoundedBoxGeometry(0.86, 0.16, 0.72, 3, 0.03), dull('#e8c04a', 0.8), 0, 0.08))
  CRAYONS.slice(1).forEach((k, i) => {
    const y = crayon(k)
    y.position.set(0, 0.22, -0.1 + i * 0.17)
    box.add(y)
  })
  desk.add(paper, box)
  const pen = new THREE.Group(), body = crayon(CRAYONS[0])
  pen.add(body)
  desk.add(pen)
  const HOME = V(1.32, 0.25, 0.5)
  const pos = HOME.clone()
  const grab = { x: 0, y: 0 }
  const onPaper = (p: THREE.Vector3) => Math.abs(p.x - paper.position.x) < 0.85 && Math.abs(p.z - paper.position.z) < 0.6
  const laid = () => {
    held = false
    step = 'ready'
    pos.y = 0.09
    sfx('caneta', { vol: 0.2 })
    c.ok()
    c.say(tr('Turn the light off and leave the bear to it.', 'Apague a luz e deixe o urso à vontade.'), tr('Enter turns the light off.', 'Enter apaga a luz.'))
    c.ask(`<button type="button" class="bc-b" data-lamp>${T.off}</button>`, (el) => { el.querySelector('button')!.onclick = dark })
  }
  const dark = () => {
    if (step !== 'ready') return
    step = 'dark'
    since = performance.now()
    sfx('botao', { vol: 0.5 })
    st.lamp(false)
    clock = loop('relogio', 0.25)
    c.live(T.dark)
    c.say(tr('Stay as long as you like.', 'Fique o tempo que quiser.'), tr('Enter turns the light on.', 'Enter acende a luz.'))
    c.ask(`<button type="button" class="bc-b" data-lamp>${T.on}</button>`, (el) => {
      const b = el.querySelector('button')!
      b.onclick = light
      b.focus({ preventScroll: true })
    })
  }
  const light = () => {
    if (step !== 'dark') return
    step = 'say'
    const n = Math.max(1, Math.round((performance.now() - since) / 1000))
    rolled = 1
    sfx('botao', { vol: 0.5 })
    clock?.stop(0.2)
    clock = null
    st.lamp(true)
    c.ok()
    const text = n === 1 ? T.wait1 : T.wait.replace('{n}', String(n))
    c.write(text)
    c.live(text.replace(/<\/?b>/g, ''))
    c.say(tr('So, what is it?', 'Então, o que ele é?'), tr('The answers are on the sheet.', 'As respostas estão na folha.'))
    c.ask(`<p class="bc-or">${T.ask}</p><div class="bc-ch"><button type="button" data-v="toy">${T.toy}</button><button type="button" data-v="him">${T.him}</button></div>`, (el) => {
      el.querySelectorAll<HTMLButtonElement>('[data-v]').forEach((b) => (b.onclick = () => {
        step = 'over'
        c.ask('')
        sfx('caneta', { vol: 0.5 })
        c.write(`<q class="bc-hw">${b.textContent}.</q>`)
        c.end({ v: b.dataset.v })
      }))
      el.querySelector('button')!.focus({ preventScroll: true })
    })
  }

  c.say(tr('Pull the loose thread down.', 'Puxe a linha solta para baixo.'), tr('Enter or the down arrow undoes the seam.', 'Enter ou a seta para baixo desfaz a costura.'))
  const act: Act = {
    group,
    frame: { at: [0, 1.12, 0.1], w: 2.7, h: 2.75, pitch: 0.12, yaw: 0.1 },
    hover(h) {
      if (!h) return
      if (step === 'seam') return st.gap(h, end) < 60 ? 'grab' : undefined
      if (step === 'crayon') return st.gap(h, pos) < st.unit(pos) * 0.45 ? 'grab' : undefined
    },
    down(h) {
      if (step === 'seam') held = st.gap(h, end) < Math.max(60, st.unit(end) * 0.4) || st.gap(h, seam(prog)) < 50
      else if (step === 'crayon' && st.gap(h, pos) < Math.max(56, st.unit(pos) * 0.5)) {
        held = true
        const q = st.px(pos)
        grab.x = q.x - h.x
        grab.y = q.y - h.y
      }
      return held
    },
    move(h) {
      if (!held) return
      if (step === 'seam') {
        end.copy(st.upright(h, 0.78))
        const a = st.px(seam(0)), b = st.px(seam(1))
        pull((h.y - a.y - 26) / (b.y - a.y))
      } else if (step === 'crayon') {
        const p = st.level({ x: h.x + grab.x, y: h.y + grab.y }, 0.25)
        pos.set(clamp(p.x, -2.2, 2.4), 0.25, clamp(p.z, 0.3, 1.8))
      }
    },
    up() {
      if (held && step === 'crayon' && onPaper(pos)) laid()
      held = false
    },
    key(k) {
      const go = k === 'Enter' || k === ' '
      if (step === 'seam' && (go || k === 'ArrowDown')) { pull(prog + 0.34); return true }
      if (!go) return false
      if (step === 'crayon') { pos.set(-0.1, 0.25, 1.1); laid(); return true }
      if (step === 'ready') { dark(); return true }
      if (step === 'dark') { light(); return true }
      return false
    },
    tick(dt) {
      let more = held
      t += dt
      if (step === 'turn') {
        more = true
        const k = c.calm ? (t > 1.4 ? 1 : 0) : ease(clamp((t - 1.5) / 1.1))
        bear.rotation.y = Math.PI * (1 - k)
        bear.position.z = lerp(0, -1.05, k)
        if (k >= 1) {
          step = 'crayon'
          desk.visible = true
          sfx('papel', { vol: 0.3 })
          act.frame = { at: [0.2, 0.98, 0.1], w: 4, h: 3.25, pitch: 0.36 }
          st.aim(act.frame)
          c.say(tr('Put a crayon on the paper.', 'Ponha um giz no papel.'), tr('Enter puts the crayon on the paper.', 'Enter põe o giz no papel.'))
        }
      }
      bear.updateMatrixWorld()
      open()
      loose.visible = step === 'seam'
      if (step === 'seam') {
        if (!held) {
          const p = idle()
          if (end.lengthSq() === 0) end.copy(p)
          if (end.distanceTo(p) > 0.004) { end.lerp(p, c.calm ? 1 : Math.min(1, dt * 7)); more = true }
        }
        const a = seam(prog).add(V(0, 0, 0.05))
        const mid = a.clone().lerp(end, 0.5).add(V(held ? 0.01 : 0.07, -0.05, 0.05))
        loose.geometry.dispose()
        loose.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, mid, end.clone()]), 20, 0.014, 8)
      }
      if (step === 'crayon' && !held && !onPaper(pos) && pos.distanceTo(HOME) > 0.01) { pos.lerp(HOME, c.calm ? 1 : Math.min(1, dt * 9)); more = true }
      pen.position.copy(pos)
      pen.rotation.y = pos.distanceTo(HOME) < 0.3 ? -0.35 : 0.25
      if (rolled) { pen.position.set(-0.3, 0.075, 0.18); pen.rotation.y = -0.12; body.rotation.x = 2 }
      return more
    },
    stop() {
      clock?.stop(0.1)
      st.lamp(true)
      hush({ f: 300, dur: 0.05, vol: 0.02 })
    },
  }
  return act
}

export const teddy: Trial = {
  id: '1048',
  go: tr('Turn it over and undo the seam', 'Virar de costas e abrir a costura'),
  spots: [
    [2, tr('Paw', 'Pata'), tr('SCP-1048 can draw. Twice it made pictures for the cleaning staff, like a small child’s.', 'O SCP-1048 sabe desenhar. Duas vezes fez desenhos para a equipe da limpeza, como os de uma criança pequena.')],
    [3, tr('Mouth', 'Boca'), tr('It does not speak. It nods and shakes its head, and pays no attention when asked where it came from.', 'Não fala. Diz sim e não com a cabeça, e não dá atenção quando perguntam de onde veio.')],
    [4, tr('Back seam', 'Costura das costas'), tr('It built at least three other bears. Nobody knows where it is, but they believe it is still in Site-24.', 'Ele montou pelo menos outros três ursos. Ninguém sabe onde está, mas acham que continua no Sítio-24.')],
  ],
  start,
  remain(d: { v: 'toy' | 'him' }, L) {
    const o = new THREE.Group()
    const b = OBJECTS.find((x) => x.id === '1048')!.build()
    b.scale.setScalar(0.4)
    b.position.set(0, 0.47, 0)
    const bag = mesh(new RoundedBoxGeometry(0.98, 1.16, 0.62, 5, 0.1), new THREE.MeshStandardMaterial({ color: '#dfeaf0', roughness: 0.12, transparent: true, opacity: 0.24, depthWrite: false }), 0, 0.58)
    bag.castShadow = false
    const tag = mesh(new THREE.PlaneGeometry(0.62, 0.3), new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide, map: surface(512, 248, (g) => {
      g.fillStyle = '#fffdf6'
      g.fillRect(0, 0, 512, 248)
      g.strokeStyle = '#b3261a'
      g.lineWidth = 14
      g.strokeRect(7, 7, 498, 234)
      g.fillStyle = '#1b3f8c'
      g.textAlign = 'center'
      g.font = '700 74px "Segoe Print", "Patrick Hand", "Bradley Hand", Fredoka, cursive'
      g.fillText(L === 'en' ? (d.v === 'toy' ? 'ordinary' : 'SCP-1048') : d.v === 'toy' ? 'comum' : 'SCP-1048', 256, 150, 450)
    }) }), 0.04, 1.18, 0.24)
    tag.rotation.set(-0.12, 0, -0.06)
    o.add(b, bag, mesh(new RoundedBoxGeometry(0.98, 0.1, 0.12, 3, 0.03), dull('#b3261a', 0.6), 0, 1.17), tag)
    return { o }
  },
  close: (d: { v: 'toy' | 'him' }, L) => L === 'en'
    ? `<p>The researchers of the file tested it too and found nothing that an ordinary teddy bear does not have.</p><p>${d.v === 'toy' ? 'Your word is not enough, though.' : 'Your word cannot prove it either.'} At Site-24 teddy bears are forbidden, and security has to be told of anything that looks like one. Somebody is on the way to fetch this one.</p>`
    : `<p>Os pesquisadores da ficha também fizeram testes e não acharam nada que um urso de pelúcia comum não tenha.</p><p>${d.v === 'toy' ? 'Só que a sua palavra não basta.' : 'A sua palavra também não prova.'} No Sítio-24, urso de pelúcia é proibido, e a segurança tem de ser avisada de tudo que se pareça com um. Já vêm buscar este.</p>`,
}
