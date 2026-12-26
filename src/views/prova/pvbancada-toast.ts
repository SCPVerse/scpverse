// SCP-426, a toaster nobody can speak of in the third person. First it does what toasters do. Then the visitor describes
// what is on the table, and the sheet takes it down in the first person (pvbancada-eu.ts). Every line of the page about it
// is in the first person as well, and none of them says so.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { tr } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { hush, note, telexTick } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import type { Act } from './pvbancada-stage'
import type { Ctx, Trial } from './pvbancada-kit'
import { clamp, dice, dull, ease, lerp, mesh, part, surface, V } from './pvbancada-mat'
import { filed, mine } from './pvbancada-eu'

function slice(): { o: THREE.Group; brown(k: number): void } {
  const s = new THREE.Shape()
  s.moveTo(-0.6, -0.66)
  s.lineTo(0.6, -0.66)
  s.quadraticCurveTo(0.68, -0.66, 0.68, -0.56)
  s.lineTo(0.67, 0.22)
  s.bezierCurveTo(0.9, 0.36, 0.78, 0.68, 0.4, 0.66)
  s.bezierCurveTo(0.2, 0.72, -0.2, 0.72, -0.4, 0.66)
  s.bezierCurveTo(-0.78, 0.68, -0.9, 0.36, -0.67, 0.22)
  s.lineTo(-0.68, -0.56)
  s.quadraticCurveTo(-0.68, -0.66, -0.6, -0.66)
  const pores = (dark: boolean) => {
    const t = surface(512, 512, (c) => {
      const r = dice(18)
      c.fillStyle = dark ? '#a3622c' : '#f3e2bd'
      c.fillRect(0, 0, 512, 512)
      if (dark) for (let i = 0; i < 7; i++) {
        c.fillStyle = 'rgb(70 32 10 / .3)'
        c.fillRect(0, 34 + i * 70, 512, 24)
      }
      for (let i = 0; i < 900; i++) {
        c.fillStyle = i % 3 ? (dark ? 'rgb(60 28 8 / .28)' : 'rgb(196 158 98 / .3)') : 'rgb(255 248 226 / .3)'
        c.beginPath()
        c.ellipse(r() * 512, r() * 512, 2 + r() * 7, 1.5 + r() * 4, r() * 3, 0, 7)
        c.fill()
      }
    })
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(0.62, 0.62)
    t.offset.set(0.5, 0.5)
    return t
  }
  const white = new THREE.MeshStandardMaterial({ map: pores(false), roughness: 0.95 })
  const toast = new THREE.MeshStandardMaterial({ map: pores(true), roughness: 0.9, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -1 })
  const crust = dull('#b9783a', 0.85)
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 20 }).translate(0, 0, -0.065)
  const o = new THREE.Group()
  o.add(mesh(g, [white, crust]))
  const over = mesh(g, [toast, new THREE.MeshBasicMaterial({ visible: false })])
  over.castShadow = false
  o.add(over)
  return { o, brown(k) { toast.opacity = k; crust.color.set('#b9783a').lerp(new THREE.Color('#6d3a14'), k) } }
}
const dish = () => {
  const g = new THREE.LatheGeometry([[0, 0.03], [0.55, 0.03], [0.66, 0.06], [0.92, 0.15], [0.96, 0.16], [0.93, 0.19], [0.64, 0.1], [0.5, 0.075], [0, 0.07]].map(([x, y]) => new THREE.Vector2(x, y)), 60)
  return mesh(g, new THREE.MeshStandardMaterial({ color: '#f6f3ea', roughness: 0.22, side: THREE.DoubleSide }))
}

const FIRST = {
  en: ['The toaster is chrome', 'It toasted the bread', 'The toaster has a missing screw'],
  'pt-BR': ['A torradeira é cromada', 'Ela torrou o pão', 'Falta um parafuso na torradeira'],
}
const X = {
  en: { label: 'Describe what is on the table.', more: 'Describe it another way, if you can.', ph: 'Write here', put: 'Write it on the sheet', sign: 'Sign the sheet', or: 'Or begin with one of these', empty: 'Write something first.' },
  'pt-BR': { label: 'Descreva o que está na mesa.', more: 'Descreva de outro jeito, se conseguir.', ph: 'Escreva aqui', put: 'Escrever na folha', sign: 'Assinar a folha', or: 'Ou comece por uma destas', empty: 'Escreva alguma coisa antes.' },
}

