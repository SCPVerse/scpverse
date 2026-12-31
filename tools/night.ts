// L2 to L4: the same sheets with the light off. Every rule that names a colour gets a twin right after it, inside
// :where(html[data-light='dark']), so the order and the weight of the rules stay as they were written: paper turns to dark
// paper, ink turns to light ink, the vivid colours stay. The hues stay too, so every page keeps its own family of colours.
// Only the sheets listed here have two lights, by the name their first line says (`/* root: .fl; night: files */`); the pages of the SCPs keep the world they have.
import type { AcceptedPlugin, Rule } from 'postcss'
import { HEAD } from './scope'

interface Night {
  /** Rules that stay as they are (a lamp, a photograph, something that is dark on purpose), with everything inside them. */
  keep?: RegExp
  /** Colours with a dark twin chosen by hand. */
  map?: Record<string, string>
  /** Only these rules have a twin. */
  only?: RegExp
}
const PAPER = { '#1d1a16': '#f4ead6', '#f1e7d0': '#1d1a16', '#fffaf0': '#2a2620', '#5c5243': '#c2b69f', '#4c4336': '#c2b69f', '#453c30': '#d2c7b0', '#6d6252': '#b5a98f', '#d8caa6': '#4a4235' }
export const NIGHT: Record<string, Night> = {
  files: { map: PAPER, keep: /\.mi-w|\.fi-s|\.ix-d\b|\.ix-dq|\.ix-p li a|\.cv-o/ },
  account: { map: PAPER, keep: /\.ac \.b/ },
  mtf: { keep: /\.on-a/, map: { '#dfe3dc': '#12201b', '#17201d': '#e6efe4', '#3b4742': '#a9bdb0' } },
  factions: { keep: /\.fq\b|\.fq-/ }, contact: { map: { '#fffdf6': '#22303a', '#fffaf0': '#22303a' }, keep: /ct-win|ct-g/ }, coverage: { map: { '#9bb0a5': '#3c5148' } },
  privacy: { keep: /aside/, map: { '#2f6b57': '#12281f' } },
  notice: { map: { '#e9b84a': '#2b2012', '#b98624': '#120c05' } },
  support: { keep: /sup-wall|sup-pl|sup-md|sup-big|sup-x|sup-give|sup-vel|sup-m\b|sup-ms|sup-ord|\[aria-pressed|:checked/ },
  timeline: { only: /^:where\([^)]*\) \.tl$|^\.tl(:where\([^)]*\))?$|topbar/, map: { '#1a35c8': '#0d1a52', '#fff4dc': '#fff4dc' } },
  trails: { keep: /\.tr-ways|\.tr-bz|\.tr-bo|\.tr-3a/ }, find: { keep: /\.mon\b|\.bo\b/ }, years: { keep: /yr-s/ }, compare: {},
}

type V3 = [number, number, number]
const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const gam = (v: number) => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)))
function lch([r, g, b]: V3): V3 {
  const [R, G, B] = [lin(r / 255), lin(g / 255), lin(b / 255)]
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const c = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, c), Math.atan2(c, a)]
}
function rgb([L, C, h]: V3): V3 {
  const a = C * Math.cos(h)
  const b = C * Math.sin(h)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)]
}
const vivid = ([L, C]: V3) => C > 0.095 && L > 0.5
/** A strong, deep colour used as ground (a green wall, a wine red): at night it only gets deeper. */
const deep = ([L, C]: V3) => C > 0.04 && L > 0.3 && L <= 0.62
/** The twin of a colour: ground for ground, ink for ink. */
export function night(c: V3): V3 {
  const [L, C, h] = lch(c)
  if (vivid([L, C, h])) return c
  if (L >= 0.72) return rgb([0.21 + Math.max(0, L - 0.86) * 0.55 + Math.max(0, 0.86 - L) * 0.7, Math.min(C, 0.03) * 0.8, h])
  if (L <= 0.5) return rgb([0.95 - L * 0.28, Math.min(C * 0.8, C > 0.07 ? 0.11 : 0.03), h])
  return rgb([1.24 - L * 0.95, C * 0.8, h])
}
const HEX = /#([0-9a-f]{6}|[0-9a-f]{3})\b/gi
const FN = /rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/gi
const hex3 = (h: string): V3 => (h.length === 3 ? [...h].map((x) => parseInt(x + x, 16)) : [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))) as V3
const hex = (v: V3) => `#${v.map((x) => x.toString(16).padStart(2, '0')).join('')}`
const first = (v: string): V3 | null => {
  const m = /#([0-9a-f]{6}|[0-9a-f]{3})\b/i.exec(v)
  return m ? hex3(m[1]) : null
}

