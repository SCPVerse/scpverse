// The bench's materials and small geometry helpers. Everything is painted in code: linoleum, tiles, wood, steel, paper.
import * as THREE from 'three'

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const ease = (k: number) => 1 - (1 - clamp(k)) ** 3

export const mesh = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0): THREE.Mesh => {
  const o = new THREE.Mesh(g, m)
  o.position.set(x, y, z)
  o.castShadow = o.receiveShadow = true
  return o
}
/** A canvas with its texture. Paint again and call `t.needsUpdate = true`. */
export const canvas = (w: number, h: number, color = true): { c: CanvasRenderingContext2D; t: THREE.CanvasTexture } => {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  const t = new THREE.CanvasTexture(el)
  if (color) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return { c: el.getContext('2d', { willReadFrequently: !color })!, t }
}
export const surface = (w: number, h: number, paint: (c: CanvasRenderingContext2D) => void, color = true): THREE.CanvasTexture => {
  const s = canvas(w, h, color)
  paint(s.c)
  return s.t
}
/** The same numbers every time, so that the bench looks the same in every visit. */
export const dice = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

export const lino = () => {
  const t = surface(1024, 1024, (c) => {
    const r = dice(11)
    c.fillStyle = '#24476b'
    c.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 5200; i++) {
      c.fillStyle = ['rgb(255 255 255 / .05)', 'rgb(6 20 36 / .16)', 'rgb(120 170 205 / .13)'][i % 3]
      c.beginPath()
      c.ellipse(r() * 1024, r() * 1024, 2 + r() * 12, 1 + r() * 3, r() * 3, 0, 7)
      c.fill()
    }
    c.strokeStyle = 'rgb(200 220 235 / .1)'
    for (let i = 0; i < 26; i++) {
      c.lineWidth = 0.6 + r()
      c.beginPath()
      const x = r() * 1024, y = r() * 1024
      c.moveTo(x, y)
      c.lineTo(x + (r() - 0.5) * 260, y + (r() - 0.5) * 90)
      c.stroke()
    }
  })
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(5, 3)
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.62, envMapIntensity: 0.55 })
}
export const tiles = () => {
  const paint = (bump: boolean) => surface(1024, 1024, (c) => {
    const r = dice(5)
    c.fillStyle = bump ? '#000' : '#a9a698'
    c.fillRect(0, 0, 1024, 1024)
    for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) {
      const red = y === 7
      const l = r() * 5
      c.fillStyle = bump ? '#fff' : red ? `hsl(4 52% ${30 + l}%)` : `hsl(47 26% ${83 + l}%)`
      c.beginPath()
      c.roundRect(x * 256 + (y % 2) * 128 + 3, y * 128 + 3, 250, 122, 7)
      c.fill()
      if (y % 2 && x === 3) {
        c.beginPath()
        c.roundRect(-125, y * 128 + 3, 250, 122, 7)
        c.fill()
      }
    }
  }, !bump)
  const map = paint(false)
  const b = paint(true)
  for (const t of [map, b]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(7, 1.5)
  }
  return new THREE.MeshStandardMaterial({ map, bumpMap: b, bumpScale: 1.6, roughness: 0.34, envMapIntensity: 0.6 })
}
export const wood = (tone = 28, light = 38) =>
  new THREE.MeshStandardMaterial({
    roughness: 0.6,
    map: surface(512, 512, (c) => {
      const r = dice(tone * 31 + light)
      c.fillStyle = `hsl(${tone} 46% ${light}%)`
      c.fillRect(0, 0, 512, 512)
      for (let i = 0; i < 190; i++) {
        c.strokeStyle = `hsl(${tone - 4} 50% ${light - 16 + r() * 22}% / ${0.12 + r() * 0.3})`
        c.lineWidth = 0.7 + r() * 2.6
        const y = r() * 512
        c.beginPath()
        c.moveTo(0, y)
        c.bezierCurveTo(170, y + (r() - 0.5) * 26, 340, y + (r() - 0.5) * 26, 512, y + (r() - 0.5) * 14)
        c.stroke()
      }
    }),
  })
/** Steel brushed along x. */
export const brushed = (tone = '#a9b1b5') =>
  surface(1024, 512, (c) => {
    const r = dice(77)
    c.fillStyle = tone
    c.fillRect(0, 0, 1024, 512)
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = r() > 0.5 ? 'rgb(255 255 255 / .07)' : 'rgb(20 28 34 / .07)'
      c.fillRect(r() * 1024 - 200, r() * 512, 120 + r() * 500, 1)
    }
  })
export const steel = (color = '#aeb6ba', roughness = 0.34) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness })
export const dull = (color: string, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness })

/** Paint that spreads: a flat thing whose edge grows with `k` (0 to 1) over an uneven field. */
export function spill(size: number, seed: number, m: THREE.MeshStandardMaterialParameters): { o: THREE.Mesh; grow(k: number): void } {
  const map = surface(256, 256, (c) => {
    const r = dice(seed)
    const im = c.createImageData(256, 256)
    const waves = Array.from({ length: 7 }, (_, i) => [2 + i, r() * 6.3, 0.09 / (1 + i * 0.5)])
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const a = Math.atan2(y - 128, x - 128)
      const d = Math.hypot(x - 128, y - 128) / 128
      const v = clamp(1 - d * (1 + waves.reduce((s, [n, p, w]) => s + Math.sin(a * n + p) * w, 0) * 1.3)) * 255
      im.data.set([v, v, v, 255], (y * 256 + x) * 4)
    }
    c.putImageData(im, 0, 0)
  }, false)
  const cut = { value: 1 }
  const mat = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, alphaMap: map, ...m })
  mat.onBeforeCompile = (s) => {
    s.uniforms.uCut = cut
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uCut;')
      .replace('#include <alphamap_fragment>', 'float edge = texture2D( alphaMap, vAlphaMapUv ).g; diffuseColor.a *= smoothstep( uCut, uCut + 0.03, edge );')
  }
  const o = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), mat)
  o.receiveShadow = true
  o.visible = false
  return { o, grow(k) { o.visible = k > 0.001; cut.value = 0.97 - clamp(k) * 0.95 } }
}

/** Finds a part of a model of the bench by what it is; says so out loud when the model has changed. */
export function part(g: THREE.Object3D, name: string, test: (m: THREE.Mesh) => boolean): THREE.Mesh[] {
  const out: THREE.Mesh[] = []
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh && test(o as THREE.Mesh)) out.push(o as THREE.Mesh) })
  if (!out.length) console.error(`pvbancada: the part “${name}” is no longer in objects.ts`)
  return out
}
export const drop = (o: THREE.Object3D) =>
  o.traverse((x) => {
    const m = x as THREE.Mesh
    m.geometry?.dispose()
    for (const k of [m.material ?? []].flat()) {
      for (const t of Object.values(k)) if (t instanceof THREE.Texture) t.dispose()
      k.dispose()
    }
  })
