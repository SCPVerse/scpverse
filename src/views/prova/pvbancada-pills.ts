// SCP-500, a plastic can with 47 red pills, each of which cures everything a person has. Nobody below level 4 opens it. The
// visitor may ask, and the answer is no. What is left is to look after them: the can is laid down, the pills roll to its
// side, and they are gone over by finger through the plastic. The number is the visitor's own.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { tr } from '../../ui/room'
import { denySound, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import type { Act } from './pvbancada-stage'
import type { Ctx, Trial } from './pvbancada-kit'
import { dull, ease, lerp, mesh, part, surface, V } from './pvbancada-mat'
import { Pills, N } from './pvbancada-pile'

const RED = new THREE.Color('#c4170f'), PALE = new THREE.Color('#f2b9a6')
const WHY = {
  en: [['I have a hangover', 'Denied. That excuse has already cost the Foundation one pill, stolen by a D-class.'], ['It is for my first-aid kit', 'Denied. Dr. Gibbons asked for two pills with the same reason and got none.'], ['I have a headache', 'Denied. Below level 3, you may not even hold the can.']],
  'pt-BR': [['Estou de ressaca', 'Negado. Com essa desculpa, um classe D já roubou um comprimido.'], ['É para a minha caixa de primeiros socorros', 'Negado. O dr. Gibbons pediu dois com esse motivo e não levou nenhum.'], ['Estou com dor de cabeça', 'Negado. Abaixo do nível 3, a pessoa não pode nem segurar o pote.']],
}
const NUM = {
  en: (n: number) => (n === 1 ? 'one pill' : `${n} pills`),
  'pt-BR': (n: number) => (n === 1 ? 'um comprimido' : `${n} comprimidos`),
}
/** Five strokes to a bundle, as on the wall of a cell. */
const tally = (n: number) => {
  let s = ''
  for (let i = 0; i < n; i++) {
    const g = Math.floor(i / 5), k = i % 5
    const x = (g % 5) * 50 + 6, y = Math.floor(g / 5) * 38 + 4
    s += k < 4 ? `<path d="M${x + k * 8 + (i % 3) * 0.7} ${y + (i % 2)}l${(i % 3) - 1.5} 27"/>` : `<path d="M${x - 5} ${y + 22}l37 -16"/>`
  }
  return `<svg class="bc-ty" viewBox="0 0 250 82" aria-hidden="true">${s}</svg>`
}

function start(c: Ctx): Act {
  const { st, L } = c
  const group = new THREE.Group()
  // tip: from standing to lying; roll: around itself
  const tip = new THREE.Group(), roll = new THREE.Group()
  tip.add(roll)
  group.add(tip)
  const can = c.model()
  roll.add(can)
  const old = part(can, 'pills', (m) => (m as THREE.InstancedMesh).isInstancedMesh)[0] as THREE.InstancedMesh | undefined
  const sim = new Pills(old)
  old?.removeFromParent()
  const caps = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.1, 0.13, 8, 18), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.25, clearcoat: 0.6 }), N)
  caps.castShadow = true
  caps.frustumCulled = false
  for (let i = 0; i < N; i++) caps.setColorAt(i, RED)
  can.add(caps)
  const lid = part(can, 'lid', (m) => Math.abs(m.position.y - 1.18) < 0.01)
  const cap = new THREE.Group()
  can.add(cap)
  lid.forEach((m) => cap.add(m))
  // the seal, from the lid to the can
  const ribbon = surface(256, 512, (g) => {
    g.fillStyle = '#b3261a'
    g.fillRect(0, 0, 256, 512)
    g.fillStyle = '#fff6e4'
    g.fillRect(0, 26, 256, 8)
    g.fillRect(0, 478, 256, 8)
    g.textAlign = 'center'
    g.font = '800 58px Archivo, sans-serif'
    g.fillText(L === 'en' ? 'LEVEL' : 'NÍVEL', 128, 190)
    g.font = '800 230px Archivo, sans-serif'
    g.fillText('4', 128, 396)
  })
  const seal = mesh(new THREE.CylinderGeometry(1.03, 0.93, 1.1, 24, 1, true, 0.42, 0.52), new THREE.MeshStandardMaterial({ map: ribbon, roughness: 0.7, side: THREE.DoubleSide }), 0, 0.93)
  seal.castShadow = false
  can.add(seal)
  // where it will lie
  const rest = new THREE.Group()
  for (const x of [-0.62, 0.78]) rest.add(mesh(new RoundedBoxGeometry(0.2, 0.2, 1.7, 3, 0.06), dull('#d9b04a', 0.9), x, 0.1, 0.2))
  rest.visible = false
  group.add(rest)

  type Step = 'lid' | 'ask' | 'lay' | 'look'
  let step: Step = 'lid'
  let lie = 0, twist = 0, turn = 0, spin = 0, held: 'lid' | 'roll' | 'see' | null = null, calmT = 0, shut = false
  const from = { x: 0, y: 0, v: 0 }
  const seen = new Set<number>()
  let said = -1
  tip.position.set(0, 1.2, 0)
  c.say(tr('Try to open the lid.', 'Tente abrir a tampa.'), tr('Enter tries the lid.', 'Enter força a tampa.'))

  const place = () => {
    const k = ease(lie)
    tip.rotation.z = -k * Math.PI / 2
    tip.position.set(lerp(0, -0.05, k), lerp(1.2, 1.1, k) + Math.sin(k * Math.PI) * 0.35, 0.2 * k)
    roll.rotation.y = turn
    group.updateMatrixWorld(true)
  }
  const stop = () => {
    if (step !== 'lid') return
    step = 'ask'
    held = null
    denySound()
    c.write(L === 'en' ? 'The lid is <b>sealed</b>. It only opens with authorization from level 4.' : 'A tampa está <b>lacrada</b>. Só abre com autorização de nível 4.')
    c.say(tr('Sealed. Ask for one, if you have a reason.', 'Lacrado. Peça um, se tiver motivo.'), tr('The reasons are on the sheet.', 'Os motivos estão na folha.'))
    c.ask(`<p class="bc-or">${L === 'en' ? 'Request for one pill. Reason:' : 'Pedido de um comprimido. Motivo:'}</p><div class="bc-ch">${WHY[L].map(([a], i) => `<button type="button" data-w="${i}">${a}</button>`).join('')}</div>`, (el) => {
      el.querySelectorAll<HTMLButtonElement>('[data-w]').forEach((b) => (b.onclick = () => answer(Number(b.dataset.w))))
      el.querySelector('button')!.focus({ preventScroll: true })
    })
  }
  const answer = (i: number) => {
    const [why, no] = WHY[L][i]
    sfx('carimbo', { vol: 0.6 })
    c.ok()
    c.ask('')
    c.write(`<q class="bc-hw">${why}.</q><br><b>${no.split('.')[0]}.</b>${no.slice(no.indexOf('.') + 1)}`)
    c.live(no)
    step = 'lay'
    rest.visible = true
    seal.visible = true
    act.frame = { at: [0.05, 0.95, 0.2], w: 3.5, h: 2.35, pitch: 0.86 }
    st.aim(act.frame)
    c.say(tr('Then at least make sure none is missing.', 'Então pelo menos veja se não falta nenhum.'))
    st.gl.domElement.focus({ preventScroll: true })
    st.kick()
  }
  const ready = () => {
    step = 'look'
    calmT = 0
    c.say(tr('Run your finger over the pills. Roll the can by the lid.', 'Passe o dedo nos comprimidos. Role o pote pela tampa.'), tr('Enter marks a pill in sight. Up and down roll the can.', 'Enter marca um comprimido à vista. Para cima e para baixo rolam o pote.'))
    button()
  }
  const button = () => {
    c.ask(`<button type="button" class="bc-b" ${seen.size ? '' : 'disabled'}>${L === 'en' ? 'That is all of them' : 'São só esses'}</button>`, (el) => { el.querySelector('button')!.onclick = close })
  }
  const mark = (i: number) => {
    if (i < 0 || seen.has(i)) return
    seen.add(i)
    caps.setColorAt(i, PALE)
    caps.instanceColor!.needsUpdate = true
    c.ok()
    note({ f: 640 + (seen.size % 5) * 60, dur: 0.05, vol: 0.05, type: 'triangle' })
    c.write(`${tally(seen.size)}<span class="sr-only">${NUM[L](seen.size)}</span>`, 'tally')
    if (seen.size === 1) {
      const b = document.querySelector<HTMLButtonElement>('.bc-ask .bc-b')
      if (b) b.disabled = false
    }
    if (seen.size % 5 === 0) c.live(NUM[L](seen.size))
  }
  const close = () => {
    const n = seen.size, miss = N - n
    if (miss) {
      if (said === n) return
      said = n
      denySound()
      c.write(L === 'en'
        ? `You wrote <b>${n}</b>. The file says 47. ${miss === 1 ? 'If one is really missing' : `If ${miss} are really missing`}, somebody will have to explain it.`
        : `Você escreveu <b>${n}</b>. A ficha diz 47. Se ${miss === 1 ? 'falta mesmo um' : `faltam mesmo ${miss}`}, alguém vai ter de explicar.`, 'miss')
      c.say(tr('Roll the can. Some may be under the others or behind the label.', 'Role o pote. Pode haver algum embaixo dos outros ou atrás do rótulo.'))
      c.live(L === 'en' ? `You wrote ${n}. The file says 47.` : `Você escreveu ${n}. A ficha diz 47.`)
      return
    }
    shut = true
    for (let i = 0; i < N; i++) caps.setColorAt(i, RED)
    caps.instanceColor!.needsUpdate = true
    st.kick()
    c.ask('')
    sfx('carimbo', { vol: 0.6 })
    c.write(L === 'en' ? 'You wrote <b>47</b>. The file says 47. None is missing.' : 'Você escreveu <b>47</b>. A ficha diz 47. Não falta nenhum.', 'miss')
    c.say(tr('Forty-seven, and nobody can make another.', 'Quarenta e sete, e não há como fazer mais um.'))
    c.end({})
  }
  /** The pill under the finger, if nothing is in front of it: another pill or the label. */
  const under = (x: number, y: number, reach: number) => {
    let best = -1, bd = reach
    for (let i = 0; i < N; i++) {
      if (seen.has(i)) continue
      const p = sim.at(i).applyMatrix4(can.matrixWorld)
      const q = st.px(p)
      const d = Math.hypot(q.x - x, q.y - y)
      if (d < bd && sim.clear(i, can.worldToLocal(st.cam.position.clone()))) { bd = d; best = i }
    }
    return best
  }
  const sweep = (h: { x: number; y: number }) => {
    const u = st.unit(tip.position)
    const n = Math.max(1, Math.ceil(Math.hypot(h.x - from.x, h.y - from.y) / 7))
    for (let k = 1; k <= n; k++) mark(under(lerp(from.x, h.x, k / n), lerp(from.y, h.y, k / n), Math.max(13, u * 0.13)))
    from.x = h.x
    from.y = h.y
  }
  const lidPx = () => st.px(can.localToWorld(V(0, 1.2, 0)))

  const act: Act = {
    group,
    frame: { at: [0, 1.25, 0], w: 3.4, h: 3, pitch: 0.24 },
    hover(h) {
      if (!h || shut) return
      const q = lidPx()
      if (step === 'lid') return Math.hypot(h.x - q.x, h.y - q.y) < st.unit(tip.position) ? 'grab' : undefined
      if (step === 'look') return h.x > q.x - st.unit(tip.position) * 0.32 ? 'ns-resize' : 'crosshair'
    },
    down(h) {
      if (shut) return false
      from.x = h.x
      from.y = h.y
      if (step === 'lid') {
        const q = lidPx()
        if (Math.hypot(h.x - q.x, h.y - q.y) > Math.max(80, st.unit(tip.position) * 1.05)) return false
        held = 'lid'
        return true
      }
      if (step !== 'look') return false
      held = h.x > lidPx().x - st.unit(tip.position) * 0.32 ? 'roll' : 'see'
      from.v = turn
      if (held === 'see') sweep(h)
      return true
    },
    move(h) {
      if (held === 'lid') {
        const pull = (h.x - from.x) / st.unit(tip.position)
        // it gives a little, as sealed things do
        twist = Math.sign(pull) * 0.16 * (1 - Math.exp(-Math.abs(pull) * 2.2))
        if (Math.abs(pull) > 0.55) stop()
      } else if (held === 'roll') {
        turn = from.v + (h.y - from.y) / (st.unit(tip.position) * 0.92)
        spin = 0
      } else if (held === 'see') sweep(h)
    },
    up() { held = null },
    key(k) {
      if (shut) return false
      if (step === 'lid' && (k === 'Enter' || k === ' ')) { twist = 0.15; stop(); return true }
      if (step !== 'look') return false
      if (k === 'ArrowUp' || k === 'ArrowDown') { spin += k === 'ArrowUp' ? -0.55 : 0.55; return true }
      if (k === 'Enter' || k === ' ') {
        for (let i = 0; i < N; i++) if (!seen.has(i) && sim.clear(i, can.worldToLocal(st.cam.position.clone()))) { mark(i); return true }
        c.live(L === 'en' ? 'No other pill in sight. Roll the can.' : 'Nenhum outro comprimido à vista. Role o pote.')
        return true
      }
      if (k === 'hint') c.say(tr('Roll the can. Some may be under the others or behind the label.', 'Role o pote. Pode haver algum embaixo dos outros ou atrás do rótulo.'))
      return false
    },
    tick(dt) {
      let more = held === 'lid' || held === 'roll'
      if (held !== 'lid' && Math.abs(twist) > 0.001) { twist *= Math.max(0, 1 - dt * 12); more = true }
      cap.rotation.y = twist
      if (step === 'lay' && lie < 1) {
        lie = c.calm ? 1 : Math.min(1, lie + dt / 1.1)
        more = true
        if (lie >= 1) sfx('impacto', { vol: 0.12 })
      }
      if (Math.abs(spin) > 0.002) { const d = spin * (c.calm ? 1 : Math.min(1, dt * 7)); turn += d; spin -= d; more = true }
      place()
      const g = V(0, -1, 0).transformDirection(can.matrixWorld.clone().invert())
      const moving = sim.step(dt, g, c.calm && step === 'lay' ? 60 : 1)
      if (moving) more = true
      if (moving > 0.6 && Math.random() < 0.3) sfx('moeda', { vol: 0.03, rate: 1.9 })
      sim.write(caps)
      if (step === 'lay' && lie >= 1 && (!moving || (calmT += dt) > 2.2)) ready()
      return more || step === 'lay'
    },
  }
  place()
  return act
}

