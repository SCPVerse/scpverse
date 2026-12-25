// SCP-895 (M12): one room, seen twice. Through the glass there is a closed oak coffin and nothing else, ever.
// The camera shows the same room and is wrong about it, more so the closer it gets. You pull the frame between
// the two, push the camera along its rail, sign for the last stretch, and the guard cuts the signal for you.
// The room is one three.js scene. The glass side never changes, so it is drawn once and kept; only the camera's
// picture is drawn again, at the pace of a cheap camera. In calm mode (or
// without WebGL) the camera half is written down instead. No faces, no gore, no sudden cuts: every change fades in.
import './scp895.css'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { onCalm, reducedMotion } from '../../ui/calm'
import { hush, note } from '../../audio/sound'
import { hush as shush, loop as around, sfx, voice } from '../../audio/samples'
import type { Lang } from '../../i18n'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const HERE = [
  x('Look at the same room through the glass and through the camera, and compare.', 'Olhe a mesma sala pelo vidro e pela câmera, e compare.'),
  x('Drag the frame in the middle, or use the two buttons. On a keyboard, the arrow keys move it.', 'Arraste a divisória do meio, ou use os dois botões. No teclado, as setas movem ela.'),
  x('The camera can move closer: 50, 10 and 5 metres. The closer it is, the worse the picture gets, and the longer it stays wrong.', 'A câmera pode chegar mais perto: 50, 10 e 5 metros. Quanto mais perto, pior a imagem, e por mais tempo.'),
  x('Past the red line on the rail it takes two signatures. At 5 metres the guard cuts the signal for you after a few seconds.', 'Depois da linha vermelha do trilho, só com duas assinaturas. A 5 metros, a guarda corta o sinal por você depois de alguns segundos.'),
]
const T = {
  en: {
    glass: 'Through the glass', cam: 'Through the camera', split: 'Frame between the glass and the camera', half: 'half and half', rail: 'Camera distance', by: 'The guard, over the intercom',
    room: 'A quiet room with rose-coloured walls, two candles and a carved oak coffin, closed.', said: 'The camera', none: 'No signal', on: 'The camera is on.', shot: 'Camera 1',
    hello: 'It is a closed coffin. The camera says otherwise. Pull the frame and see.', look: 'There is nothing here. Look with your eyes.',
    pull: 'You can pull it. The frame slides both ways.', push: 'The camera runs on the rail down there. I would leave it where it is.', wait: 'Past the red line it takes two level 3 signatures.', near: 'I have been in there many times. It is only a coffin.',
    slip: 'Camera past the red line', one: 'Level 3. The person who signed no longer works here.', two: 'Level 3. Sign here', go: 'Send the camera in', stay: 'Leave it here', slipSay: 'The first signature was already there when I started.',
    shift: 'My shift is four hours. They made it shorter because of this one.',
    cut: 'That is enough. I am cutting it.', after: 'I switched it off. You can look again.', log: 'The guard’s logbook', a: 'The camera showed', b: 'I saw', shut: 'A closed coffin.', again: 'Switch the camera back on', foot: 'Signal cut by me. The person watching goes for evaluation.', zoom: { 50: '12× zoom', 10: '2× zoom', 5: 'no zoom' },
  },
  'pt-BR': {
    glass: 'Pelo vidro', cam: 'Pela câmera', split: 'Divisória entre o vidro e a câmera', half: 'metade de cada', rail: 'Distância da câmera', by: 'Quem está de guarda, pelo interfone',
    room: 'Uma sala quieta, de paredes cor-de-rosa, com duas velas e um caixão de carvalho entalhado, fechado.', said: 'A câmera', none: 'Sem sinal', on: 'A câmera está ligada.', shot: 'Câmera 1',
    hello: 'É um caixão fechado. A câmera diz outra coisa. Puxe a divisória e veja.', look: 'Aqui não tem nada. Olhe com os olhos.',
    pull: 'Pode puxar. A divisória corre para os dois lados.', push: 'A câmera anda no trilho aí embaixo. Eu deixaria onde está.', wait: 'Depois da linha vermelha, só com duas assinaturas de nível 3.', near: 'Já entrei aí dentro muitas vezes. É só um caixão.',
    slip: 'Câmera depois da linha vermelha', one: 'Nível 3. Quem assinou não trabalha mais aqui.', two: 'Nível 3. Assine aqui', go: 'Mandar a câmera', stay: 'Deixar onde está', slipSay: 'A primeira assinatura já estava aí quando eu entrei.',
    shift: 'Meu turno é de quatro horas. Encurtaram por causa deste aqui.',
    cut: 'Já chega. Vou cortar.', after: 'Desliguei. Pode olhar de novo.', log: 'Caderno da guarda', a: 'A câmera mostrou', b: 'Eu vi', shut: 'Um caixão fechado.', again: 'Religar a câmera', foot: 'Sinal cortado por mim. Quem estava assistindo segue para avaliação.', zoom: { 50: 'zoom de 12×', 10: 'zoom de 2×', 5: 'sem zoom' },
  },
}
type Dist = 50 | 10 | 5
const DISTS: Dist[] = [50, 10, 5]
interface Beat {
  id: 'still' | 'clock' | 'shadows' | 'lid' | 'turn' | 'long' | 'dark'
  /** Where the camera has to be, and for how many seconds you have to have watched there. */
  at: Dist
  t: number
  /** What the camera shows, for calm mode and for whoever listens. */
  cam: Text
  /** What the guard answers. */
  say: Text
  /** What the guard says when you go back to the glass to check. */
  see?: Text
  /** Short, for the logbook. */
  log?: Text
}
const BEATS: Beat[] = [
  { id: 'still', at: 50, t: 0.4, cam: x('A closed coffin and two candles, in grey. The picture hisses a little.', 'Um caixão fechado e duas velas, em cinza. A imagem chia um pouco.'), say: x('There is nothing here. Look with your eyes.', 'Aqui não tem nada. Olhe com os olhos.') },
  { id: 'clock', at: 50, t: 5, cam: x('The clock on the picture went past 60 seconds and kept counting.', 'O relógio da imagem passou dos 60 segundos e continuou contando.'), say: x('My watch is fine. I have just looked at it.', 'O meu relógio está certo. Acabei de olhar.'), see: x('See? On this side a minute still has sixty seconds.', 'Viu? Deste lado, um minuto ainda tem sessenta segundos.'), log: x('A minute that did not end.', 'Um minuto que não acabava.') },
  { id: 'shadows', at: 10, t: 0.8, cam: x('There is a large shadow on the wall. It goes and comes back. Nothing in the room is casting it.', 'Tem uma sombra grande na parede. Ela some e volta. Nada na sala está fazendo essa sombra.'), say: x('The wall is clean. It is only wallpaper.', 'A parede está limpa. É só papel de parede.'), see: x('See? A clean wall. The camera is the only one who sees it.', 'Viu? Parede limpa. Só a câmera enxerga aquilo.'), log: x('A shadow on the wall.', 'Uma sombra na parede.') },
  { id: 'lid', at: 10, t: 6, cam: x('The lid is not quite shut.', 'A tampa não está bem fechada.'), say: x('It is shut. I am looking at it.', 'Está fechada. Estou olhando para ela.'), see: x('See? Shut. All the seals are whole.', 'Viu? Fechada. Os lacres estão todos inteiros.'), log: x('A lid not quite shut.', 'Uma tampa mal fechada.') },
  { id: 'turn', at: 5, t: 0.8, cam: x('The coffin is facing the other way.', 'O caixão está virado para o outro lado.'), say: x('It has not moved.', 'Ele não saiu do lugar.'), see: x('See? The same as before. Nobody has touched it.', 'Viu? Do mesmo jeito. Ninguém encostou nele.'), log: x('A coffin facing the other way.', 'Um caixão virado para o outro lado.') },
  { id: 'long', at: 5, t: 5, cam: x('The far wall is further away than before, and still going.', 'A parede do fundo está mais longe do que antes, e continua indo.'), say: x('Eight paces to the wall. It has always been eight.', 'São oito passos até a parede. Sempre foram oito.'), see: x('See? The wall is where it always was.', 'Viu? A parede está onde sempre esteve.'), log: x('A room with no end.', 'Uma sala sem fim.') },
  { id: 'dark', at: 5, t: 9, cam: x('The walls are running dark. The lid is open and there is only black inside.', 'As paredes escorrem, escuras. A tampa está aberta, e dentro só tem preto.'), say: x('It is dry. It is shut. That is enough.', 'Está seco. Está fechado. Já chega.'), see: x('See? Dry. You can breathe.', 'Viu? Seco. Pode respirar.'), log: x('Walls running dark.', 'Paredes escorrendo.') },
]
const CUT_AT = 14