function start(c: Ctx): Act {
  const { st, L } = c
  const group = new THREE.Group()
  const me = c.model()
  me.position.set(-0.55, 1.085, -0.35)
  me.rotation.y = -0.3
  group.add(me)
  const lever = part(me, 'lever', (m) => Math.abs(m.position.x - 1.5) < 0.01 && Math.abs(m.position.y - 0.42) < 0.01)
  const coil = part(me, 'elements', (m) => ((m.material as THREE.MeshStandardMaterial).emissiveIntensity ?? 0) > 0 && (m.material as THREE.MeshStandardMaterial).emissive?.getHex() === 0xff5a1e)
  const hot = coil[0]?.material as THREE.MeshStandardMaterial | undefined
  const glow = new THREE.PointLight('#ff7a30', 0, 4, 1.6)
  glow.position.set(0, 1.15, 0.3)
  me.add(glow)
  // where I am plugged in
  const strip = mesh(new RoundedBoxGeometry(1, 0.2, 0.44, 3, 0.05), dull('#eee9dc', 0.5), -2.98, -0.985, 1.36)
  me.add(strip, mesh(new THREE.BoxGeometry(0.16, 0.05, 0.12), new THREE.MeshStandardMaterial({ color: '#d32a1c', emissive: '#d32a1c', emissiveIntensity: 0.9 }), -3.2, -0.88, 1.36))
  const plate = dish()
  plate.position.set(1.95, 0, 1)
  group.add(plate)
  const bread = slice()
  group.add(bread.o)
  const LIE = V(1.95, 0.2, 1)
  me.updateMatrixWorld()
  const slot = (y: number) => me.localToWorld(V(0, y, 0.3))
  const crumbs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.028, 0), dull('#5f3413', 1), 22)
  crumbs.visible = false
  const r = dice(44), m4 = new THREE.Matrix4()
  for (let i = 0; i < 22; i++) crumbs.setMatrixAt(i, m4.makeTranslation(0.25 + r() * 1.5, 0.02, 0.75 + r() * 0.9))
  group.add(crumbs)

  type Step = 'bread' | 'fall' | 'lever' | 'toast' | 'pop' | 'write'
  let step: Step = 'bread'
  const pos = LIE.clone()
  let flat = 1, held = false, press = 0, t = 0, high = 0, vel = 0, heat = 0
  const grab = { x: 0, y: 0 }
  if (hot) hot.emissiveIntensity = 0.03
  c.say(tr('Put the bread in me.', 'Ponha o pão em mim.'), tr('Enter puts the bread in. Enter again pushes my lever.', 'Enter põe o pão. Enter de novo abaixa a minha alavanca.'))

  const drop = () => { step = 'fall'; t = 0; held = false; sfx('papel', { vol: 0.2 }) }
  const down = () => {
    step = 'toast'
    t = 0
    press = 1
    sfx('alavanca', { vol: 0.5 })
    c.ok()
    c.say(tr('Wait. I am toasting.', 'Espere. Estou torrando.'))
    c.live(L === 'en' ? 'I am toasting the bread.' : 'Estou torrando o pão.')
  }
  const jump = () => {
    step = 'pop'
    press = 0
    vel = 3.4
    crumbs.visible = true
    sfx('torradeira', { vol: 0.7 })
    note({ f: 1560, dur: 0.5, vol: 0.05 })
    c.write(L === 'en' ? 'I toasted one slice of bread. In this I am like any other toaster.' : 'Torrei uma fatia de pão. Nisso, sou uma torradeira como as outras.')
  }
  let lines = 0
  const page = () => {
    const x = X[L]
    step = 'write'
    c.say(lines ? tr('Try another way, or sign.', 'Tente de outro jeito, ou assine.') : tr('Now describe what is on the table.', 'Agora descreva o que está na mesa.'), tr('The sheet has a field to write in.', 'A folha tem um campo para escrever.'))
    c.ask(`<form class="bc-fm" autocomplete="off"><label for="bc-w">${lines ? x.more : x.label}</label><input id="bc-w" type="text" maxlength="90" placeholder="${x.ph}" spellcheck="false" autocapitalize="sentences" enterkeyhint="done">
      <p class="bc-er" role="status"></p><button type="submit" class="bc-b">${x.put}</button>${lines ? `<button type="button" class="bc-b is-2" data-done>${x.sign}</button>` : ''}
      <p class="bc-or">${x.or}</p><div class="bc-ch">${FIRST[L].map((f, i) => `<button type="button" data-c="${i}">${f}</button>`).join('')}</div></form>`, (el) => {
      const i = el.querySelector('input')!
      let timers: number[] = []
      const quit = () => { timers.forEach(clearTimeout); timers = [] }
      const fix = (end = false) => {
        const back = i.value.length - (i.selectionStart ?? i.value.length)
        const v = mine(i.value, L, end)
        if (v === i.value) return
        i.value = v
        i.setSelectionRange(v.length - back, v.length - back)
        i.classList.remove('is-mine')
        void i.offsetWidth
        i.classList.add('is-mine')
      }
      // accents and phone keyboards compose a word before they give it: it is only rewritten once it has arrived
      i.addEventListener('compositionend', () => { fix() })
      i.addEventListener('input', (e) => { quit(); if (!(e as InputEvent).isComposing) fix(); el.querySelector('.bc-er')!.textContent = ''; c.ok() })
      el.querySelector('form')!.addEventListener('submit', (e) => {
        e.preventDefault()
        quit()
        const v = filed(i.value, L)
        if (!v) { el.querySelector('.bc-er')!.textContent = x.empty; i.focus(); return }
        lines++
        c.ok()
        c.write(`<q class="bc-hw">${esc(v)}</q>`)
        c.live(v)
        page()
        document.getElementById('bc-w')?.focus({ preventScroll: true })
      })
      el.querySelectorAll<HTMLButtonElement>('[data-c]').forEach((b) => {
        b.onclick = () => {
          quit()
          const text = FIRST[L][Number(b.dataset.c)]
          i.value = ''
          if (c.calm) { i.value = mine(text, L, true); c.live(i.value) } else [...text].forEach((ch, n) => timers.push(window.setTimeout(() => {
            i.value += ch
            fix(n === text.length - 1)
            telexTick()
            if (n === text.length - 1) c.live(i.value)
          }, 45 * n)))
          el.querySelector<HTMLButtonElement>('[type=submit]')!.focus({ preventScroll: true })
        }
      })
      const sign = el.querySelector<HTMLButtonElement>('[data-done]')
      if (sign) sign.onclick = () => { quit(); c.ask(''); sfx('caneta', { vol: 0.6 }); c.end({}) }
    })
  }

  const act: Act = {
    group,
    frame: { at: [0.02, 1.2, 0.2], w: 6.3, h: 3.7, pitch: 0.3 },
    hover(h) {
      if (!h) return
      if (step === 'bread') return st.gap(h, pos) < st.unit(pos) * 0.9 ? 'grab' : undefined
      if (step === 'lever' && lever[0]) return st.gap(h, lever[0].getWorldPosition(V())) < 60 ? 'grab' : undefined
    },
    down(h) {
      if (step === 'bread' && st.gap(h, pos) < Math.max(56, st.unit(pos) * 0.95)) {
        const q = st.px(pos)
        grab.x = q.x - h.x
        grab.y = q.y - h.y
        held = true
        return true
      }
      if (step === 'lever' && lever[0] && st.gap(h, lever[0].getWorldPosition(V())) < Math.max(56, st.unit(me.position) * 0.7)) {
        grab.y = h.y - press * st.unit(me.position) * 0.72
        held = true
        return true
      }
      return false
    },
    move(h) {
      if (!held) return
      if (step === 'bread') {
        const to = { x: h.x + grab.x, y: h.y + grab.y }
        const s = slot(0.87)
        // it stands up in front of me, and only goes back once it is higher than I am
        const p = st.upright(to, 1.2)
        const over = clamp((p.y - 2.15) / 0.4)
        pos.copy(st.upright(to, lerp(1.2, s.z, over)))
        flat = 1 - ease(clamp((p.y - 0.25) / 0.6))
        pos.y = Math.max(pos.y, 0.2 + (1 - flat) * 0.55)
        const q = st.px(s.clone().add(V(0, 0.7, 0)))
        if (Math.hypot(q.x - to.x, q.y - to.y) < Math.max(34, st.unit(s) * 0.36)) drop()
      } else if (step === 'lever') {
        press = clamp((h.y - grab.y) / (st.unit(me.position) * 0.72))
        if (press > 0.92) { held = false; down() }
      }
    },
    up() {
      if (!held) return
      held = false
      if (step === 'bread') {
        // close enough is good enough
        const q = st.px(slot(1.5)), p = st.px(pos)
        if (Math.hypot(q.x - p.x, q.y - p.y) < st.unit(pos) * 0.85) drop()
      }
    },
    key(k) {
      if (k !== 'Enter' && k !== ' ') return false
      if (step === 'bread') { flat = 0; pos.copy(slot(1.8)); drop() } else if (step === 'lever') down()
      else return false
      return true
    },
    tick(dt) {
      t += dt
      let more = held
      if (step === 'bread' && !held && pos.distanceTo(LIE) > 0.01) {
        pos.lerp(LIE, c.calm ? 1 : Math.min(1, dt * 9))
        flat = lerp(flat, 1, c.calm ? 1 : Math.min(1, dt * 9))
        more = true
      }
      const rest = slot(1.02), low = slot(0.42)
      if (step === 'fall') {
        flat = lerp(flat, 0, Math.min(1, dt * 12))
        pos.lerp(rest, c.calm ? 1 : Math.min(1, dt * 9))
        more = true
        if (pos.distanceTo(rest) < 0.012) {
          pos.copy(rest)
          flat = 0
          step = 'lever'
          sfx('metal', { vol: 0.15 })
          c.say(tr('Now push my lever down.', 'Agora abaixe a minha alavanca.'))
          c.live(L === 'en' ? 'The bread is in me.' : 'O pão está em mim.')
        }
      }
      if (step === 'lever' || step === 'toast') {
        if (step === 'lever' && !held && press > 0) { press = Math.max(0, press - dt * 6); more = true }
        const p = V().lerpVectors(rest, low, press)
        if (pos.distanceTo(p) > 0.002) { pos.lerp(p, c.calm || held ? 1 : Math.min(1, dt * 14)); more = true }
      }
      if (step === 'toast') {
        more = true
        bread.brown(ease((t - 0.8) / 2.6))
        if (Math.floor(t * 2) !== Math.floor((t - dt) * 2)) hush({ f: 3200, dur: 0.05, vol: 0.02 })
        if (t > 3.6) jump()
      }
      if (step === 'pop') {
        more = true
        if (c.calm) { high = 0; vel = 0 } else { high += vel * dt; vel -= 15 * dt; if (high < 0) { high = 0; vel = vel < -1.2 ? -vel * 0.32 : 0 } }
        pos.copy(rest).add(V(0, 0.06 + high, 0))
        if (t > 4.9) page()
      }
      const want = step === 'toast' ? 1 : 0
      if (Math.abs(want - heat) > 0.004) { heat = lerp(heat, want, Math.min(1, dt * (want ? 2 : 3))); more = true } else heat = want
      if (hot) hot.emissiveIntensity = 0.03 + heat * 2.4
      glow.intensity = heat * 7
      for (const l of lever) l.position.y = 0.42 - press * 0.72
      bread.o.position.copy(pos)
      bread.o.rotation.set(-flat * Math.PI / 2, me.rotation.y * (1 - flat), flat * 0.25, 'YXZ')
      return more
    },
  }
  return act
}

