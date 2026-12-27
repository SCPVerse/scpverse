// SCP-4666 (S21). The page wakes between 21 December and 2 January, and changes every night.
// J18: the nights you opened stay open all year; the rest of the year shows the farm by day.
// Content ceiling: nothing graphic. The article's logs are not retold; the page warns first.
import './scp4666.css'
import { scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { daysToYule, yuleNight, yuleNow } from '../../data/yule'
import { drawDay, seasonOf, TRACES, traceText } from './scp4666-day'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop } from '../../audio/samples'
import { sounds } from '../scp173/reader'

const NIGHTS: Text[] = [
  { en: 'Aino says a tall man is standing at the far end of the field. I looked. Only the fence.', 'pt-BR': 'Aino diz que tem um homem alto parado no fim do campo. Fui olhar. Só a cerca.' },
  { en: 'He is back, she says. “He is on our side of the fence now.”', 'pt-BR': 'Ele voltou, diz ela. “Agora está do lado de cá da cerca.”' },
  { en: 'It snowed all day. In the afternoon I found one line of footprints. Bare feet.', 'pt-BR': 'Nevou o dia todo. À tarde achei uma fila de pegadas. De pés descalços.' },
  { en: 'The dog would not go out. It barked at the trees until four.', 'pt-BR': 'O cachorro não quis sair. Latiu para as árvores até as quatro.' },
  { en: 'Aino drew the man. In the drawing he is taller than our door.', 'pt-BR': 'Aino desenhou o homem. No desenho, ele é mais alto que a nossa porta.' },
  { en: '27 below zero outside. Nobody lasts ten minutes out there without a coat.', 'pt-BR': '27 graus abaixo de zero lá fora. Ninguém aguenta dez minutos sem casaco.' },
  { en: 'She woke up and he was at her window. Her room is on the second floor.', 'pt-BR': 'Ela acordou e ele estava na janela. O quarto dela fica no segundo andar.' },
  { en: 'Footsteps on the roof at 2:10. I went up with the lantern. No marks in the snow.', 'pt-BR': 'Passos no telhado às 2h10. Subi com a lanterna. Nenhuma marca na neve.' },
  { en: 'A foul smell in the hallway. We opened every window, in this cold. It stayed.', 'pt-BR': 'Um cheiro horrível no corredor. Abrimos todas as janelas, nesse frio. Ele ficou.' },
  { en: 'The footsteps come from the attic now. I bolted the hatch from below.', 'pt-BR': 'Agora os passos vêm do sótão. Tranquei o alçapão por baixo.' },
  { en: 'We leave at first light. The road closed at six this evening.', 'pt-BR': 'Vamos embora assim que clarear. A estrada fechou às seis da tarde.' },
  { en: 'Steps inside the house, then nothing until dawn. We are all here. There is a parcel at the foot of Aino’s bed. Nobody has opened it.', 'pt-BR': 'Passos dentro de casa, depois nada até clarear. Estamos todos aqui. Há um embrulho ao pé da cama de Aino. Ninguém abriu.' },
]