// ------------------------------------------------------------------ the room
/** How wrong the picture is. All zero is the truth, and the glass only ever shows zero. */
interface Wrong { shadows: number; lid: number; turn: number; long: number; drip: number; noise: number }
const TRUE: Wrong = { shadows: 0, lid: 0, turn: 0, long: 0, drip: 0, noise: 0 }
interface Room {
  /** cut: where the frame is, 0…1. */
  /** aside: 0…1, the glass view moves over to leave room for the logbook. */
  frame(o: { t: number; dt: number; cut: number; aside: number; wrong: Wrong; dist: Dist; camera: boolean; calm: boolean }): void
  size(): void
  /** Resolves when the graphics card has the room ready: until then nothing is drawn, and the page is not held up. */
  ready: Promise<unknown>
  end(): void
}

const paint = (w: number, h: number, fn: (g: CanvasRenderingContext2D) => void, rx = 1, ry = 1) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  fn(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(rx, ry)
  t.anisotropy = 8
  return t
}
const rnd = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}
/** Rose damask: a pointed leaf frame with a flower in it, printed one tone up from the wall. */
const damask = () => paint(256, 384, (g) => {
  g.fillStyle = '#a84a72'
  g.fillRect(0, 0, 256, 384)
  const motif = (cx: number, cy: number) => {
    g.save()
    g.translate(cx, cy)
    g.strokeStyle = g.fillStyle = '#c96f92'
    g.lineWidth = 5
    for (const m of [1, -1]) {
      g.beginPath()
      g.moveTo(0, -150)
      g.bezierCurveTo(m * 20, -100, m * 98, -80, m * 88, 0)
      g.bezierCurveTo(m * 80, 60, m * 24, 80, 0, 142)
      g.stroke()
      for (const [y, l, a] of [[-88, 30, 0.7], [-44, 38, 0.95], [10, 40, 1.35], [58, 32, 1.9]]) {
        g.save()
        g.translate(m * 16, y)
        g.rotate(m * a)
        g.beginPath()
        g.ellipse(0, -l / 2, 8, l / 2, 0, 0, 7)
        g.fill()
        g.restore()
      }
    }
    for (let i = 0; i < 6; i++) {
      g.save()
      g.rotate((i * Math.PI) / 3)
      g.beginPath()
      g.ellipse(0, -17, 9, 15, 0, 0, 7)
      g.fill()
      g.restore()
    }
    g.fillStyle = '#a84a72'
    g.beginPath()
    g.arc(0, 0, 8, 0, 7)
    g.fill()
    g.restore()
  }
  motif(128, 192)
  for (const [a, b] of [[0, 0], [256, 0], [0, 384], [256, 384]]) motif(a, b)
}, 5, 1.6)
const oak = (dark = 0) => paint(512, 512, (g) => {
  g.fillStyle = dark ? '#9a5f2a' : '#c8893f'
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 190; i++) {
    const y = rnd(i) * 512
    const a = 4 + rnd(i + 200) * 12
    g.strokeStyle = rnd(i + 90) < 0.6 ? `rgb(92 48 16 / ${0.12 + rnd(i + 5) * 0.28})` : `rgb(244 196 120 / ${0.1 + rnd(i + 7) * 0.2})`
    g.lineWidth = 0.7 + rnd(i + 33) * 2.4
    g.beginPath()
    for (let q = 0; q <= 512; q += 16) g.lineTo(q, y + Math.sin((q / 512) * Math.PI * 2 + i * 0.15) * a * 0.5)
    g.stroke()
  }
  // the flecks that say oak
  g.fillStyle = 'rgb(80 40 14 / 0.4)'
  for (let i = 0; i < 420; i++) g.fillRect(rnd(i + 1) * 512, rnd(i + 2000) * 512, 5 + rnd(i + 9) * 15, 1.2)
}, 0.8, 0.8)
const tiles = () => paint(512, 512, (g) => {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const k = rnd(i * 7 + j * 13)
    g.fillStyle = (i + j) % 2 ? `rgb(${236 - k * 10} ${219 - k * 12} ${196 - k * 14})` : `rgb(${150 - k * 14} ${84 - k * 10} ${84 - k * 8})`
    g.fillRect(i * 128, j * 128, 128, 128)
    g.strokeStyle = 'rgb(70 30 30 / 0.5)'
    g.lineWidth = 3
    g.strokeRect(i * 128, j * 128, 128, 128)
  }
}, 5, 10)

/** The outline of the coffin, seen from above: head on the left, shoulders, foot on the right. */
const outline = (k: number, len = 1) => {
  const s = new THREE.Shape()
  const P: [number, number][] = [[-1.1, -0.27], [-0.52, -0.43], [1.1, -0.23], [1.1, 0.23], [-0.52, 0.43], [-1.1, 0.27]]
  const off = (k - 1) * 0.43
  P.forEach(([a, b], i) => s[i ? 'lineTo' : 'moveTo']((a + Math.sign(a + 0.52 || 0) * off * (a === -0.52 ? 0 : 1)) * len, b + Math.sign(b) * off))
  s.closePath()
  return { s, P }
}