export function nightly(): AcceptedPlugin {
  return {
    postcssPlugin: 'scpverse-night',
    Once(sheet) {
      const name = HEAD.exec(sheet.source?.input.css ?? '')?.[2]
      const set = name ? NIGHT[name] : undefined
      if (!set) return
      const on = 'dark'
      const turn = (v: string) =>
        v.replace(HEX, (all, h: string) => set.map?.[all.toLowerCase()] ?? hex(night(hex3(h))))
          .replace(FN, (all, r, g, b) => (+r + +g + +b < 60 ? all : `${all.slice(0, all.indexOf('(') + 1)}${night([+r, +g, +b]).join(' ')}`))
      const rules: Rule[] = []
      sheet.walkRules((r) => {
        if (r.parent?.type === 'atrule' && /keyframes$/.test((r.parent as unknown as { name: string }).name)) return
        if (/\.topbar|\.tabs|\.mn-|data-light/.test(r.selector) || set.keep?.test(r.selector) || (set.only && !set.only.test(r.selector))) return
        rules.push(r)
      })
      for (const r of rules) {
        const twin = r.clone()
        let ground: V3 | null = null
        const chosen = () => /#[0-9a-f]{3,6}/i.test(r.toString()) && r.nodes.some((d) => d.type === 'decl' && /^background/.test(d.prop) && Object.keys(set.map ?? {}).some((k) => d.value.toLowerCase().includes(k)))
        const wall = () => ground && !chosen() && deep(lch(ground))
        r.walkDecls(/^background(-color)?$/, (d) => { ground = first(d.value) ?? ground })
        const lit = ground && !chosen() && vivid(lch(ground))
        let ink = false
        twin.walkDecls((d) => {
          if (/^(box-shadow|text-shadow|filter)$/.test(d.prop) && !/inset|#/.test(d.value)) return void d.remove()
          if (wall() && !d.prop.startsWith('--')) {
            if (/^background(-color)?$/.test(d.prop)) return void (d.value = d.value.replace(HEX, (_, h: string) => { const [L, C, k] = lch(hex3(h)); return hex(rgb([L * 0.7, C * 0.66, k])) }))
            if (d.prop !== 'color' || !first(d.value) || lch(first(d.value)!)[0] > 0.6) return void d.remove()
          }
          // what is written on a vivid colour is written the same way at night
          if (lit && !d.prop.startsWith('--')) {
            if (d.prop === 'color') ink = true
            return void d.remove()
          }
          const v = turn(d.value)
          if (v === d.value) d.remove()
          else d.value = v
        })
        if (lit && !ink && lch(ground!)[0] > 0.62) twin.append({ prop: 'color', value: '#1b1712' })
        // paper that turned dark, with nothing said about its ink: the ink of the page may be meant for something else
        if (ground && !lit && !wall() && lch(ground)[0] >= 0.72 && !r.nodes.some((d) => d.type === 'decl' && d.prop === 'color')) twin.append({ prop: 'color', value: '#efe6d6' })
        if (!twin.nodes?.length) continue
        twin.selectors = twin.selectors.map((s) => (/^html\b/.test(s) ? s.replace(/^html/, `html:where([data-light='${on}'])`) : `:where(html[data-light='${on}']) ${s}`))
        r.after(twin)
      }
    },
  }
}