export const pills: Trial = {
  id: '500',
  go: tr('Reach for the lid', 'Pôr a mão na tampa'),
  spots: [
    [0, tr('Label', 'Rótulo'), tr('One pill, swallowed, cures every disease the person has. It takes up to two hours.', 'Um comprimido, engolido, cura todas as doenças da pessoa. Leva até duas horas.')],
    [2, tr('Pills', 'Comprimidos'), tr('Every attempt to make more has failed. SCP-038 can copy them, and the copies cure 30% of the time.', 'Todas as tentativas de fabricar mais falharam. O SCP-038 faz cópias, que curam em 30% das vezes.')],
    [3, tr('Plastic', 'Plástico'), tr('A small can, kept cool, dry and away from strong light.', 'Um pote pequeno, guardado em lugar fresco e seco, longe de luz forte.')],
  ],
  start,
  remain(_d, L) {
    const o = new THREE.Group()
    const sheet = mesh(new RoundedBoxGeometry(0.95, 0.03, 0.72, 2, 0.01), new THREE.MeshStandardMaterial({ roughness: 0.9, map: surface(512, 384, (g) => {
      g.fillStyle = '#fffdf6'
      g.fillRect(0, 0, 512, 384)
      g.strokeStyle = '#1b3f8c'
      g.lineWidth = 7
      for (let i = 0; i < N; i++) {
        const x = 44 + (Math.floor(i / 5) % 5) * 86, y = 40 + Math.floor(i / 25) * 84, k = i % 5
        g.beginPath()
        if (k < 4) { g.moveTo(x + k * 15, y); g.lineTo(x + k * 15 - 3, y + 54) } else { g.moveTo(x - 9, y + 42); g.lineTo(x + 56, y + 12) }
        g.stroke()
      }
      g.strokeStyle = g.fillStyle = '#b3261a'
      g.lineWidth = 8
      g.save()
      g.translate(300, 296)
      g.rotate(-0.1)
      g.strokeRect(-150, -46, 300, 92)
      g.font = '800 58px Archivo, sans-serif'
      g.textAlign = 'center'
      g.fillText(L === 'en' ? 'DENIED' : 'NEGADO', 0, 21)
      g.restore()
    }) }), 0, 0.42, 0)
    sheet.rotation.x = 1
    o.add(sheet, mesh(new RoundedBoxGeometry(0.98, 0.2, 0.2, 2, 0.03), dull('#8b959b', 0.5), 0, 0.1, 0.1))
    return { o }
  },
  close: (_d, L) => {
    const li = L === 'en'
      ? ['one against SCP-409', 'one stolen for a hangover', 'one for SCP-231-4', 'one in an experiment with SCP-447', 'one in a comparison with SCP-208', 'one put into SCP-914, which came out as SCP-427', 'two in the Olympia Project', 'two in an experiment with SCP-217']
      : ['um contra o SCP-409', 'um roubado para curar ressaca', 'um para o SCP-231-4', 'um num experimento com o SCP-447', 'um para comparar com o SCP-208', 'um posto no SCP-914, que devolveu o SCP-427', 'dois no Projeto Olympia', 'dois num experimento com o SCP-217']
    return `<p>${L === 'en' ? 'The first count in the file gives fifty-seven. These are the ten that are gone:' : 'A primeira conta da ficha dá cinquenta e sete. Estes são os dez que já se foram:'}</p><ul class="bc-ten">${li.map((x) => `<li>${x}</li>`).join('')}</ul>`
  },
}