function build(cv: HTMLCanvasElement): Room | null {
  let gl: THREE.WebGLRenderer
  try {
    // only flat pictures reach the canvas: the smoothing happens where the room is drawn
    gl = new THREE.WebGLRenderer({ canvas: cv, antialias: false })
  } catch {
    return null
  }
  /** A telephone: fewer pixels where nobody sees the difference. */
  const small = matchMedia('(pointer: coarse)').matches || innerWidth < 720
  gl.shadowMap.enabled = true
  gl.shadowMap.type = THREE.PCFShadowMap
  gl.shadowMap.autoUpdate = false
  gl.toneMapping = THREE.ACESFilmicToneMapping
  gl.toneMappingExposure = 1.12
  gl.setScissorTest(true)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#2a0d14')
  const trash: { dispose(): void }[] = []
  const keep = <A extends { dispose(): void }>(o: A) => (trash.push(o), o)
  const std = (o: THREE.MeshStandardMaterialParameters) => {
    if (o.map) keep(o.map)
    return keep(new THREE.MeshStandardMaterial(o))
  }
  const add = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D, at: [number, number, number] = [0, 0, 0], shadow = 3) => {
    const o = new THREE.Mesh(keep(g), m)
    o.position.set(...at)
    o.castShadow = !!(shadow & 1)
    o.receiveShadow = !!(shadow & 2)
    to.add(o)
    return o
  }

  // ---- walls and floor. The red line is ten metres away, outside the picture: it is drawn on the rail
  const W = 7.4
  const TOP = 3.7
  const BACK = -3.9
  const DEEP = 16
  const paper = std({ map: damask(), roughness: 0.92 })
  const sideTex = damask()
  sideTex.repeat.set(12, 1.6)
  const paperSide = std({ map: sideTex, roughness: 0.92 })
  const cream = std({ color: '#ecd3b4', roughness: 0.7 })
  const back = new THREE.Group()
  scene.add(back)
  add(new THREE.PlaneGeometry(W, TOP), paper, back, [0, TOP / 2, 0], 2)
  add(new THREE.BoxGeometry(W, 0.92, 0.05), cream, back, [0, 0.46, 0.02], 2)
  add(new THREE.BoxGeometry(W, 0.07, 0.12), cream, back, [0, 0.95, 0.04], 3)
  add(new THREE.BoxGeometry(W, 0.16, 0.09), cream, back, [0, 0.08, 0.05], 2)
  for (let i = 0; i < 7; i++) add(new THREE.BoxGeometry(0.78, 0.52, 0.03), cream, back, [(i - 3) * 1.02, 0.52, 0.06], 2)
  add(new THREE.BoxGeometry(W, 0.12, 0.14), cream, back, [0, TOP - 0.06, 0.05], 2)
  for (const m of [-1, 1]) {
    const L = DEEP + 6
    const z = 6 - L / 2
    const p = add(new THREE.PlaneGeometry(L, TOP), paperSide, scene, [m * (W / 2), TOP / 2, z], 2)
    p.rotation.y = (-m * Math.PI) / 2
    add(new THREE.BoxGeometry(0.05, 0.92, L), cream, scene, [m * (W / 2 - 0.02), 0.46, z], 2)
    add(new THREE.BoxGeometry(0.12, 0.07, L), cream, scene, [m * (W / 2 - 0.04), 0.95, z], 2)
    for (let i = 0; i < 18; i++) add(new THREE.BoxGeometry(0.03, 0.52, 0.78), cream, scene, [m * (W / 2 - 0.06), 0.52, 4 - i * 1.02], 2)
  }
  const floorTex = tiles()
  const floor = add(new THREE.PlaneGeometry(W, DEEP + 6), std({ map: floorTex, roughness: 0.55 }), scene, [0, 0, 6 - (DEEP + 6) / 2], 2)
  floorTex.repeat.set(3.7, 11)
  floor.rotation.x = -Math.PI / 2
  const ceil = add(new THREE.PlaneGeometry(W, DEEP + 6), std({ color: '#d9a598', roughness: 0.95 }), scene, [0, TOP, 6 - (DEEP + 6) / 2], 0)
  ceil.rotation.x = Math.PI / 2

  // ---- the coffin on its block
  const wood = std({ map: oak(), roughness: 0.5 })
  const wood2 = std({ map: oak(1), roughness: 0.55 })
  const brass = std({ color: '#e0b04c', roughness: 0.32, metalness: 0.75, emissive: '#3a2203' })
  const wax = std({ color: '#a3121f', roughness: 0.4 })
  const cloth = std({ color: '#f3dfc6', roughness: 0.95 })
  add(new THREE.BoxGeometry(2.9, 0.44, 1.36), cloth, scene, [0, 0.22, -1.5])
  add(new THREE.BoxGeometry(3.02, 0.07, 1.48), cream, scene, [0, 0.475, -1.5])
  add(new THREE.BoxGeometry(3.02, 0.08, 1.48), cream, scene, [0, 0.04, -1.5])
  const coffin = new THREE.Group()
  coffin.position.set(0, 0.51, -1.5)
  scene.add(coffin)
  const slab = (k: number, y: number, h: number, m: THREE.Material, to: THREE.Object3D, bevel = 0.012) => {
    const g = new THREE.ExtrudeGeometry(outline(k).s, { depth: h, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, steps: 1 })
    g.rotateX(-Math.PI / 2)
    return add(g, m, to, [0, y, 0])
  }
  slab(1.1, 0.012, 0.05, wood2, coffin)
  slab(1.03, 0.08, 0.035, wood, coffin)
  slab(0.97, 0.12, 0.34, wood, coffin, 0.004)
  slab(1.05, 0.455, 0.035, wood2, coffin)
  slab(0.88, 0.501, 0.002, keep(new THREE.MeshBasicMaterial({ color: '#000' })), coffin, 0.001)
  // the lid turns on its far edge
  const lid = new THREE.Group()
  lid.position.set(0, 0.506, -0.43)
  coffin.add(lid)
  const top = new THREE.Group()
  top.position.z = 0.43
  lid.add(top)
  slab(1.11, 0.012, 0.04, wood2, top)
  slab(1, 0.066, 0.03, wood, top)
  slab(0.8, 0.1, 0.035, wood, top, 0.03)
  slab(0.62, 0.166, 0.008, wood2, top, 0.012)
  // ---- the carving: arches and flowers round the sides, a long branch on the lid
  const leaf = keep(new THREE.SphereGeometry(1, 10, 8))
  const spots: THREE.Matrix4[] = []
  const lidSpots: THREE.Matrix4[] = []
  const arches: THREE.Matrix4[] = []
  const posts: THREE.Matrix4[] = []
  const O = new THREE.Object3D()
  const flower = (base: THREE.Matrix4, r: number, n: number, out: THREE.Matrix4[], deep = 0.3) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      O.position.set(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, 0)
      O.rotation.set(0, 0, a)
      O.scale.set(r * 0.46, r * 0.27, r * deep)
      O.updateMatrix()
      out.push(base.clone().multiply(O.matrix))
    }
    O.position.set(0, 0, r * 0.1)
    O.rotation.set(0, 0, 0)
    O.scale.setScalar(r * 0.26)
    O.updateMatrix()
    out.push(base.clone().multiply(O.matrix))
  }
  const { P } = outline(1)
  P.forEach(([ax, az], i) => {
    const [bx, bz] = P[(i + 1) % P.length]
    // the outline is drawn on paper and laid down, so its y is -z here
    const [A, B] = [new THREE.Vector3(ax, 0, -az), new THREE.Vector3(bx, 0, -bz)]
    const len = A.distanceTo(B)
    const n = Math.max(1, Math.round(len / 0.27))
    const dir = B.clone().sub(A).normalize()
    const nor = new THREE.Vector3(-dir.z, 0, dir.x)
    if (nor.dot(A.clone().add(B)) < 0) nor.negate()
    for (let k = 0; k < n; k++) {
      const p = A.clone().lerp(B, (k + 0.5) / n).addScaledVector(nor, -0.004)
      const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0).cross(nor), new THREE.Vector3(0, 1, 0), nor)
      m.setPosition(p.x, 0.27, p.z)
      flower(m, 0.062, 6, spots)
      const w = (len / n) * 0.4
      O.rotation.set(0, 0, 0)
      O.position.set(0, 0.045, 0)
      O.scale.set(w, w, 0.1)
      O.updateMatrix()
      arches.push(m.clone().multiply(O.matrix))
      O.scale.setScalar(1)
      for (const s of [-1, 1]) {
        O.position.set(s * w, -0.05, 0)
        O.updateMatrix()
        posts.push(m.clone().multiply(O.matrix))
      }
    }
  })
  const flat = (px: number, pz: number, rot = 0) => new THREE.Matrix4().makeRotationX(-Math.PI / 2).multiply(new THREE.Matrix4().makeRotationZ(rot)).setPosition(px, 0.196, pz)
  flower(flat(-0.5, 0), 0.19, 8, lidSpots, 0.18)
  flower(flat(-0.5, 0, 0.4), 0.115, 6, lidSpots, 0.4)
  flower(flat(0.93, 0), 0.07, 6, lidSpots)
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
    O.position.set(-0.24 + i * 0.125, 0.194, s * (0.062 - i * 0.0022))
    O.rotation.set(0, s * (0.75 + (i % 2) * 0.12), 0)
    O.scale.set(0.068 - i * 0.002, 0.014, 0.022)
    O.updateMatrix()
    lidSpots.push(O.matrix.clone())
  }
  const stem = add(new THREE.CylinderGeometry(0.011, 0.014, 1.28, 7), wood2, top, [0.24, 0.193, 0])
  stem.rotation.z = Math.PI / 2
  const arch = keep(new THREE.TorusGeometry(1, 0.13, 6, 16, Math.PI))
  const pillar = keep(new THREE.CylinderGeometry(0.013, 0.016, 0.19, 7))
  for (const [g, list, to] of [[leaf, spots, coffin], [leaf, lidSpots, top], [arch, arches, coffin], [pillar, posts, coffin]] as const) {
    const im = new THREE.InstancedMesh(g, wood2, list.length)
    list.forEach((m, i) => im.setMatrixAt(i, m))
    im.castShadow = im.receiveShadow = true
    to.add(im)
    keep(im)
  }
  // handles, and the seals that keep it shut
  for (const [px, pz, r] of [[-0.12, 0.375, -0.123], [0.56, 0.29, -0.123]] as const) for (const s of [1, -1]) {
    const h = add(new THREE.TorusGeometry(0.075, 0.014, 8, 18, Math.PI), brass, coffin, [px, 0.33, s * (pz + 0.035)])
    h.rotation.set(Math.PI, s * -r, 0)
  }
  for (const [px, pz] of [[-0.72, 0.4], [0.24, 0.37], [0.86, 0.29]]) {
    const w = add(new THREE.CylinderGeometry(0.05, 0.055, 0.03, 20), wax, coffin, [px, 0.475, pz])
    w.rotation.x = Math.PI / 2
  }

  // ---- two candles on tall stands
  const glow = keep(paint(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 2, 64, 64, 64)
    r.addColorStop(0, 'rgb(255 226 160 / .95)')
    r.addColorStop(0.25, 'rgb(255 176 96 / .42)')
    r.addColorStop(1, 'rgb(255 130 70 / 0)')
    g.fillStyle = r
    g.fillRect(0, 0, 128, 128)
  }))
  const stand = new THREE.LatheGeometry([[0.001, 0], [0.24, 0], [0.24, 0.03], [0.12, 0.07], [0.05, 0.13], [0.03, 0.3], [0.05, 0.36], [0.026, 0.42], [0.024, 0.86], [0.055, 0.92], [0.026, 0.98], [0.03, 1.2], [0.12, 1.27], [0.125, 1.3], [0.03, 1.29], [0.03, 1.32], [0.001, 1.32]].map(([a, b]) => new THREE.Vector2(a, b)), 28)
  const wick = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 4.4, 2.2) }))
  const halo = keep(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }))
  const candles = [-1, 1].map((s) => {
    const g = new THREE.Group()
    g.position.set(s * 2.02, 0, s < 0 ? -2.0 : -1.85)
    scene.add(g)
    add(stand, brass, g)
    add(new THREE.CylinderGeometry(0.036, 0.04, 0.34, 18), std({ color: '#fff3da', roughness: 0.6, emissive: '#6b3b12' }), g, [0, 1.48, 0], 0)
    const f = add(new THREE.SphereGeometry(0.03, 12, 12), wick, g, [0, 1.72, 0], 0)
    f.scale.set(0.8, 2.3, 0.8)
    const sp = new THREE.Sprite(halo)
    sp.position.set(0, 1.73, 0)
    sp.scale.setScalar(1.15)
    g.add(sp)
    const p = new THREE.PointLight('#ffc48e', 6, 0, 1.7)
    p.position.set(0, 1.8, 0.12)
    g.add(p)
    return { g, f, p, sp }
  })
  const sky = new THREE.HemisphereLight('#ffe6d8', '#96504e', 1.15)
  scene.add(sky)
  // a little light from our side of the glass
  const front = new THREE.DirectionalLight('#ffdcc6', 0.75)
  front.position.set(1.5, 2.4, 6)
  scene.add(front)
  const beam = (px: number, py: number, pz: number, power: number, color = '#ffd0a2') => {
    const s = new THREE.SpotLight(color, power, 0, 1.12, 0.9, 1.6)
    s.position.set(px, py, pz)
    s.target.position.set(0, 0.6, -1.5)
    s.castShadow = true
    s.shadow.mapSize.setScalar(small ? 512 : 1024)
    s.shadow.camera.near = 0.2
    s.shadow.camera.far = 14
    s.shadow.bias = -0.0008
    s.shadow.normalBias = 0.02
    s.shadow.radius = 5
    scene.add(s, s.target)
    return s
  }
  const own = [beam(-2.0, 1.86, -1.55, 26), beam(2.0, 1.86, -1.4, 26)]
  // two more, from nowhere: only the camera has them
  const ghosts = [beam(-1.35, 0.62, 1.7, 0, '#ffffff'), beam(1.7, 0.7, 1.5, 0, '#ffffff')]
  ghosts.forEach((g) => g.target.position.set(0, 1.1, -3))

  // ---- what runs down the walls, on the camera only
  const dripMat = keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uD: { value: 0 }, uN: { value: 34 }, uS: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 v; uniform float uD, uN, uS;
      float h(float n){ return fract(sin(n * 91.7 + uS) * 43758.5); }
      void main(){ float a = 0.;
        for (float k = 0.; k < 2.; k++) { float q = v.x * uN * (1. + k * .7) + k * 3.3, i = floor(q), r = h(i + k * 50.);
          float len = uD * (.25 + .85 * r) * step(.35, h(i + 9. + k)), y = 1. - v.y, w = .13 + .2 * h(i + 4.) - .08 * smoothstep(0., len, y);
          float d = abs(fract(q) - .5 + .06 * sin(y * 9. + i)); a = max(a, smoothstep(w, w - .1, d) * smoothstep(len + .004, len - .03, y) * step(.001, len)); }
        gl_FragColor = vec4(.012, .008, .012, a * .9); }`,
  }))
  const drips = [
    add(new THREE.PlaneGeometry(W, TOP), dripMat, back, [0, TOP / 2, 0.1], 0),
    ...[-1, 1].map((m) => {
      const p = add(new THREE.PlaneGeometry(9, TOP), dripMat, scene, [m * (W / 2 - 0.12), TOP / 2, -1], 0)
      p.rotation.y = (-m * Math.PI) / 2
      return p
    }),
  ]

  // ---- what never moves by itself becomes one piece for each material: the room was sixty boxes, drawn one by one and
  // again for each shadow
  for (const g of [scene, back, coffin, top, ...candles.map((c) => c.g)]) {
    const kin = new Map<string, THREE.Mesh[]>()
    for (const o of g.children) {
      if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || o.children.length || (o.material as THREE.Material).transparent || candles.some((c) => c.f === o)) continue
      const k = `${(o.material as THREE.Material).id} ${o.castShadow} ${o.receiveShadow} ${!!o.geometry.index}`
      kin.set(k, [...(kin.get(k) ?? []), o])
    }
    for (const list of kin.values()) {
      if (list.length < 2) continue
      const one = mergeGeometries(list.map((o) => (o.updateMatrix(), o.geometry.clone().applyMatrix4(o.matrix))))
      if (!one) continue
      const [first] = list
      add(one, first.material as THREE.Material, g, [0, 0, 0], (first.castShadow ? 1 : 0) + (first.receiveShadow ? 2 : 0))
      g.remove(...list)
    }
  }

  // ---- the camera's picture, and the cheap tube it is shown on
  const rt = keep(new THREE.WebGLRenderTarget(640, 400, { type: THREE.HalfFloatType, samples: small ? 0 : 2 }))
  const tube = keep(new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { uM: { value: rt.texture }, uT: { value: 0 }, uN: { value: 0 }, uR: { value: new THREE.Vector2(640, 400) }, uDim: { value: 1 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D uM; uniform float uT, uN, uDim; uniform vec2 uR;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.54); }
      float l(vec2 p){ return dot(texture2D(uM, p).rgb, vec3(.34, .5, .16)); }
      void main(){ vec2 p = v; float t = floor(uT * 12.);
        // a slow roll that bends the lines, wider the closer the camera is
        float roll = exp(-pow((fract(v.y + uT * .045) - .5) * 9., 2.));
        p.x += (roll * .012 + .0012 * sin(v.y * 90. + uT * 1.3)) * uN;
        float a = l(p); a = mix(a, (l(p + vec2(.006 * uN, 0.)) + l(p - vec2(.01 * uN, 0.))) * .5, .5 * uN);
        a = a / (a + .55) * 1.42; a = smoothstep(.02, 1.02, a);
        a += (h(floor(v * uR * 1.4) + t) - .5) * (.07 + .1 * uN) + roll * .05 * uN;
        a *= .94 + .06 * sin(v.y * uR.y * 3.14159);
        vec2 c = v - .5; a *= 1. - dot(c, c) * .95; a *= uDim;
        gl_FragColor = vec4(vec3(.80, .93, .86) * a + vec3(.02, .035, .03), 1.); }`,
  }))
  // ---- the glass: one photograph of the true room, with the two flames alive on top of it
  const plate = keep(new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 }))
  const pane = keep(new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { uM: { value: plate.texture }, uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uR: { value: 1 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D uM; uniform vec3 uA, uB; uniform float uR;
      float g(vec3 c){ vec2 d = (v - c.xy) * vec2(uR, 1.); return c.z * exp(-dot(d, d) * 9.); }
      void main(){ gl_FragColor = vec4(texture2D(uM, v).rgb * (1. + g(uA) + g(uB)), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }))
  const quad = new THREE.Mesh(keep(new THREE.PlaneGeometry(2, 2)), tube)
  quad.frustumCulled = false
  const post = new THREE.Scene()
  post.add(quad)
  const flatCam = new THREE.Camera()

  const eye = new THREE.PerspectiveCamera(34, 1, 0.1, 40)
  const lens = new THREE.PerspectiveCamera(34, 1, 0.1, 40)
  let w = 2
  let h = 2
  // a slow machine gets fewer pixels, never fewer frames
  let ease = 1
  let slow = 16
  /** The photograph has to be taken again. */
  let stale = true
  let off = 0
  /** Seconds until the camera sends its next picture. */
  let wait = 0
  let warm = false
  /** Where the strip of the last picture began. */
  let from = 0
  const SHOT: Record<Dist, [number, number, number, number, number, number]> = { 50: [0.0, 1.95, 4.0, 0, 0.94, -1.5], 10: [0.7, 2.0, 2.1, 0.02, 0.84, -1.7], 5: [0.5, 1.98, 1.25, 0.05, 0.92, -1.9] }
  const now = [...SHOT[50]]
  const place = (c: THREE.PerspectiveCamera, v: number[]) => {
    c.position.set(v[0], v[1], v[2])
    c.lookAt(v[3], v[4], v[5])
  }
  const size = () => {
    const r = cv.parentElement!.getBoundingClientRect()
    w = Math.max(2, Math.round(r.width))
    h = Math.max(2, Math.round(r.height))
    const pr = Math.min(small ? 1.5 : 2, devicePixelRatio || 1) * ease
    gl.setPixelRatio(pr)
    gl.setSize(w, h, false)
    plate.setSize(Math.round(w * pr), Math.round(h * pr))
    stale = true
    wait = 0
    const asp = w / h
    // the whole coffin and at least one candle on a narrow screen
    const fov = Math.max(33, (2 * Math.atan(0.315 / asp) * 180) / Math.PI)
    for (const c of [eye, lens]) {
      c.aspect = asp
      c.fov = fov
      c.updateProjectionMatrix()
    }
    const k = Math.min(1, (small ? 600 : 760) / Math.max(w, h)) * ease
    rt.setSize(Math.round(w * k), Math.round(h * k))
    tube.uniforms.uR.value.set(Math.round(w * k), Math.round(h * k))
  }
  const pose = (o: Wrong) => {
    // turned round, the lid still opens away from the camera
    const round = o.turn >= 0.5 ? 1 : 0
    const far = round ? 0.43 : -0.43
    lid.position.z = far
    top.position.z = -far
    lid.rotation.x = round ? o.lid : -o.lid
    coffin.rotation.y = 0.16 + round * Math.PI
    back.position.z = BACK - o.long * 7
    const haunted = o.shadows > 0.002
    ghosts.forEach((g) => ((g.intensity = o.shadows * 34), (g.visible = haunted)))
    own.forEach((g) => (g.intensity = 26 - o.shadows * 16))
    sky.intensity = 1.15 - o.shadows * 0.7
    front.intensity = 0.75 - o.shadows * 0.7
    dripMat.uniforms.uD.value = o.drip
    drips.forEach((d) => (d.visible = o.drip > 0.002))
    // shadows are only cast again when something that casts one has moved
    const cast = `${lid.rotation.x.toFixed(4)} ${round} ${haunted}`
    if (cast !== casting) gl.shadowMap.needsUpdate = true
    casting = cast
  }
  let casting = ''
  let posed = ''
  const flame = new THREE.Vector3()
  const develop = () => {
    pose(TRUE)
    posed = 'true'
    if (off > 0.001) eye.setViewOffset(w, h, w * 0.17 * off, 0, w, h)
    else if (eye.view?.enabled) eye.clearViewOffset()
    gl.setRenderTarget(plate)
    gl.render(scene, eye)
    gl.setRenderTarget(null)
    ;[pane.uniforms.uA, pane.uniforms.uB].forEach((q, i) => {
      flame.set(candles[i].g.position.x, 1.73, candles[i].g.position.z).project(eye)
      q.value.set(flame.x * 0.5 + 0.5, flame.y * 0.5 + 0.5, 0)
    })
    pane.uniforms.uR.value = w / h
    stale = false
  }
  const show = (m: THREE.ShaderMaterial, x0: number, x1: number) => {
    quad.material = m
    gl.setViewport(0, 0, w, h)
    gl.setScissor(x0, 0, x1 - x0, h)
    gl.render(post, flatCam)
  }
  size()
  place(eye, SHOT[50])
  pose(TRUE)
  /** Programs are made for the canvas they draw on: here, the two pictures of the room and not the page. */
  const prepare = () => {
    gl.setRenderTarget(plate)
    const done = gl.compileAsync(scene, eye).catch(() => 0)
    gl.setRenderTarget(null)
    return done
  }
  const ready = prepare()
  const ro = new ResizeObserver(size)
  ro.observe(cv.parentElement!)
  return {
    size,
    ready,
    frame({ t, dt, cut, aside, wrong, dist, camera, calm }) {
      // two slow seconds in a row, never one hiccup
      slow = slow * 0.98 + dt * 20
      if (slow > 34 && ease > 0.65) {
        ease = Math.max(0.65, ease * 0.8)
        slow = 16
        size()
      }
      if (Math.abs(aside - off) > 0.0005) (off = aside), (stale = true)
      const x0 = Math.round(cut * w)
      if (x0 > 0) {
        if (stale) develop()
        candles.forEach((_, i) => {
          const k = calm ? 0 : Math.sin(t * 2.1 + i * 2) * 0.05 + Math.sin(t * 5.7 + i) * 0.03
          ;(i ? pane.uniforms.uB : pane.uniforms.uA).value.z = k
        })
        show(pane, 0, x0)
      }
      if (!camera || x0 >= w) return
      if (!warm && t > 1.2) {
        // the shadows from nowhere need programs of their own: made now, so that nothing stops when they come
        warm = true
        const was = ghosts.map((g) => g.visible)
        ghosts.forEach((g) => (g.visible = true))
        void prepare()
        ghosts.forEach((g, i) => (g.visible = was[i]))
      }
      const k = calm ? 1 : 1 - Math.exp(-dt * 1.5)
      let moving = 0
      SHOT[dist].forEach((v, i) => {
        const d = (v - now[i]) * k
        moving += Math.abs(v - now[i])
        now[i] += d
      })
      const same = !(wrong.shadows || wrong.lid || wrong.turn || wrong.long || wrong.drip)
      const want = same ? 'true' : `${wrong.shadows} ${wrong.lid} ${wrong.turn} ${wrong.long} ${wrong.drip}`
      wait -= dt
      // only the strip that shows is drawn; pulled wider, it needs a new picture at once
      if (wait <= 0 || x0 < from) {
        from = x0
        // thirty pictures a second while something moves, twelve while nothing does
        wait = moving > 0.01 || posed !== want ? 1 / 32 : 1 / 12
        if (posed !== want) pose(same ? TRUE : wrong), (posed = want)
        candles.forEach((c, i) => {
          const f = 1 + Math.sin(t * 2.1 + i * 2) * 0.03 + Math.sin(t * 5.7 + i) * 0.018
          c.p.intensity = 6 * f
          c.f.scale.y = 2.3 * f
          c.sp.scale.setScalar(1.15 * f)
        })
        place(lens, now)
        const left = Math.max(0, Math.floor((x0 / w - 0.03) * rt.width))
        rt.scissorTest = true
        rt.scissor.set(left, 0, rt.width - left, rt.height)
        gl.setRenderTarget(rt)
        gl.render(scene, lens)
        gl.setRenderTarget(null)
      }
      tube.uniforms.uT.value = t % 600
      tube.uniforms.uN.value = wrong.noise
      tube.uniforms.uDim.value = 1 - 0.92 * Math.sin(Math.PI * wrong.turn)
      show(tube, x0, w)
    },
    end() {
      ro.disconnect()
      trash.forEach((o) => o.dispose())
      gl.dispose()
    },
  }
}

// ------------------------------------------------------------------ the page
/** The camera's hiss, louder the more of it you see. */
let hiss: GainNode | null = null

const SCRIBBLE = ['M6 34c8-22 18-26 16-8-2 14-10 16-6 2 5-18 16-16 15-4-1 10 7 8 10 0 3-9 9-7 8 0s6 8 10 0c4-10 12-10 11-1s9 8 13-1c4-8 12-6 11 1s14 6 34-6', 'M8 30c10-26 24-24 16-4-6 14 6 14 14-2s14-14 10 0 10 12 16-2 14-10 11 0 14 8 20-2 16-4 28 0']
const scribble = (k: number) => `<svg viewBox="0 0 150 46" aria-hidden="true"><path d="${SCRIBBLE[k]}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`

function mount(ctx: PageCtx) {
  const { main, L } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.v')
  const grip = $('.v-g')
  const sayEl = $('.v-say')
  const words = $('.v-txt')
  const clock = $('.v-clk')
  const slip = $('.v-slip')
  const book = $('.v-log')
  let room: Room | null = null
  let gone = false
  let calm = reducedMotion()

  let cut = 0.7
  let goal = 0.7
  let aside = 0
  let dist: Dist = 50
  let signed = false
  let mode: 'run' | 'cut' | 'end' = 'run'
  let seen: Record<Dist, number> = { 50: 0, 10: 0, 5: 0 }
  let shown: Beat[] = []
  let touched = false
  let met = false
  const wrong: Wrong = { ...TRUE }
  const has = (id: Beat['id']) => shown.some((b) => b.id === id)

  /** Somebody is talking: nothing else goes wrong until the sentence is over. */
  let talking = 0
  const speak = (t: string, key: string) => {
    if (sayEl.textContent === t) return
    sayEl.textContent = t
    // the intercom clicks first
    sfx('botao', { vol: 0.14, rate: 1.2, pan: -0.4 })
    const id = ++talk
    talking = id
    void voice(`895.${key}`, { through: 'phone', vol: 0.75, pan: -0.25 }).then((v) => {
      if (gone) return v.stop()
      if (!v.on) return void (talking === id && (talking = 0))
      void v.done.then(() => talking === id && (talking = 0))
    })
  }
  let talk = 0
  /** Back at the glass after something went wrong on the picture: the guard says what is really there. */
  const checked = new Set<Beat>()
  const compare = () => {
    const b = shown[shown.length - 1]
    if (mode !== 'run' || goal < 0.8 || !b?.see || checked.has(b)) return
    checked.add(b)
    ctx.later(700, () => mode === 'run' && goal > 0.8 && speak(b.see![L], `${b.id}-see`))
  }

  // ---- the frame between the two
  const paintCut = () => {
    stage.style.setProperty('--cut', `${(cut * 100).toFixed(2)}%`)
    const n = Math.round(goal * 100)
    grip.setAttribute('aria-valuenow', String(n))
    grip.setAttribute('aria-valuetext', n > 85 ? s.glass : n < 15 ? s.cam : s.half)
    main.querySelectorAll<HTMLElement>('[data-cut]').forEach((b) => b.setAttribute('aria-pressed', String(Math.abs(goal - Number(b.dataset.cut)) < 0.12)))
    if (hiss) hiss.gain.setTargetAtTime(mode === 'run' ? (1 - cut) * (0.05 + wrong.noise * 0.05) : 0.0001, hiss.context.currentTime, 0.12)
  }
  const pull = (v: number, now = false) => {
    if (mode !== 'run') return
    // the round handle always stays on the glass
    const edge = Math.max(0.06, 38 / stage.clientWidth)
    goal = Math.max(edge, Math.min(1 - edge, v))
    if (now || calm) cut = goal
    if (!touched) {
      touched = true
      stage.classList.add('is-met')
    }
    if (goal < 0.6 && !met) {
      met = true
      $('.v-rail').classList.add('is-on')
    }
    paintCut()
    compare()
  }
  let from = 0
  grip.addEventListener('pointerdown', (e) => {
    if (mode !== 'run') return
    e.preventDefault()
    grip.focus({ preventScroll: true })
    grip.setPointerCapture(e.pointerId)
    const r = stage.getBoundingClientRect()
    from = e.clientX - r.left - cut * r.width
    stage.classList.add('is-drag')
    hush({ f: 480, to: 700, type: 'lowpass', dur: 0.25, vol: 0.16 })
  })
  grip.addEventListener('pointermove', (e) => {
    if (!grip.hasPointerCapture(e.pointerId)) return
    const r = stage.getBoundingClientRect()
    pull((e.clientX - r.left - from) / r.width, true)
  })
  const drop = () => stage.classList.remove('is-drag')
  grip.addEventListener('pointerup', drop)
  grip.addEventListener('pointercancel', drop)
  grip.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -0.08, ArrowDown: -0.08, ArrowRight: 0.08, ArrowUp: 0.08, Home: -1, End: 1 }[e.key]
    if (!d) return
    e.preventDefault()
    pull(goal + d)
  })

  // ---- the rail
  const paintRail = () => {
    main.querySelectorAll<HTMLElement>('[data-d]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.d) === dist)))
    $('.v-tag').innerHTML = `<b>${s.shot} · </b>${dist} m · ${s.zoom[dist]}`
  }
  const roll = (d: Dist) => {
    if (mode !== 'run' || d === dist) return
    if (d === 5 && !signed) return ask()
    dist = d
    slip.hidden = true
    paintRail()
    sfx('engrenagem', { vol: 0.16, rate: 0.8, pan: 0.3 })
    cap(x('a small motor on a rail', 'um motorzinho no trilho'), 0.3)
    if (goal > 0.6) pull(0.3)
    if (d === 5) {
      speak(s.near, 'near')
      // the paper is gone, and the button on it had the focus
      main.querySelector<HTMLElement>('[data-d="5"]')?.focus({ preventScroll: true })
    }
    help.ok()
  }
  // ---- the paper for the last stretch
  const ask = () => {
    if (!slip.hidden) return
    slip.innerHTML = `<h2>${s.slip}</h2><div class="v-sig"><span class="v-ink">${scribble(0)}</span><small>${s.one}</small></div>
      <button type="button" class="v-sig" data-sign><span class="v-ink"></span><small>${s.two}</small></button>
      <div class="v-slb"><button type="button" data-go disabled>${s.go}</button><button type="button" data-stay>${s.stay}</button></div>`
    slip.hidden = false
    speak(s.slipSay, 'slip')
    sfx('papel', { vol: 0.25 })
    slip.querySelector<HTMLElement>('[data-sign]')!.focus({ preventScroll: true })
  }
  const sign = (b: HTMLButtonElement) => {
    if (signed) return
    signed = true
    b.querySelector('.v-ink')!.innerHTML = scribble(1)
    b.classList.add('is-signed')
    sfx('caneta', { vol: 0.3 })
    cap(x('a pen on paper', 'uma caneta no papel'))
    const go = slip.querySelector<HTMLButtonElement>('[data-go]')!
    go.disabled = false
    go.focus({ preventScroll: true })
  }

  // ---- what the camera gets wrong
  const tellCam = () => {
    const b = shown[shown.length - 1]
    words.textContent = mode === 'cut' ? s.none : b ? `${s.said}: ${b.cam[L]}` : s.on
  }
  const beat = (b: Beat) => {
    shown.push(b)
    tellCam()
    ctx.later(calm ? 900 : 1700, () => mode === 'run' && shown[shown.length - 1] === b && speak(b.say[L], b.id === 'still' ? 'look' : b.id))
    if (b.id !== 'still') note({ f: b.at === 5 ? 62 : 82, dur: 2.6, vol: 0.05, attack: 0.9, pan: 0.3 })
  }
  let counted = 0
  /** Seconds each wrong thing has been on the picture. */
  const age: Partial<Record<Beat['id'], number>> = {}
  const stamp = () => {
    // 03:12:55 and on. Once the clock goes wrong it stops believing in minutes
    const n = 55 + Math.floor(counted)
    const odd = has('clock')
    const sec = odd ? n : n % 60
    const now = `03:${String(12 + (odd ? 0 : Math.floor(n / 60))).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
    if (now !== clock.textContent) clock.textContent = now
  }
  const logic = (dt: number) => {
    const away = document.hidden || !onScreen || document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])')
    if (away || mode !== 'run') return
    if (cut > 0.66) return
    counted += dt * (has('clock') && Math.sin(counted * 0.9) > 0.55 ? 0.25 : 1)
    stamp()
    if (!slip.hidden) return
    seen[dist] += dt
    const due = BEATS.find((b) => !shown.includes(b) && (b.at > dist || (b.at === dist && b.t <= seen[dist])))
    // one at a time, with room to look at each
    if (due && !talking && (!shown.length || last > (due.at > dist ? 0.2 : 2.4))) {
      last = 0
      beat(due)
    }
    last += dt
    if (dist === 5 && seen[5] > CUT_AT && has('dark') && !talking) finish()
  }
  let last = 0
  const drift = (dt: number) => {
    if (mode === 'run') shown.forEach((b) => (age[b.id] = (age[b.id] ?? 0) + dt))
    // how long and how often follow the distance: a moment at 50 metres, most of the time at 10, always at 5
    const now = (id: Beat['id'], on: number, every: number) => dist === 5 || (age[id] ?? 0) % every < on
    const go = (k: keyof Wrong, to: number, sec: number) => {
      const d = to - wrong[k]
      wrong[k] = calm ? to : Math.abs(d) < 0.0005 ? to : wrong[k] + Math.sign(d) * Math.min(Math.abs(d), dt / sec)
    }
    // near things are only wrong while the camera is near them
    const near = (id: Beat['id'], d: Dist) => has(id) && dist <= d
    go('shadows', near('shadows', 10) && now('shadows', 9, 14) ? 1 : 0, 3.5)
    go('lid', near('dark', 5) ? 0.62 : near('lid', 10) && now('lid', 8, 12) ? 0.17 : 0, 9)
    go('turn', near('turn', 5) ? 1 : 0, 2.4)
    go('long', near('long', 5) ? 1 : 0, 6)
    go('drip', near('dark', 5) ? 1 : 0, 5)
    go('noise', dist === 5 ? 1 : dist === 10 ? 0.5 : has('clock') && now('clock', 1.6, 10) ? 0.6 : 0.12, 3)
  }

  // ---- the end: he cuts it, and the room is still there
  const finish = () => {
    if (mode !== 'run') return
    mode = 'cut'
    speak(s.cut, 'cut')
    sfx('alavanca', { vol: 0.3 })
    cap(x('a switch, and the hiss stops', 'um interruptor, e o chiado para'))
    stage.classList.add('is-cut')
    $('.v-rail').classList.remove('is-on')
    tellCam()
    paintCut()
    ctx.later(2300, () => {
      goal = 1
      if (calm) cut = 1
      paintCut()
    })
    ctx.later(calm ? 2900 : 4600, () => {
      mode = 'end'
      Object.assign(wrong, TRUE)
      stage.classList.add('is-end')
      speak(s.after, 'after')
      const rows = shown.filter((b) => b.log).map((b) => `<tr><td>${b.log![L]}</td><td>${s.shut}</td></tr>`).join('')
      book.innerHTML = `<h2>${s.log}</h2><table><thead><tr><th scope="col">${s.a}</th><th scope="col">${s.b}</th></tr></thead><tbody>${rows}</tbody></table><p>${s.foot}</p>`
      book.hidden = false
      main.classList.add('has-log')
      sfx('papel-grande', { vol: 0.2 })
      focusEnd(book)
    })
  }
  const again = () => {
    mode = 'run'
    signed = false
    dist = 50
    seen = { 50: 0, 10: 0, 5: 0 }
    shown = []
    checked.clear()
    counted = last = 0
    Object.keys(age).forEach((k) => delete age[k as Beat['id']])
    Object.assign(wrong, TRUE)
    book.hidden = true
    main.classList.remove('has-log')
    stage.classList.remove('is-cut', 'is-end')
    $('.v-rail').classList.add('is-on')
    sfx('alavanca', { vol: 0.25, rate: 1.1 })
    paintRail()
    stamp()
    tellCam()
    cut = 0.94
    pull(0.5)
    speak(s.look, 'look')
    grip.focus({ preventScroll: true })
  }

  main.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button')
    if (!b) return
    if (b.dataset.cut) pull(Number(b.dataset.cut))
    else if (b.dataset.d) roll(Number(b.dataset.d) as Dist)
    else if (b.matches('[data-sign]')) sign(b)
    else if (b.matches('[data-go]')) roll(5)
    else if (b.matches('[data-stay]')) {
      slip.hidden = true
      signed = false
      speak(s.look, 'look')
      main.querySelector<HTMLElement>(`[data-d="${dist}"]`)?.focus({ preventScroll: true })
    } else if (b.matches('[data-again]')) again()
  })
  slip.addEventListener('keydown', (e) => e.key === 'Escape' && slip.querySelector<HTMLElement>('[data-stay]')?.click())

  // ---- somebody does not know what to do: he presses the intercom again
  const help = stuck((n) => {
    if (!touched) {
      stage.classList.remove('is-hint')
      void stage.offsetWidth
      stage.classList.add('is-hint')
      return speak(s.pull, 'pull')
    }
    if (n === 3) return speak(s.shift, 'shift')
    const k = !slip.hidden || dist === 10 ? 'wait' : dist === 50 && met ? 'push' : 'look'
    speak(s[k], k)
  }, { times: 4, after: 20, when: () => mode === 'run' && (!touched || cut > 0.66 || dist !== 5) })
  ctx.onEnd(help.stop)

  // ---- time
  // his side: air a hundred metres down, and two wicks. The hiss of the picture is in scene()
  const air = [around('ventilacao', 0.07, { rate: 0.7 }), around('fogo', 0.03, { rate: 0.9 })]
  ctx.onEnd(() => (shush(), air.forEach((l) => l.stop())))
  let onScreen = true
  const io = new IntersectionObserver((e) => (onScreen = e[e.length - 1].isIntersecting))
  io.observe(stage)
  const setCalm = () => {
    calm = reducedMotion()
    stage.classList.toggle('is-words', calm || !room)
  }
  ctx.onEnd(onCalm(setCalm))
  let raf = 0
  let prev = performance.now()
  const t0 = prev
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min(0.1, (now - prev) / 1000)
    prev = now
    logic(dt)
    if (Math.abs(goal - cut) > 0.0005) {
      cut += (goal - cut) * (1 - Math.exp(-dt * (mode === 'run' ? 6 : 1.8)))
      if (Math.abs(goal - cut) < 0.001) cut = goal
      paintCut()
    }
    drift(dt)
    const over = mode === 'end' && innerWidth > 720 ? 1 : 0
    aside = calm ? over : aside + (over - aside) * (1 - Math.exp(-dt * 2.4))
    if (onScreen && room) room.frame({ t: (now - t0) / 1000, dt, cut, aside, wrong, dist, camera: !calm && mode === 'run', calm })
  }
  ctx.onEnd(() => {
    gone = true
    cancelAnimationFrame(raf)
    io.disconnect()
    room?.end()
  })
  paintCut()
  paintRail()
  stamp()
  tellCam()
  setCalm()
  raf = requestAnimationFrame(loop)
  // the words first, the room a moment later
  ctx.later(40, () => {
    if (gone) return
    const built = build($<HTMLCanvasElement>('.v canvas'))
    stage.classList.toggle('is-flat', !built)
    void Promise.resolve(built?.ready).then(() => {
      if (gone) return built?.end()
      room = built
      setCalm()
      stage.classList.add('is-in')
    })
  })
  void ctx.entered.then(() => ctx.later(500, () => speak(s.hello, 'hello')))
}

/** Without WebGL: the same quiet room, cut out of paper. */
const FLAT = '<svg class="v-flat" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#b0485f" d="M0 0h800v290H0z"/><path fill="#ecd3b4" d="M0 290h800v70H0z"/><path fill="#c9a08c" d="M0 360h800v140H0z"/><path fill="#f3dfc6" d="M190 348h420v66H190z"/><path fill="#8b5325" d="M240 298l90 18h230l18-28v48l-18 28H330l-90-22z"/><path fill="#c8893f" d="M234 296l86-28h240l22 18-20 28H328z"/><path fill="#a96c2e" d="M288 294l44-15h214l14 9-12 13H336z"/><path fill="#e0b04c" d="M150 230h12v150h-12zM638 230h12v150h-12z"/><path fill="#fff3da" d="M149 190h14v40h-14zM637 190h14v40h-14z"/><path fill="#ffe7a8" d="M156 160q10 16 0 28-10-12 0-28zM644 160q10 16 0 28-10-12 0-28z"/></svg>'
const CARD = `<svg class="v-card" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#1a1e1d" d="M0 0h400v300H0z"/>${['#c9d1cd', '#aab3ae', '#8c9591', '#6f7774', '#535a58', '#383e3c'].map((c, i) => `<path fill="${c}" d="M${80 + i * 40} 90h40v90h-40z"/>`).join('')}<path d="M80 186h240v20H80z" fill="#262b2a"/><circle cx="200" cy="146" r="86" fill="none" stroke="#c9d1cd" stroke-width="2.5"/><path d="M200 50v192M104 146h192" stroke="#c9d1cd" stroke-width="1.5"/></svg>`

const body = (L: Lang) => {
  const s = T[L]
  return `<section class="v-all" aria-labelledby="v-h"><div class="v">
      <canvas role="img" aria-label="${esc(s.room)}"></canvas>${FLAT}<h1 id="v-h">SCP-895</h1>
      <div class="v-cam"><div class="v-osd" aria-hidden="true"><span class="v-tag"></span><span class="v-clk"></span></div><p class="v-txt" role="status"></p>${CARD}</div>
      <div class="v-g" role="slider" tabindex="0" aria-label="${s.split}" aria-valuemin="6" aria-valuemax="94" aria-valuenow="70"><i aria-hidden="true"><svg viewBox="0 0 40 24" width="40" height="24"><path d="M13 3L4 12l9 9M27 3l9 9-9 9" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></i></div>
      <div class="v-slip" role="group" aria-label="${s.slip}" hidden></div></div>
    <div class="v-desk"><div class="v-who"><i aria-hidden="true"></i><div><b>${s.by}</b><p class="v-say" role="status"></p></div></div>
      <div class="v-two"><button type="button" data-cut="0.94" aria-pressed="false">${s.glass}</button><button type="button" data-cut="0.06" aria-pressed="false">${s.cam}</button></div>
      <div class="v-rail" role="group" aria-label="${s.rail}">${DISTS.map((d) => `<button type="button" data-d="${d}" aria-pressed="${d === 50}"><span>${d} m</span></button>`).join('')}</div><button type="button" class="v-re" data-again>${s.again}</button></div>
    <section class="v-log" role="group" aria-label="${s.log}" hidden></section></section>`
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '895',
    body,
    mount,
    scene: (c, out, noise) => {
      // the camera side: hiss, as loud as the part of it you see. The room itself is two recordings, in mount()
      const h = noise()
      const hp = c.createBiquadFilter()
      hiss = c.createGain()
      hp.type = 'bandpass'
      hp.frequency.value = 3400
      hp.Q.value = 0.5
      hiss.gain.value = 0.015
      h.connect(hp).connect(hiss).connect(out)
      const hum = c.createOscillator()
      const hg = c.createGain()
      hum.type = 'triangle'
      hum.frequency.value = 110
      hg.gain.value = 0.25
      hum.connect(hg).connect(hiss)
      h.start()
      hum.start()
      return { nodes: [h, hum] }
    },
    file: {
      about: [
        x('An ornate oak coffin, sealed. People who stand in the room with it are not affected at all.', 'Um caixão de carvalho todo entalhado, lacrado. Quem está na mesma sala que ele não sente nada de diferente.'),
        x('It was opened once, and it was empty. The people following on camera saw something else, and were heard screaming.', 'Uma vez ele foi aberto, e estava vazio. Quem acompanhava pela câmera viu outra coisa, e deu para ouvir os gritos.'),
        x('The trouble is filming it. Video and photographs taken from up to 50 metres away come out disturbed, and it gets worse the closer they are. From 5 metres or less, the footage is traumatic to watch.', 'O problema é filmar. Vídeos e fotos feitos a até 50 metros saem alterados, e quanto mais perto, pior. A 5 metros ou menos, assistir à gravação é traumático.'),
      ],
      contain: [
        x('It sits alone in an isolated cell, about 100 metres underground. The coffin has to stay closed.', 'Fica sozinho numa cela isolada, a uns 100 metros de profundidade. O caixão precisa continuar fechado.'),
        x('A red zone goes 10 metres around it. No camera or microphone enters it without permission from two people with level 3 clearance.', 'Uma zona vermelha cobre 10 metros em volta. Nenhuma câmera ou microfone entra nela sem a permissão de duas pessoas com nível 3.'),
      ],
    },
    ours: x('The rose room, the guard, the rail, the signatures and everything the camera shows here are SCPVerse creations. The article does not describe the footage this way.', 'A sala cor-de-rosa, a guarda, o trilho, as assinaturas e tudo o que a câmera mostra aqui são criação do SCPVerse. O artigo não descreve as gravações desse jeito.'),
  })
}