const T = {
  en: {
    title: 'The Yule Man',
    night: 'Night {n} of 12',
    nightB: 'Night {n}',
    locked: 'Night {n}, not yet',
    tonight: 'Come back tomorrow for the next page of the diary. The diary is an SCPVerse simulation.',
    last: 'This was the last page. The diary is an SCPVerse simulation.',
    keep: 'The pages you open stay open all year.',
    farm: '{m} at the farm',
    quiet: 'SCP-4666 only walks from 21 December to 1 January. For the rest of the year, the farm keeps what he left there. Five things are worth a look.',
    look: 'Look: {t}',
    count: '{n} of 5 seen.',
    all: 'The Foundation spends the year like this family: looking at an empty field. It searches the internet and police reports for a tall man standing still. There have been about three cases every December since the end of the 18th century.',
    diary: 'The diary',
    none: 'It opens one page a night, from 21 December. The ones you read then stay open.',
    some: 'You opened {n} of 12 pages. The others open again from 21 December.',
    every: 'You read all twelve pages. They stay here.',
    back: 'Back to the farm by day',
    day: 'A farm seen from a window, by day: a field, a fence, a dog, a barn and a drawing taped to the glass.',
    days: '{n} days to go.',
    one: 'One day to go.',
    zero: 'It starts tonight.',
    canvas: 'View from a dark house. Move the lantern with the mouse, a finger or the arrow keys.',
    how: 'Move the light. He does not like it.',
    wait: 'That night has not come yet.',
    warnT: 'Before you go in',
    warn: 'This file is about families being stalked, and about violence against children. This page keeps to footsteps, snow and a diary, with nothing graphic. The original article is graphic.',
    go: 'Continue',
    leave: 'Back to the monitor',
  },
  'pt-BR': {
    title: 'O Homem do Natal',
    night: 'Noite {n} de 12',
    nightB: 'Noite {n}',
    locked: 'Noite {n}, ainda não',
    tonight: 'Volte amanhã para a próxima página do diário. O diário é uma simulação do SCPVerse.',
    last: 'Esta foi a última página. O diário é uma simulação do SCPVerse.',
    keep: 'As páginas que você abre continuam abertas o ano todo.',
    farm: '{m} na fazenda',
    quiet: 'O SCP-4666 só anda de 21 de dezembro a 1º de janeiro. No resto do ano, a fazenda guarda o que ele deixou. Cinco coisas merecem um olhar.',
    look: 'Olhar: {t}',
    count: '{n} de 5 vistas.',
    all: 'A Fundação passa o ano como essa família: olhando para um campo vazio. Lê a internet e os registros da polícia atrás de um homem alto e parado. São uns três casos a cada dezembro, desde o fim do século 18.',
    diary: 'O diário',
    none: 'Ele abre uma página por noite, a partir de 21 de dezembro. As que você ler continuam abertas.',
    some: 'Você abriu {n} de 12 páginas. As outras voltam a abrir em 21 de dezembro.',
    every: 'Você leu as doze páginas. Elas ficam aqui.',
    back: 'Voltar à fazenda de dia',
    day: 'Uma fazenda vista da janela, de dia: um campo, uma cerca, um cachorro, um celeiro e um desenho colado no vidro.',
    days: 'Faltam {n} dias.',
    one: 'Falta um dia.',
    zero: 'Começa hoje à noite.',
    canvas: 'Vista de dentro de uma casa escura. Mova a lanterna com o mouse, o dedo ou as setas.',
    how: 'Mova a luz. Ele não gosta dela.',
    wait: 'Essa noite ainda não chegou.',
    warnT: 'Antes de entrar',
    warn: 'Esta ficha fala de famílias perseguidas e de violência contra crianças. Aqui ficam só passos, neve e um diário, sem nada explícito. O artigo original é explícito.',
    go: 'Continuar',
    leave: 'Voltar ao monitor',
  },
}