export const toaster: Trial = {
  id: '426',
  go: tr('Fetch a slice of bread', 'Buscar uma fatia de pão'),
  spots: [
    [0, tr('My slots', 'Minhas fendas'), tr('I toast bread when I am plugged in, like any toaster.', 'Eu torro pão quando estou na tomada, como qualquer torradeira.')],
    [1, tr('Where my screw was', 'Onde ficava o meu parafuso'), tr('It was taken out of me and shown to a man who knew nothing. He called it “my screw”.', 'Tiraram ele de mim e mostraram a um homem que não sabia de nada. Ele o chamou de “meu parafuso”.')],
    [2, tr('My reflection', 'Meu reflexo'), tr('Whoever spends more than two months near me starts to think they are a toaster.', 'Quem passa mais de dois meses perto de mim começa a achar que é uma torradeira.')],
  ],
  start,
  remain() {
    const o = new THREE.Group()
    const p = dish()
    const b = slice()
    b.brown(1)
    b.o.rotation.set(-Math.PI / 2, 0, 0.4)
    b.o.position.y = 0.2
    o.add(p, b.o)
    o.scale.setScalar(0.52)
    return { o }
  },
  close: (_d, L) =>
    L === 'en'
      ? '<p>A man who knew nothing was asked what might be in my chamber. He answered that I was probably some huge monster, and did not notice how he had said it.</p><p class="bc-sg"><span>Examined by</span> <b>me</b></p><p>If anything on this sheet looks odd to you, tell a supervisor.</p>'
      : '<p>Perguntaram a um homem que não sabia de nada o que devia haver na minha sala. Ele respondeu que eu devia ser algum monstro enorme, e não reparou no jeito como falou.</p><p class="bc-sg"><span>Examinado por</span> <b>mim</b></p><p>Se alguma coisa nesta folha lhe parecer estranha, avise a supervisão.</p>',
}
