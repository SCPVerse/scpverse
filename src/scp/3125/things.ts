// SCP-3125: what stands on the desks. The lamp is painted with the room; the bottle, the box and the pile are held in the hand, so they are SVG.

/** A desk lamp, (x, y) under its foot. `on` goes from 1 to 0 as it dies. */
export function lampArt(g: CanvasRenderingContext2D, x: number, y: number, k: number, on: number, shade: string): void {
  g.save(); g.translate(x, y); g.scale(k, k)
  g.fillStyle = 'rgb(15 8 14 / 0.4)'; g.beginPath(); g.ellipse(4, 2, 40, 7, 0, 0, 7); g.fill()
  if (on > 0.01) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = on
    const pool = g.createRadialGradient(30, 4, 0, 30, 4, 150); pool.addColorStop(0, 'rgb(255 190 100 / 0.5)'); pool.addColorStop(1, 'rgb(255 170 80 / 0)')
    g.save(); g.scale(1, 0.3); g.fillStyle = pool; g.fillRect(-160, -150, 380, 320); g.restore()
    const halo = g.createRadialGradient(24, -92, 0, 24, -92, 130); halo.addColorStop(0, 'rgb(255 205 125 / 0.6)'); halo.addColorStop(0.3, 'rgb(255 180 95 / 0.2)'); halo.addColorStop(1, 'rgb(255 170 80 / 0)')
    g.fillStyle = halo; g.fillRect(-110, -225, 270, 270); g.restore()
  }
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#1f1a26'; g.lineWidth = 6; g.beginPath(); g.moveTo(-4, -6); g.lineTo(-22, -66); g.lineTo(12, -112); g.stroke()
  g.fillStyle = '#1f1a26'; g.beginPath(); g.ellipse(-4, -4, 27, 7, 0, 0, 7); g.fill(); g.beginPath(); g.arc(-22, -66, 6, 0, 7); g.fill()
  g.translate(16, -112); g.rotate(0.42)
  g.fillStyle = `rgb(255 ${Math.round(110 + 122 * on)} ${Math.round(80 + 90 * on)} / ${0.25 + 0.75 * on})`; g.beginPath(); g.ellipse(4, 25, 25, 7, 0, 0, 7); g.fill()
  g.fillStyle = shade; g.beginPath(); g.moveTo(-9, -8); g.quadraticCurveTo(4, -17, 17, -8); g.lineTo(31, 24); g.quadraticCurveTo(4, 33, -23, 24); g.closePath(); g.fill()
  g.fillStyle = 'rgb(255 255 255 / 0.16)'; g.beginPath(); g.moveTo(-6, -8); g.lineTo(0, -11); g.lineTo(-6, 27); g.lineTo(-20, 24); g.closePath(); g.fill()
  g.restore()
}
const svg = (w: number, h: number, s: string) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${s}</svg>`
export const jarArt = svg(96, 132, `<ellipse class="glow" cx="48" cy="80" rx="62" ry="66" fill="#ffd27a"/><ellipse cx="50" cy="126" rx="36" ry="5" fill="#140a10" opacity=".45"/><path d="M14 46q0-12 14-14h40q14 2 14 14v70q0 10-10 10H24q-10 0-10-10z" fill="#b5651f"/><path d="M14 46q0-12 14-14h40q14 2 14 14v20H14z" fill="#d9882f"/><path d="M20 48q0-9 9-10v82h-3q-6 0-6-7z" fill="#fff" opacity=".28"/><ellipse cx="48" cy="30" rx="22" ry="3" fill="#3b1f10"/><g class="lid"><rect x="24" y="8" width="48" height="25" rx="4" fill="#f3efe4"/><path d="M32 9v23M40 9v23M48 9v23M56 9v23M64 9v23" stroke="#c9c1b0" stroke-width="2"/></g><rect x="11" y="58" width="74" height="42" fill="#fbf7ea"/><path d="M11 62h74M11 96h74" stroke="#b5651f" stroke-width="1.500"/>`)
export const boxArt = svg(200, 150, `<ellipse cx="100" cy="143" rx="92" ry="7" fill="#16131f" opacity=".5"/><path d="M44 44l8-30 58 6-3 26zM80 46l20-34 46 16-14 22z" fill="#dfe5f3" stroke="#a7b0c9" stroke-width="1.500"/><path d="M62 24l22 14 10-8M108 24l14 12 14-2" fill="none" stroke="#2a2f6b" stroke-width="1.800"/><path d="M18 46h164v94H18z" fill="#c89a63"/><path d="M18 46h164v12H18z" fill="#a97c48"/><path d="M18 46L6 66l12 6zM182 46l12 20-12 6z" fill="#b5874f"/><rect x="82" y="68" width="36" height="11" rx="5.500" fill="#7d5930"/>`)
export const pileArt = svg(190, 128, `<ellipse cx="95" cy="122" rx="84" ry="5" fill="#9aa4ad" opacity=".5"/>${[0, 1, 2, 3, 4].map((i) => `<g transform="translate(${95 + (i % 2 ? 5 : -4)} ${84 - i * 7}) rotate(${[-5, 4, -2, 6, -3][i]})"><path d="M-76 18L-54-34h112L76 18z" fill="#e6ebf5" stroke="#8f9ab4" stroke-width="1.600"/>${i === 4 ? '<path d="M-60 10L-4-10 30-32M-4-10l44 18M-4-10l-26-20M-34 2l10 12M12-18l30-2M20 0l8 14M-14-18l14-8M-44 4l-8-10" fill="none" stroke="#2a2f6b" stroke-width="1.900" stroke-linecap="round"/>' : ''}</g>`).join('')}`)