/** Deterministic noise, so the trees do not move between frames. */
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function scene(cv: HTMLCanvasElement, ctx: PageCtx, getNight: () => number, month: number, play: ReturnType<typeof sounds>['play']) {
  /** Nobody walks before the visitor has read the warning. */
  const quiet = () => !!cv.parentElement!.querySelector('.y-warn')
  const g = cv.getContext('2d')!
  let W = 0
  let H = 0
  const light = { x: 0.3, y: 0.5, tx: 0.3, ty: 0.5 }
  const flakes = Array.from({ length: ctx.reduced ? 70 : 170 }, (_, i) => ({ x: rnd(i), y: rnd(i + 500), z: 0.3 + rnd(i + 900) * 0.7 }))
  const man = { x: 0.68, seen: 0, lit: 0 }
  const step = { x: 0.2, dir: 1, next: 0, hush: 0, k: 0 }
  let dust: { x: number; y: number; v: number; a: number }[] = []
  let t0 = performance.now()
  let night = -1

  const size = () => {
    const d = Math.min(1.5, devicePixelRatio || 1)
    W = cv.clientWidth
    H = cv.clientHeight
    cv.width = W * d
    cv.height = H * d
    g.setTransform(d, 0, 0, d, 0, 0)
  }
  size()
  const ro = new ResizeObserver(() => {
    size()
    if (ctx.reduced) frame(performance.now())
  })
  ro.observe(cv)

  /** Where he was drawn in this frame: x, feet, height, how much of him there is. */
  let drawn: [number, number, number, number] | null = null
  const body = () => {
    g.moveTo(-0.02, -0.9)
    g.bezierCurveTo(-0.1, -0.86, -0.1, -0.8, -0.098, -0.7)
    g.lineTo(-0.12, -0.36)
    g.lineTo(-0.096, -0.35)
    g.lineTo(-0.068, -0.68)
    g.lineTo(-0.052, -0.46)
    g.lineTo(-0.07, 0)
    g.lineTo(-0.03, 0)
    g.lineTo(0, -0.42)
    g.lineTo(0.034, 0)
    g.lineTo(0.074, 0)
    g.lineTo(0.05, -0.46)
    g.lineTo(0.066, -0.68)
    g.lineTo(0.102, -0.33)
    g.lineTo(0.126, -0.34)
    g.lineTo(0.098, -0.72)
    g.bezierCurveTo(0.1, -0.82, 0.09, -0.86, 0.026, -0.9)
  }

  // a very tall, very thin man, only ever a shape
  const figure = (x: number, foot: number, h: number, a: number) => {
    drawn = [x, foot, h, a]
    g.save()
    g.translate(x, foot)
    g.scale(h, h)
    g.globalAlpha = a
    g.fillStyle = '#060a12'
    g.beginPath()
    g.ellipse(0.004, -0.945, 0.034, 0.052, 0.12, 0, 7)
    g.fill()
    g.beginPath()
    body()
    g.closePath()
    g.fill()
    g.restore()
  }

  /** A weak haze behind him, laid over the dark, and him in front of it: a shape, with no line drawn round it. */
  const rim = ([x, foot, h, a]: [number, number, number, number]) => {
    g.save()
    g.translate(x, foot)
    g.scale(h, h)
    g.save()
    g.translate(0, -0.66)
    g.scale(0.52, 0.74)
    const fog = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    fog.addColorStop(0, 'rgb(150 178 214 / 0.3)')
    fog.addColorStop(0.4, 'rgb(150 178 214 / 0.17)')
    fog.addColorStop(0.75, 'rgb(150 178 214 / 0.045)')
    fog.addColorStop(1, 'rgb(150 178 214 / 0)')
    g.globalAlpha = a
    g.fillStyle = fog
    g.fillRect(-1, -1, 2, 2)
    g.restore()
    g.globalAlpha = Math.min(1, a * 1.1)
    g.fillStyle = '#04070d'
    g.beginPath()
    g.ellipse(0.004, -0.945, 0.034, 0.052, 0.12, 0, 7)
    g.fill()
    g.beginPath()
    body()
    g.fill()
    g.restore()
  }

  /** The window's cross, in front of whatever is outside. */
  const mullion = () => {
    g.fillStyle = '#080c14'
    g.fillRect(W * 0.46, 0, Math.max(10, W * 0.012), H)
    g.fillRect(0, H * 0.24, W, Math.max(8, H * 0.014))
  }

  const field = (now: number, n: number) => {
    const hz = H * 0.4
    const sky = g.createLinearGradient(0, 0, 0, hz)
    sky.addColorStop(0, '#0b1424')
    sky.addColorStop(1, '#2d435f')
    g.fillStyle = sky
    g.fillRect(0, 0, W, hz + 2)
    const snow = g.createLinearGradient(0, hz, 0, H)
    snow.addColorStop(0, '#6d86a2')
    snow.addColorStop(1, '#a9bdd0')
    g.fillStyle = snow
    g.fillRect(0, hz, W, H - hz)
    // spruces
    g.fillStyle = '#101b2b'
    const step0 = Math.max(16, W / 70)
    for (let i = 0; i * step0 < W + 40; i++) {
      const h = (0.08 + rnd(i) * 0.13) * H
      const x = i * step0 + rnd(i + 60) * 10
      const w = h * 0.34
      g.beginPath()
      g.moveTo(x, hz - h)
      for (let k = 1; k <= 5; k++) {
        g.lineTo(x + (w * k) / 10 + 2, hz - h + (h * k) / 5)
        g.lineTo(x + (w * k) / 14, hz - h + (h * k) / 5 - 1)
      }
      for (let k = 5; k >= 1; k--) {
        g.lineTo(x - (w * k) / 14, hz - h + (h * k) / 5 - 1)
        g.lineTo(x - (w * k) / 10 - 2, hz - h + (h * k) / 5)
      }
      g.closePath()
      g.fill()
    }
    // the fence, a third of the way out
    g.strokeStyle = '#26364a'
    g.lineWidth = 3
    const fy = hz + H * 0.07
    g.beginPath()
    for (let x = -10; x < W + 30; x += 46) {
      g.moveTo(x, fy + 6)
      g.lineTo(x + (rnd(x) - 0.5) * 6, fy - 20)
    }
    g.moveTo(0, fy - 12)
    g.lineTo(W, fy - 15)
    g.moveTo(0, fy - 4)
    g.lineTo(W, fy - 6)
    g.stroke()
    // footprints from night 3 on
    if (n >= 3) {
      g.fillStyle = '#5b7490'
      for (let i = 0; i < 26; i++) {
        const k = i / 26
        const y = hz + H * 0.03 + Math.pow(k, 1.7) * H * 0.5
        const s = 2 + k * 11
        g.beginPath()
        g.ellipse(W * (0.8 - k * 0.42) + (i % 2 ? s : -s) * 1.1, y, s * 0.42, s * 0.8, -0.5, 0, 7)
        g.fill()
      }
    }
    // him: nearer each night
    const near = [0.03, 0.075, 0.1, 0.14, 0.19, 0.26, 0][n - 1]
    const R = Math.min(W, H) * 0.24
    if (n < 7) {
      const foot = hz + H * near
      const h = H * (0.09 + near * 1.25)
      const d = Math.hypot(light.x * W - man.x * W, light.y * H - (foot - h * 0.5)) / R
      const want = d < 0.75 ? 0 : 1
      man.lit = d < 0.75 ? man.lit + 1 : 0
      man.seen += (want - man.seen) * (want ? 0.012 : 0.09)
      if (man.lit > 40 && man.seen < 0.03) {
        // caught in the light: he is somewhere else the next time you look
        const from = man.x
        man.x = 0.12 + Math.random() * 0.76
        if (Math.abs(man.x - light.x) < 0.25) man.x = (man.x + 0.45) % 0.9
        man.lit = 0
        // three slow steps in the snow, barely there on the first night, going where he will be
        if (!quiet()) for (let i = 0; i < 3; i++) play('passo-neve', { vol: 0.04 + near * 0.35, rate: 0.8, at: 0.2 + i * 0.62, pan: (from + ((man.x - from) * i) / 2) * 1.6 - 0.8 })
      }
      figure(man.x * W, foot, h, Math.min(1, man.seen))
    }
    for (const f of flakes) {
      if (!ctx.reduced) {
        f.y += 0.0011 * f.z
        f.x += Math.sin(now / 2600 + f.z * 9) * 0.00022
        if (f.y > 1) f.y = -0.02
      }
      g.globalAlpha = 0.25 + f.z * 0.5
      g.fillStyle = '#eef4fa'
      g.beginPath()
      g.arc(f.x * W, f.y * H, f.z * 1.9, 0, 7)
      g.fill()
    }
    g.globalAlpha = 1
    if (n === 7) {
      // at the glass. He arrives slowly while the light is elsewhere, and withdraws from it.
      const d = Math.abs(light.x - 0.64) * W
      man.seen += ((d < R ? 0 : 1) - man.seen) * (d < R ? 0.05 : 0.008)
      figure(W * 0.64, H * 1.55, H * 1.42, man.seen * 0.96)
      const br = g.createRadialGradient(W * 0.64, H * 0.3, 4, W * 0.64, H * 0.3, H * 0.13)
      br.addColorStop(0, `rgb(214 228 240 / ${0.24 * man.seen * (0.6 + 0.4 * Math.sin(now / 1500))})`)
      br.addColorStop(1, 'transparent')
      g.fillStyle = br
      g.fillRect(0, 0, W, H)
    }
    // window: frost in the corners, one mullion
    for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]] as const) {
      const fr = g.createRadialGradient(x, y, 0, x, y, Math.max(W, H) * 0.32)
      fr.addColorStop(0, 'rgb(206 224 240 / 0.3)')
      fr.addColorStop(1, 'transparent')
      g.fillStyle = fr
      g.fillRect(0, 0, W, H)
    }
    mullion()
  }

  const ceiling = (now: number, n: number) => {
    g.fillStyle = '#4c3a2a'
    g.fillRect(0, 0, W, H)
    const rows = 11
    const sr = Math.floor(step.x * rows)
    for (let i = 0; i < rows; i++) {
      const x = (i / rows) * W
      const press = i === sr ? step.k : 0
      g.fillStyle = ['#5b4632', '#543f2d', '#614b36'][i % 3]
      g.fillRect(x + 1.5, 0, W / rows - 3 + press * 2, H)
      g.fillStyle = `rgb(20 12 6 / ${0.18 + press * 0.3})`
      g.fillRect(x + 1.5, 0, W / rows - 3, H * 0.5 * press)
      g.strokeStyle = 'rgb(28 18 10 / 0.5)'
      g.lineWidth = 1
      for (let k = 0; k < 3; k++) {
        g.beginPath()
        const lx = x + (0.2 + rnd(i * 9 + k) * 0.6) * (W / rows)
        g.moveTo(lx, 0)
        g.bezierCurveTo(lx + 8, H * 0.3, lx - 8, H * 0.6, lx + 3, H)
        g.stroke()
      }
    }
    for (const y of [0.18, 0.62]) {
      g.fillStyle = '#2c2015'
      g.fillRect(0, H * y, W, H * 0.075)
      g.fillStyle = 'rgb(255 220 170 / 0.08)'
      g.fillRect(0, H * y, W, 3)
    }
    if (n >= 10) {
      // the attic hatch, bolted
      const hx = W * 0.62
      const s = Math.min(W, H) * 0.24
      g.fillStyle = '#3a2a1c'
      g.fillRect(hx, H * 0.3, s, s)
      g.strokeStyle = '#120b06'
      g.lineWidth = 4
      g.strokeRect(hx, H * 0.3, s, s)
      g.fillStyle = '#8d8f92'
      g.fillRect(hx - 12, H * 0.3 + s * 0.45, 46, 9)
    }
    // steps: one plank at a time. In the light they stop, then start again from the other side.
    if (now > step.next && !ctx.reduced) {
      const lit = Math.abs(light.x - step.x) < 0.09
      if (lit) {
        step.next = now + 3400
        step.dir *= -1
        step.x = step.dir > 0 ? 0.06 : 0.94
      } else {
        step.x += step.dir * (0.075 + Math.random() * 0.03)
        if (step.x > 0.96 || step.x < 0.04) {
          step.dir *= -1
          step.x = Math.max(0.05, Math.min(0.95, step.x))
        }
        step.k = 1
        step.next = now + 1050 + Math.random() * 500
        const pan = step.x * 1.6 - 0.8
        if (!quiet()) {
          note({ f: 74, to: 41, dur: 0.22, vol: 0.2, pan })
          hush({ f: 260, type: 'lowpass', dur: 0.12, vol: 0.12, pan })
          hush({ f: 900, to: 620, q: 9, dur: 0.35, vol: 0.02, at: 0.12, pan })
          // nights 8 and 9 on the snow of the roof; 10 and 11 on the boards of the attic
          if (n < 10) play('passo-neve', { vol: 0.12, rate: 0.72, pan })
          play('passo-madeira', { vol: n < 10 ? 0.05 : 0.15, rate: 0.76, pan })
        }
        for (let i = 0; i < 14; i++) dust.push({ x: step.x * W + (Math.random() - 0.5) * 50, y: H * 0.3 * Math.random(), v: 0.4 + Math.random(), a: 0.8 })
      }
    }
    step.k *= 0.94
    g.fillStyle = '#e7d3b4'
    dust = dust.filter((p) => (p.a -= 0.006) > 0)
    for (const p of dust) {
      p.y += p.v
      p.v += 0.02
      g.globalAlpha = p.a
      g.fillRect(p.x, p.y, 2, 2)
    }
    g.globalAlpha = 1
  }

  const room = (now: number) => {
    const el = ctx.reduced ? 40 : (now - t0) / 1000
    const dawn = Math.max(0, Math.min(1, (el - 17) / 8))
    g.fillStyle = '#1a2130'
    g.fillRect(0, 0, W, H)
    g.fillStyle = `rgb(150 175 200 / ${dawn * 0.4})`
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#131824'
    g.fillRect(0, H * 0.72, W, H)
    // door, with the hallway lamp behind it
    const dw = Math.min(W * 0.3, H * 0.32)
    const dx = W * 0.6
    const dh = H * 0.52
    const dy = H * 0.72 - dh
    g.fillStyle = '#0c1019'
    g.fillRect(dx - 8, dy - 8, dw + 16, dh + 8)
    g.fillStyle = '#2b3344'
    g.fillRect(dx, dy, dw, dh)
    g.strokeStyle = '#151b28'
    g.lineWidth = 3
    g.strokeRect(dx + dw * 0.14, dy + dh * 0.08, dw * 0.72, dh * 0.34)
    g.strokeRect(dx + dw * 0.14, dy + dh * 0.5, dw * 0.72, dh * 0.4)
    const glow = 1 - dawn
    g.fillStyle = `rgb(244 183 101 / ${glow})`
    g.fillRect(dx, H * 0.72 - 5, dw, 5)
    const fl = g.createLinearGradient(0, H * 0.72, 0, H * 0.9)
    fl.addColorStop(0, `rgb(244 183 101 / ${0.4 * glow})`)
    fl.addColorStop(1, 'transparent')
    g.fillStyle = fl
    g.beginPath()
    g.moveTo(dx, H * 0.72)
    g.lineTo(dx + dw, H * 0.72)
    g.lineTo(dx + dw * 1.35, H * 0.9)
    g.lineTo(dx - dw * 0.35, H * 0.9)
    g.fill()
    // two feet cross the light, wait, and go on
    const px = el < 6 ? -1 : el < 10 ? (el - 6) / 8 : el < 14 ? 0.5 : 0.5 + (el - 14) / 5
    if (px >= 0 && px <= 1.1) {
      g.fillStyle = '#0c1019'
      for (const o of [-0.09, 0.05]) {
        const x = dx + dw * (px + o)
        g.beginPath()
        g.moveTo(x, H * 0.72 - 5)
        g.lineTo(x + dw * 0.07, H * 0.72 - 5)
        g.lineTo(x + dw * 0.13, H * 0.88)
        g.lineTo(x - dw * 0.03, H * 0.88)
        g.fill()
      }
    }
    if (!ctx.reduced && now > step.next && el > 3 && el < 19 && !(el > 10 && el < 14)) {
      step.next = now + 1150
      if (!quiet()) {
        const pan = Math.max(-1, Math.min(1, px - 0.2))
        note({ f: 70, to: 40, dur: 0.24, vol: 0.22, pan })
        hush({ f: 700, to: 480, q: 8, dur: 0.4, vol: 0.02, at: 0.1 })
        play('passo-madeira', { vol: 0.13, rate: 0.74, pan })
      }
    }
    // the bed's foot, and at dawn a parcel
    g.fillStyle = '#0a0d15'
    g.fillRect(0, H * 0.6, W * 0.44, H * 0.4)
    g.fillStyle = `rgb(${70 + dawn * 60} ${84 + dawn * 66} ${108 + dawn * 66})`
    g.beginPath()
    g.moveTo(0, H * 0.56)
    g.quadraticCurveTo(W * 0.22, H * 0.52, W * 0.42, H * 0.6)
    g.lineTo(W * 0.42, H * 0.7)
    g.lineTo(0, H * 0.7)
    g.fill()
    if (dawn > 0) {
      const s = Math.min(W, H) * 0.11
      g.save()
      g.globalAlpha = dawn
      g.translate(W * 0.33, H * 0.575)
      g.rotate(0.06)
      g.fillStyle = '#7b6a55'
      g.beginPath()
      g.moveTo(-s, -s * 0.72)
      g.lineTo(s * 0.92, -s * 0.8)
      g.lineTo(s, 0.1 * s)
      g.lineTo(-s * 0.94, 0.14 * s)
      g.fill()
      g.strokeStyle = '#2b2119'
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(-s, -s * 0.3)
      g.lineTo(s, -s * 0.36)
      g.moveTo(0, -s * 0.78)
      g.lineTo(0.02 * s, s * 0.12)
      g.stroke()
      g.restore()
    }
    return dawn
  }

  const frame = (now: number) => {
    const n = getNight()
    if (n !== night) {
      night = n
      t0 = now
      man.seen = ctx.reduced ? 1 : 0
      man.x = 0.68
      step.next = now + 1800
      dust = []
    }
    light.x += (light.tx - light.x) * (ctx.reduced ? 1 : 0.09)
    light.y += (light.ty - light.y) * (ctx.reduced ? 1 : 0.09)
    g.clearRect(0, 0, W, H)
    if (n === 0) return drawDay(g, W, H, now, month, ctx.reduced, cv.offsetTop ? 0 : 76)
    let open = 0
    drawn = null
    if (n <= 7) field(now, n)
    else if (n <= 11) ceiling(now, n)
    else open = 0.55 + room(now) * 0.45
    // the lantern: everything outside it sinks into the dark
    const R = Math.min(W, H) * 0.24
    const sh = g.createRadialGradient(light.x * W, light.y * H, R * 0.35, light.x * W, light.y * H, R * 2.6)
    const dark = (1 - open) * 0.84
    sh.addColorStop(0, 'rgb(5 8 15 / 0)')
    sh.addColorStop(0.45, `rgb(5 8 15 / ${dark * 0.62})`)
    sh.addColorStop(1, `rgb(5 8 15 / ${dark})`)
    g.fillStyle = sh
    g.fillRect(0, 0, W, H)
    g.globalCompositeOperation = 'soft-light'
    const warm = g.createRadialGradient(light.x * W, light.y * H, 0, light.x * W, light.y * H, R * 1.2)
    warm.addColorStop(0, 'rgb(255 190 110 / 0.75)')
    warm.addColorStop(1, 'transparent')
    g.fillStyle = warm
    g.fillRect(0, 0, W, H)
    g.globalCompositeOperation = 'source-over'
    if (drawn) {
      rim(drawn)
      mullion()
    }
  }
  let raf = 0
  const loop = (now: number) => {
    if (!document.hidden) frame(now)
    raf = requestAnimationFrame(loop)
  }
  const redraw = () => ctx.reduced && frame(performance.now())
  if (ctx.reduced) frame(performance.now())
  else raf = requestAnimationFrame(loop)

  const aim = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect()
    light.tx = (e.clientX - r.left) / r.width
    light.ty = (e.clientY - r.top) / r.height
    redraw()
  }
  const keys = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[e.key]
    if (!d) return
    e.preventDefault()
    light.tx = Math.max(0, Math.min(1, light.tx + d[0]))
    light.ty = Math.max(0, Math.min(1, light.ty + d[1]))
    redraw()
  }
  const host = cv.parentElement!
  host.addEventListener('pointermove', aim)
  host.addEventListener('pointerdown', aim)
  cv.addEventListener('keydown', keys)
  ctx.onEnd(() => {
    cancelAnimationFrame(raf)
    ro.disconnect()
  })
  return { redraw }
}

