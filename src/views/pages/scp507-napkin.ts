// SCP-507: what he draws while he tells it, with the cafeteria's ballpoint, on a paper napkin (300 by 210).
// Two layers: .n-a is the place, .n-b is what happened to him there. Each stroke has pathLength 1, so it can be drawn.
import type { Lang } from '../../i18n'
import type { World } from './scp507-lines'
import { UI } from './scp507-lines'

const p = (d: string, w = 2.6) => `<path pathLength="1" d="${d}" stroke-width="${w}"/>`
const t = (x: number, y: number, s: string, size = 15, rot = 0) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}>${s}</text>`
const head = (x: number, y: number, r = 7) => `M${x - r} ${y}a${r} ${r} 0 1 1 0 .1`
/** Him, as he draws himself: tuft of hair, round jumper, a label. */
const me = (x: number, y: number, pose: 'stand' | 'sit' | 'curl' | 'hug' | 'lie' = 'stand', s = 1) => {
  const tuft = `M-7-51l3-8 4 6 4-8 3 9`
  const body = `M-9-32q-9 6-7 24 16 5 32 0 2-18-7-24M-11-22h9v7h-9z`
  const legs = { stand: 'M-6-6V10h-5M6-6V10h5M-16-22l-9 12M16-22l9 12', sit: 'M-12-6h26v14M-4-4h18M-16-20l-6 12M16-20l8 10', curl: 'M-14-6q14-18 28-4v10h-28M-15-22q16 14 30 2', hug: 'M-6-6V10h-5M6-6V10h5M12-28l14 2M14-16l12 2', lie: 'M16-8h26M16-14h24' }[pose]
  return `<g transform="translate(${x} ${y}) scale(${s})${pose === 'lie' ? ' rotate(-86)' : ''}">${p(head(0, -42, 9.5))}${p(tuft)}${p(body)}${p(legs)}${pose === 'lie' ? p('M-5-42h3M3-42h3') : p('M-4-43v1M4-43v1')}${p(pose === 'curl' ? 'M-3-37q3-3 6 0' : 'M-3-38q3 3 6 0')}</g>`
}
const up = (x: number, y: number) => `M${x} ${y}v-12M${x - 4} ${y - 8}l4-5 4 5`
const flake = (x: number, y: number) => `M${x - 5} ${y}h10M${x} ${y - 5}v10M${x - 3} ${y - 3}l6 6`
const row = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
const claps = (x: number, y: number) => `M${x} ${y}q-6-8-2-14l5 6zM${x + 4} ${y}q8-8 4-14l-5 6zM${x - 8} ${y - 18}l-4-5M${x + 2} ${y - 20}v-6M${x + 12} ${y - 18}l4-5`

export function napkin(w: World | 'both', yes: boolean, L: Lang, nick: string): string {
  const u = (k: keyof typeof UI) => UI[k][L]
  let a = ''
  let b = ''
  if (w === 'dark') {
    a = p('M20 176h258M70 40v136') + p(row(17, (i) => `M${26 + i * 15} 20l-12 24`), 2) + p('M206 150q8-6 16 0t16 0M210 160q8-6 16 0t16 0')
    b = yes ? me(48, 164) + p('M66 132L262 62M66 138L262 172') + p(row(8, (i) => head(120 + (i % 4) * 38, 116 + Math.floor(i / 4) * 34 - (i % 4) * 4, 8)), 2.2) + p(row(8, (i) => `M${109 + (i % 4) * 38} ${115 + Math.floor(i / 4) * 34 - (i % 4) * 4}v1M${115 + (i % 4) * 38} ${115 + Math.floor(i / 4) * 34 - (i % 4) * 4}v1`), 3) + t(240, 52, '8411', 19, -4)
      : me(46, 164, 'curl') + p('M88 120q14-12 26 0t26 0M96 136q14-12 26 0t26 0') + t(230, 74, '8411…', 19, -5)
  } else if (w === 'snow') {
    a = p('M16 178q70-10 140 0t130-4') + p(row(9, (i) => flake(34 + ((i * 67) % 240), 34 + ((i * 41) % 104)))) + p(row(5, (i) => up(52 + i * 50, 168 - (i % 2) * 16)))
    b = yes ? p('M104 168q-6-62 34-62 42 0 38 64l22 8-108 2z') + me(140, 160, 'sit', 0.9) + p('M184 172l22 4-10-14') : p('M176 176V30M190 176V30M176 30q0-14 7-14t7 14M179 24v1M187 24v1M180 30q3 2 6 0') + me(152, 166, 'hug') + p('M204 28q10-6 18 2M208 38q8-4 14 2')
  } else if (w === 'plain') {
    a = p('M14 132h272') + p('M250 132v-12M242 112h16v9h-16z', 2)
    b = yes ? me(60, 172, 'sit') + p('M72 124h16v8H72z') + p('M92 126L238 118', 1.6) + p('M116 18h152v62H116zM186 80l54 30') + sign(192, 45, u('plate')) : p(row(8, (i) => `M${22 + i * 14} ${186 - i * 3}l5-2`)) + me(158, 170) + p('M196 66h92v46h-92zM240 112v60') + sign(242, 86, u('plate'), 13)
  } else if (w === 'lunch') {
    a = p('M20 128h262M30 128v46M272 128v46') + p(row(9, (i) => head(38 + i * 30, 112, 8)), 2.2) + p(row(9, (i) => `M${26 + i * 30} 121h13l-6 8z`), 2) + p(`${head(258, 42, 20)}M238 42V28M238 42l9 5`) + t(200, 46, u('ten'), 18, -3)
    b = yes ? me(92, 92, 'stand', 0.95) + p('M112 66l20-12 4 18zM138 52l10-8M142 62h12M136 46l2-10') + p(row(9, (i) => `M${31 + i * 30} 111h2`), 4) : me(58, 92, 'curl', 0.95) + p(row(2, (k) => row(5, (i) => (i < 4 ? `M${108 + k * 34 + i * 6} 30v20` : `M${104 + k * 34} 46l26-12`))))
  } else if (w === 'void') {
    a = ''
    b = yes ? me(66, 150) + p(row(26, (i) => `M${108 + (i % 13) * 13} ${106 + Math.floor(i / 13) * 28}v14`)) + p(`${head(60, 60, 14)}M46 60v-9M46 60l6 3`) : me(212, 150, 'sit', 0.72) + t(240, 100, '?', 24, 8)
  } else if (w === 'clap') {
    a = p('M18 176h266M22 176v-84l22-18 22 18v84M66 176v-60h40v60M198 176v-70h38v70M236 176v-92l22-16 22 16v92') + p('M36 104h14v14H36zM76 128h10v12H76zM210 120h12v14h-12zM250 98h14v14h-14z') + p(claps(36, 66) + claps(92, 104) + claps(214, 92) + claps(262, 58))
    b = yes ? p('M112 160h80M118 160v16M186 160v16') + me(126, 156, 'lie', 0.95) + t(164, 118, 'z z z', 16, -8) + p('M190 152q8-12 4-24M194 128a5 5 0 1 0 .1 0M184 134a5 5 0 1 0 .1 0') : me(152, 166) + p('M136 126l-8-6 4-10M168 126l8-6-4-10') + t(150, 42, `${u('clap')} ${u('clap')}`, 22, -4) + t(156, 68, u('clap'), 18, 5)
  } else if (w === 'job') {
    a = p('M24 146h150M34 146v36M164 146v36M44 146v-16h34v16M96 146l3-22h28l3 22') + p('M196 24h82v84h-82zM202 30h70v72h-70z') + me(237, 98, 'stand', 0.86)
    b = p('M50 128v-20h24v20M54 108v-7M62 108v-9M70 108v-7M50 118q6 5 12 0t12 0') + me(144, 142) + tag(237, 128, nick) + t(237, 148, u('employee'), 11.5)
  } else {
    a = p('M16 178q70-10 140 0t130-4') + p(row(8, (i) => flake(34 + ((i * 67) % 240), 30 + ((i * 41) % 60)))) + p(row(4, (i) => up(38 + i * 72, 170 - (i % 2) * 14)))
    b = me(126, 166, 'stand', 1.1) + p(`${head(186, 120, 10)}M172 132q-8 8-6 26h28q2-18-6-26M170 158v18h-5M186 158v18h5M168 138l-26 0M190 138l10 14`) + p('M172 118h.1M180 118h.1', 4) + t(222, 100, '!', 26, 8)
  }
  return `<g class="n-a">${a}</g><g class="n-b">${b}</g>`
}
function sign(x: number, y: number, s: string, size = 16): string {
  const w = s.split(' ')
  const h = Math.ceil(w.length / 2)
  return t(x, y - 1, w.slice(0, h).join(' '), size) + t(x, y + size + 1, w.slice(h).join(' '), size)
}
function tag(x: number, y: number, nick: string): string {
  return `<text x="${x}" y="${y}" font-size="17" text-anchor="middle"${nick.length > 9 ? ' textLength="84" lengthAdjust="spacingAndGlyphs"' : ''}>${nick}</text>`
}
