// The four medals for whoever helps pay for the site. Drawn here, SCPVerse creations. They open nothing: they are a thank-you.
// No ids inside the drawings: the same medal may appear many times on one page (the wall, the case, My folder).
import type { Lang } from '../i18n'

type Text = Record<Lang, string>
export type MedalId = 'lamp' | 'door' | 'watch' | 'year'
export interface Medal {
  id: MedalId
  name: Text
  /** When it is given, in plain words. */
  how: Text
  /** What is engraved on the back. */
  line: Text
}
const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export const MEDALS: Medal[] = [
  { id: 'lamp', name: x('Corridor Lamp', 'Lâmpada do Corredor'), how: x('For helping once', 'Por ajudar uma vez'), line: x('There is one dark stretch less down there', 'Tem um trecho escuro a menos lá embaixo') },
  { id: 'door', name: x('First Door', 'Primeira Porta'), how: x('For helping in the first month', 'Por ajudar no primeiro mês'), line: x('You came in when there was only a door', 'Você entrou quando só existia a porta') },
  { id: 'watch', name: x('Night Watch', 'Turno da Noite'), how: x('For helping every month', 'Por ajudar todo mês'), line: x('While you are awake, somebody else can sleep', 'Com você acordado, mais alguém pode dormir') },
  { id: 'year', name: x('A Year of Light', 'Um Ano de Luz'), how: x('For twelve months in a row', 'Por doze meses seguidos'), line: x('The generator did not cough once', 'O gerador não engasgou nenhuma vez') },
]

const c = (cx: number, cy: number, r: number, f: string, e = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${e}/>`
const p = (d: string, f: string, e = '') => `<path d="${d}" fill="${f}" ${e}/>`
const l = (d: string, s: string, w: number, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`
const rot = (n: number, f: (i: number) => string, cx = 100, cy = 150) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(360 / n) * i} ${cx} ${cy})">${f(i)}</g>`).join('')

const G = '#d9a63c', G2 = '#f6d987', G3 = '#7a4f12'
/** The ribbon: two tails folded over a bar. Each medal has its own weave. */
const ribbon = (a: string, b: string, k: 'one' | 'two' | 'edge' | 'many') => {
  const s = { one: 'M100 14V74', two: 'M84 14V66M116 14V66', edge: 'M66 14V62M134 14V62', many: 'M74 14V60M91 14V70M109 14V70M126 14V60' }[k]
  return p('M56 14H144V58L100 84L56 58Z', a) + l(s, b, k === 'one' ? 18 : k === 'many' ? 6 : 9, 'style="stroke-linecap:butt"') + p('M50 6H150V20H50Z', G, `stroke="${G3}" stroke-width="3"`) + l('M56 11H144', G2, 3) + c(100, 86, 9, 'none', `stroke="${G}" stroke-width="6"`)
}
const ART: Record<MedalId, () => string> = {
  // a caged corridor lamp, on, over a hexagonal plate
  lamp: () => ribbon('#1f6f78', '#f3ead2', 'one') +
    p('M100 90L154 121V181L100 212L46 181V121Z', G, `stroke="${G3}" stroke-width="4" stroke-linejoin="round"`) + p('M100 102L144 127V175L100 200L56 175V127Z', '#0f4650') + p('M100 122L144 160V175L100 200L56 175V160Z', '#1f8a8c') +
    p('M78 150Q78 126 100 126T122 150Q122 164 112 172H88Q78 164 78 150Z', '#fff3b8') + p('M88 150Q88 136 100 136T112 150Q112 160 106 166H94Q88 160 88 150Z', '#ffd24a') +
    l('M78 148Q100 156 122 148M88 131V172M112 131V172M100 126V172', '#0b2f36', 4) + p('M84 114H116V126H84Z', G2, `stroke="${G3}" stroke-width="3"`) + p('M86 172H114V181H86Z', G2, `stroke="${G3}" stroke-width="3"`) + l('M66 140L58 136M64 154H56M134 140L142 136M136 154H144', '#ffd24a', 4),
  // a door ajar inside an arch, light on the floor
  door: () => ribbon('#a63a2b', '#f3ead2', 'edge') +
    p('M44 212V146Q44 92 100 92T156 146V212Z', G, `stroke="${G3}" stroke-width="4" stroke-linejoin="round"`) + p('M56 202V148Q56 104 100 104T144 148V202Z', '#5e1a16') + p('M74 202V150Q74 122 100 122T126 150V202Z', '#ffe9a6') +
    p('M74 202V150Q74 126 92 123V210L74 202Z', '#c9553a', 'stroke="#3a0d0b" stroke-width="3" stroke-linejoin="round"') + c(86, 168, 3.5, G2) + p('M100 202H126L138 202L126 186Z', '#ffd24a') + l('M64 146Q66 116 92 112M136 146Q134 116 108 112', G, 3) + p('M100 86L105 96L116 97L108 105L110 116L100 110L90 116L92 105L84 97L95 96Z', G2, `stroke="${G3}" stroke-width="2.5" stroke-linejoin="round"`),
  // the moon asleep, because somebody keeps watch over a small lit window
  watch: () => ribbon('#26306e', '#f0c24a', 'two') +
    c(100, 150, 62, G, `stroke="${G3}" stroke-width="4"`) + rot(24, () => l('M100 92V96', G3, 3)) + c(100, 150, 50, '#1b2358') + p('M128 118A40 40 0 1 0 128 182A33 33 0 1 1 128 118Z', '#fff1c4') +
    l('M66 146Q72 139 80 146', '#1b2358', 4.5) + l('M70 164Q76 169 83 165', '#1b2358', 3.5) + p('M112 154H134V182H112Z', '#3b4796') + p('M108 156L123 142L138 156Z', '#5c6ac4') + p('M118 162H128V173H118Z', '#ffd24a') + l('M123 162V173', '#3b4796', 2) + c(112, 126, 2.6, '#fff1c4') + c(134, 132, 2, '#fff1c4') + c(122, 116, 1.8, '#fff1c4'),
  // twelve lights round a generator wheel, all of them on
  year: () => ribbon('#3f6b2f', '#f6e7b4', 'many') +
    p(`M${Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 57 : 67, a = (Math.PI * i) / 12 - Math.PI / 2; return `${(100 + r * Math.cos(a)).toFixed(1)} ${(152 + r * Math.sin(a)).toFixed(1)}` }).join('L')}Z`, G, `stroke="${G3}" stroke-width="4" stroke-linejoin="round"`) +
    c(100, 152, 50, '#24441c') + rot(12, () => c(100, 111, 6, '#ffe27a', 'stroke="#fff8dc" stroke-width="2"'), 100, 152) + c(100, 152, 29, '#dfe8c6') + p('M106 126L84 156H98L92 180L118 146H103Z', '#c7402c', 'stroke="#5e130b" stroke-width="3" stroke-linejoin="round"'),
}

/** The medal as an SVG, 200 × 220. Decorative by default; pass a label when nothing beside it says its name. */
export const medalSvg = (id: MedalId, label = ''): string =>
  `<svg class="medal medal-${id}" viewBox="0 0 200 220" ${label ? `role="img" aria-label="${label.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"` : 'aria-hidden="true"'} focusable="false">${ART[id]()}</svg>`