export const view = () => {
  const tonight = yuleNight()
  const month = yuleNow().getMonth()
  /** Nights opened in any December, and what was looked at by day. */
  const read = () => getNote<number[]>('4666.nights', [])
  const looked = () => getNote<number[]>('4666.day', [])
  const isOpen = (n: number) => n <= tonight || read().includes(n)
  let shown = tonight
  return scpPage({
    id: '4666',
    body: (L) => {
      const s = T[L]
      const d = daysToYule()
      const left = d === 0 ? s.zero : d === 1 ? s.one : s.days.replace('{n}', String(d))
      const had = read().length
      return `<section class="y-win" aria-labelledby="y-h">
        <canvas tabindex="0" role="img" aria-label="${tonight ? s.canvas : s.day}"></canvas>
        ${tonight ? '' : `<div class="y-traces">${TRACES.map((t, i) => `<button type="button" data-t="${i}" style="left:${t.x * 100}%;top:${t.y * 100}%" aria-label="${s.look.replace('{t}', t.name[L])}"></button>`).join('')}</div>`}
        <div class="y-copy">
          ${tonight ? `<p class="y-how">${s.how}</p>` : ''}
          <h1 id="y-h">SCP-4666<small>${s.title}</small></h1>
          <div class="y-diary" aria-live="polite"></div>
          ${tonight ? '' : `<p class="y-left"><b>${left}</b> <button type="button" class="y-b y-back" hidden>${s.back}</button></p>`}
          <div class="y-nights" role="group" aria-label="${s.diary}">${NIGHTS.map((_, i) => `<button type="button" data-n="${i + 1}" ${isOpen(i + 1) ? '' : 'aria-disabled="true"'} aria-label="${(isOpen(i + 1) ? s.nightB : s.locked).replace('{n}', String(i + 1))}">${i + 1}</button>`).join('')}</div>
          <p class="y-wait" role="status"></p>
          <p class="y-note">${tonight ? `${tonight === 12 ? s.last : s.tonight} ${s.keep}` : `${s.diary}. ${had >= 12 ? s.every : had ? s.some.replace('{n}', String(had)) : s.none}`}</p>
        </div>
        ${
          getNote('4666.ok', false)
            ? ''
            : `<div class="y-warn"><h2>${s.warnT}</h2><p>${s.warn}</p><div><button type="button" class="y-b is-main y-go">${s.go}</button><a class="y-b" href="/">${s.leave}</a></div></div>`
        }
      </section>`
    },
    mount(ctx) {
      const s = T[ctx.L]
      const $ = <E extends HTMLElement>(q: string) => ctx.main.querySelector<E>(q)
      const heard = sounds()
      const { play } = heard
      const sc = scene($<HTMLCanvasElement>('canvas')!, ctx, () => shown, month, play)
      // the wind outside: open at the window, lower under the roof, almost nothing by day
      const blow = () => (shown === 0 ? 0.06 : shown < 8 ? 0.14 : shown < 12 ? 0.1 : 0.07)
      const wind = loop('vento', blow())
      ctx.onEnd(() => {
        wind.stop()
        heard.stop()
      })
      /** What the hand meets when you look at each trace by day. */
      const touch = [
        () => play('papel', { vol: 0.18 }),
        () => {},
        () => seasonOf(month) === 'winter' && [0, 0.6].forEach((at) => play('passo-neve', { vol: 0.1, at })),
        () => play('passo-madeira', { vol: 0.12, rate: 1.1 }),
        () => play('trinco', { vol: 0.18, rate: 0.9 }),
      ]
      let trace = -1
      const paint = () => {
        const box = $('.y-diary')!
        const day = shown === 0
        const seen = looked()
        wind.set(blow(), 2)
        const month1 = new Date(2024, month, 15).toLocaleDateString(ctx.L, { month: 'long' })
        box.innerHTML = day
          ? trace < 0
            ? `<b>${s.farm.replace('{m}', month1[0].toUpperCase() + month1.slice(1))}</b><p>${s.quiet}</p>`
            : `<b>${TRACES[trace].name[ctx.L]}</b><p>${traceText(trace, month)[ctx.L]}</p>${seen.length >= 5 ? `<p class="y-all">${s.all}</p>` : `<p class="y-ct">${s.count.replace('{n}', String(seen.length))}</p>`}`
          : `<b>${(tonight ? s.night : `${s.diary}, ${s.night.toLowerCase()}`).replace('{n}', String(shown))}</b><p>${NIGHTS[shown - 1][ctx.L]}</p>`
        const back = $('.y-back')
        if (back) back.hidden = day
        $('.y-win')!.classList.toggle('is-day', day)
        if (!tonight) $('canvas')!.setAttribute('aria-label', day ? s.day : s.canvas)
        ctx.main.querySelectorAll<HTMLElement>('.y-nights button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === shown)))
        ctx.main.querySelectorAll<HTMLElement>('.y-traces button').forEach((b, i) => {
          b.classList.toggle('is-seen', seen.includes(i))
          b.setAttribute('aria-pressed', String(i === trace))
        })
        if (!day && tonight && !read().includes(shown)) setNote('4666.nights', [...read(), shown].sort((a, b) => a - b))
        sc.redraw()
      }
      paint()
      ctx.main.addEventListener('click', (e) => {
        const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button')
        if (b?.dataset.t) {
          trace = Number(b.dataset.t)
          if (!looked().includes(trace)) setNote('4666.day', [...looked(), trace])
          paint()
          note({ f: 392, dur: 0.6, vol: 0.05, type: 'triangle' })
          hush({ f: 1600, to: 700, dur: 0.3, vol: 0.04 })
          touch[trace]()
        } else if (b?.matches('.y-back')) {
          shown = 0
          trace = -1
          paint()
          $('canvas')?.focus({ preventScroll: true })
        } else if (b?.dataset.n) {
          const wait = $('.y-wait')!
          wait.textContent = ''
          if (b.getAttribute('aria-disabled')) {
            wait.textContent = s.wait
            return
          }
          shown = Number(b.dataset.n)
          paint()
          hush({ f: 2400, to: 900, dur: 0.25, vol: 0.03 })
          heard.stop()
          play('papel', { vol: 0.16 })
          // the night the hatch was bolted from below
          if (shown === 10) play('trinco', { vol: 0.2, rate: 0.8, at: 0.5 })
        } else if (b?.matches('.y-go')) {
          setNote('4666.ok', true)
          $('.y-warn')?.remove()
          $('canvas')?.focus({ preventScroll: true })
        }
      })
    },
    scene: (c, out, noise) => {
      // wind against the glass, breathing in and out
      const n = noise()
      const f = c.createBiquadFilter()
      f.type = 'bandpass'
      f.frequency.value = 420
      f.Q.value = 1.6
      const g = c.createGain()
      g.gain.value = 0.07
      const lfo = c.createOscillator()
      lfo.frequency.value = 0.09
      const d = c.createGain()
      d.gain.value = 190
      lfo.connect(d).connect(f.frequency)
      n.connect(f).connect(g).connect(out)
      n.start()
      lfo.start()
      return { nodes: [n, lfo] }
    },
    file: {
      about: [
        { en: 'A very tall and very thin old man, between 2 and 2.3 metres, always seen without clothes, even in the snow. He can be almost anywhere north of 40° N from one moment to the next.', 'pt-BR': 'Um velho muito alto e muito magro, entre 2 e 2,3 metros, sempre visto sem roupa, mesmo na neve. Ele pode estar em quase qualquer lugar ao norte de 40° N, de um instante para o outro.' },
        { en: 'For twelve nights he stalks isolated homes with a child under eight. Children see him from nights 1 to 7. From 8 to 11 the family hears steps on the roof and smells something foul.', 'pt-BR': 'Por doze noites ele ronda casas isoladas em que mora uma criança com menos de oito anos. Da noite 1 à 7, as crianças o veem. Da 8 à 11, a família ouve passos no telhado e sente um cheiro ruim.' },
        { en: 'On night 12 most families are killed and one child is taken. In about 15% of the cases nobody is hurt, and he leaves toys by the beds. The children he has taken are the ones who make them. Nobody knows what decides it.', 'pt-BR': 'Na noite 12, a maioria das famílias é morta e uma criança é levada. Em cerca de 15% dos casos ninguém se fere, e ele deixa brinquedos ao pé das camas. Quem faz os brinquedos são as crianças que ele levou. Ninguém sabe o que decide isso.' },
      ],
      contain: [
        { en: 'It is not contained. The Foundation watches the internet and police channels for reports of stalking near families with small children, and sends the nearest task force.', 'pt-BR': 'Ele não está contido. A Fundação vigia a internet e os canais da polícia atrás de relatos de perseguição a famílias com crianças pequenas, e manda a força-tarefa mais próxima.' },
        { en: 'The public is told these were ordinary break-ins.', 'pt-BR': 'Para o público, são divulgados como invasões comuns.' },
      ],
    },
    ours: { en: 'The diary, the farm in the other months, the family, his dislike of the lantern and the place on our map are SCPVerse creations.', 'pt-BR': 'O diário, a fazenda nos outros meses, a família, a lanterna que o afasta e o ponto no nosso mapa são criação do SCPVerse.' },
    warn: { en: 'The original describes torture and the death of children in detail.', 'pt-BR': 'O original descreve em detalhe tortura e morte de crianças.' },
  })
}
