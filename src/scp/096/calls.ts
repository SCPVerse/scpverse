// Four telephones on the line he runs along, and what each person was doing at 5.28. Three of them teach what does not
// count (hearing him, seeing his back, drawing him); one of them saw him and does not know it.
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Phone = 'hut' | 'lift' | 'hill' | 'light'
export const PHONES: Phone[] = ['hut', 'lift', 'hill', 'light']
/** Kilometres from the cube, where it stands on the drawing (%), and its label above or below the line. */
export const AT: Record<Phone, { km: number; x: number; up: boolean; name: Text }> = {
  hut: { km: 20, x: 20, up: true, name: x('Mountain hut', 'Refúgio') },
  lift: { km: 60, x: 41, up: false, name: x('Cable car', 'Teleférico') },
  hill: { km: 1010, x: 64, up: true, name: x('House on the hill', 'Casa da colina') },
  light: { km: 1190, x: 86, up: false, name: x('Lighthouse', 'Farol') },
}
const STOPS = [[0, 6], ...PHONES.map((p) => [AT[p].km, AT[p].x])]
/** Where he is on that drawing. It is not to scale. */
export function along(km: number): number {
  for (let i = 1; i < STOPS.length; i++) if (km <= STOPS[i][0]) return STOPS[i - 1][1] + ((STOPS[i][1] - STOPS[i - 1][1]) * (km - STOPS[i - 1][0])) / (STOPS[i][0] - STOPS[i - 1][0])
  return STOPS[STOPS.length - 1][1]
}
/** What stays written beside a telephone that has been ruled out. */
export const FACT: Record<Phone, Text> = { hut: x('only heard him', 'só ouviu'), lift: x('only saw his back', 'só viu as costas'), hill: x('only drew him', 'só desenhou'), light: x('saw the photo', 'viu a foto') }

const INK = '#14181b'
/** The line with the four places drawn on it: snow, valley, fields, sea. */
export const lineArt = `<svg viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h600v300H0z" fill="#ece5d3"/><path d="M0 0h262q-30 70 6 140t-26 160H0z" fill="#f7f5ee"/><path d="M600 0v300h-70q-30-50-2-96t-8-110q-8-50 20-94z" fill="#bcd0d6"/>
  <path d="M0 60q60-46 110-20t120-30M0 250q70-34 130-10t110-24M270 40q90 24 230 0M262 262q110-22 250 4" fill="none" stroke="#c3b592" stroke-width="2"/>
  <path d="m34 92 22-34 20 26 14-18 24 34M150 236l24-36 22 30 12-16 20 28" fill="none" stroke="#8d9aa3" stroke-width="3" stroke-linejoin="round"/>
  <path d="M300 232q30-8 60 0M320 246q30-8 60 0M418 226q26-8 52 0" fill="none" stroke="#a99a55" stroke-width="3"/>
  <path d="M27 141h18v18H27z" fill="#ece5d3" stroke="${INK}" stroke-width="4"/></svg>`
/** The four buildings, for the buttons. */
export const PLACE: Record<Phone, string> = {
  hut: `<path d="M8 40V24L28 8l20 16v16z" fill="#b98b4f"/><path d="M4 26 28 6l24 20" fill="none"/><path d="M23 40V28h10v12z" fill="#fbf8ef"/><path d="M40 14V6"/>`,
  lift: `<path d="M2 8 54 16" fill="none"/><path d="M28 12v8" fill="none"/><path d="M14 20h28v18q0 4-4 4H18q-4 0-4-4z" fill="#b3231a"/><path d="M18 24h8v8h-8zM30 24h8v8h-8z" fill="#fbf8ef"/>`,
  hill: `<path d="M10 42V20h36v22z" fill="#fbf8ef"/><path d="M6 21 28 6l22 15" fill="#6f7f52"/><path d="M16 26h9v8h-9z" fill="#ffd691"/><path d="M33 42V28h8v14z" fill="#7a6a50"/>`,
  light: `<path d="M20 44 24 18h8l4 26z" fill="#fbf8ef"/><path d="M22.4 28h11.2l1 7H21.4z" fill="#b3231a"/><path d="M22 18h12l-6-10z" fill="#b3231a"/><path d="M36 13l14-5M20 13 6 8" fill="none"/>`,
}
export const place = (p: Phone) => `<svg viewBox="0 0 56 48" aria-hidden="true"><g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${PLACE[p]}</g></svg>`

const frame = (sky: string, inner: string) => `<svg viewBox="0 0 480 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h480v230H0z" fill="${sky}"/>${inner}</svg>`
/** The other end of the wire: what was in front of each of them at that minute. */
export const SCENE: Record<Phone, string> = {
  // a stove, a kettle, closed shutters, and a dog that has not come out from under the table
  hut: frame('#5b4433', `<path d="M0 34h480M0 78h480M0 122h480" stroke="#4c3829" stroke-width="3"/><path d="M0 178h480v52H0z" fill="#3b2b20"/>
    <g><path d="M40 26h112v96H40z" fill="#2f4a50"/><path d="M45 31h48v86H45zM99 31h48v86H99z" fill="#3f646b"/><path d="M50 42h38M50 54h38M50 66h38M50 78h38M50 90h38M50 102h38M104 42h38M104 54h38M104 66h38M104 78h38M104 90h38M104 102h38" stroke="#2f4a50" stroke-width="4"/><path d="M84 74h24" stroke="#d8b23c" stroke-width="6" stroke-linecap="round"/></g>
    <path d="M222 0h22v104h-22z" fill="#23272b"/><path d="M196 104h104v78H196z" fill="#2b3035"/><path d="M190 98h116v12H190z" fill="#3c4349"/><path d="M212 126h46v34h-46z" fill="#14181b"/><path class="c-fire" d="M218 158q2-22 12-26 0 10 8 10 2-8 8-8 8 14 6 24z" fill="#f0a03c"/>
    <path d="M250 96q-4-34 20-36h14q22 4 18 36z" fill="#c8553d"/><path d="M302 78l18-14" stroke="#c8553d" stroke-width="8" stroke-linecap="round"/><path d="M256 62q20-28 40 0" fill="none" stroke="#14181b" stroke-width="5"/>
    <g class="c-steam" fill="none" stroke="#efe6d8" stroke-width="5" stroke-linecap="round" opacity=".75"><path d="M324 56q10-10 0-20t4-22"/><path d="M338 58q10-10 2-18t6-20"/></g>
    <path d="M344 116h136v12H344z" fill="#a87b4c"/><path d="M356 128h12v66h-12zM462 128h12v66h-12z" fill="#8a6239"/><path d="M414 94h24v22h-24z" fill="#efe6d8"/><path d="M438 98q14 0 12 8t-12 6" fill="none" stroke="#efe6d8" stroke-width="5"/>
    <g class="c-dog"><path d="M380 194q0-32 34-32 38 0 38 32z" fill="#d9c3a0"/><path d="M376 180q-6-22 18-26 22 2 20 24-4 16-20 16-14 0-18-14z" fill="#e6d3b3"/><path d="M380 160l-8-16 18 6zM408 158l10-14-20 6z" fill="#8f6f4a"/><circle cx="388" cy="172" r="2.8" fill="#14181b"/><circle cx="402" cy="172" r="2.8" fill="#14181b"/><path d="M391 181h8l-4 5z" fill="#14181b"/></g>`),
  // from the top station: the cable, the valley, and very small, his back
  lift: frame('#d9c9c4', `<path d="M0 96 70 40l60 46 74-66 90 78 66-44 120 62v118H0z" fill="#9aa6b3"/><path d="m204 20-30 30 18-4 12 16 14-18 18 6zM360 54l-22 16 14-2 10 12 12-14 14 4z" fill="#f1f3f2"/><path d="M0 130q140-40 260 6t220-20v114H0z" fill="#eef2f4"/><path d="M0 178q160-30 300 6t180 0v46H0z" fill="#dbe3e9"/>
    <path d="M262 156q-30 26-90 74" fill="none" stroke="#aebdca" stroke-width="7" stroke-linecap="round"/><path d="M270 150q26-12 60-14" fill="none" stroke="#c4d0da" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/>
    <g class="c-far" stroke="#fbf8ef" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M262 118l6 18" stroke-width="7"/><path d="M268 136l-12 10 2 12M267 136l10 8 12-2" stroke-width="3.6"/><path d="M260 121l-11 8-2 12M265 119l12 5 7-7" stroke-width="3"/><circle cx="260" cy="110" r="4" fill="#fbf8ef"/></g>
    <path d="M0 8 480 66" stroke="#23272b" stroke-width="3"/><g class="c-car"><path d="M96 20v22" stroke="#23272b" stroke-width="4"/><path d="M58 42h76v44q0 10-10 10H68q-10 0-10-10z" fill="#b3231a"/><path d="M66 50h26v24H66zM100 50h26v24h-26z" fill="#dfe7ec"/></g>
    <path d="M388 0h92v230H372z" fill="#2b3035"/><path d="M396 12h70v96h-70z" fill="#3c4349"/><circle cx="414" cy="136" r="9" fill="#d9881c"/><circle cx="444" cy="136" r="9" fill="#6c8443"/><path d="M430 200v-34" stroke="#c8ced2" stroke-width="8" stroke-linecap="round"/><circle cx="430" cy="162" r="10" fill="#b3231a"/>`),
  // a drawing board. The sheet is seen from the far side of the lamp: hands over the face, as she drew them last
  hill: frame('#38434a', `<path d="M0 168h480v62H0z" fill="#8a6239"/><path d="M0 168h480v8H0z" fill="#a87b4c"/><path d="M34 40h58v128H34z" fill="#2c363c"/><g fill="#c8553d"><path d="M40 52h10v44H40z"/><path d="M40 112h10v52H40z" fill="#6f93a8"/></g><path d="M53 58h8v38h-8zM64 48h12v48H64z" fill="#d8b23c"/><path d="M53 108h13v56H53zM70 118h9v46h-9z" fill="#ece5d3"/>
    <path d="M300 168 372 60" stroke="#c8ced2" stroke-width="6"/><path d="M372 60 330 30" stroke="#c8ced2" stroke-width="6"/><path d="m340 14-34 28 26 18z" fill="#d8b23c"/><path d="m306 42-90 126h190L332 60z" fill="#ffe9b0" opacity=".16"/>
    <g transform="rotate(-3 236 130)"><path d="M166 52h142v132H166z" fill="#fbf8ef"/><path d="M166 184h142l8 8H172z" fill="#c9bfa8"/><g fill="none" stroke="#4c5a68" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M226 100q-6 26-2 42l-6 34M246 100q8 26 2 42l8 34"/><path d="M226 100q-16 8-10 0l14-22M246 100q18 8 10-2l-12-20"/><path d="M236 62q-13 0-12 16 1 16 12 18 11-2 12-18 1-16-12-16z"/><path d="M228 78q-2 10 6 14M244 78q2 10-6 14M231 72v10M241 72v10M236 70v12" stroke-width="2.4"/></g><path d="M180 66h24M180 74h16" stroke="#c9bfa8" stroke-width="3"/></g>
    <g class="c-hand"><path d="M256 100 300 62" stroke="#d9881c" stroke-width="8" stroke-linecap="round"/><path d="m249 106 10-3-6-6z" fill="#14181b"/><path d="M282 84q6-16 24-16l64 26 30 40-60 14-34-36q-20 0-24-28z" fill="#a86f4c"/><path d="M344 146 392 92q60 20 88 60v40q-80-6-136-46z" fill="#6f7f52"/></g>
    <path d="M118 144h28v26h-28z" fill="#6f93a8"/><path d="m124 144-4-26M134 144v-32M142 144l6-24" stroke="#d8b23c" stroke-width="4" stroke-linecap="round"/>`),
  // photographs on a string, all seen from behind, and the lamp of the lighthouse going round outside
  light: frame('#d9cdb4', `<path d="M0 176h480v54H0z" fill="#7a6a50"/><path d="M0 176h480v7H0z" fill="#96835f"/>
    <path d="M318 26h132v116H318z" fill="#fbf8ef"/><path d="M326 34h116v100H326z" fill="#3c5674"/><path d="M326 98h116v36H326z" fill="#25405c"/><path class="c-beam" d="M326 62l116-20v44z" fill="#ffe9b0" opacity=".55"/><path d="M384 34v100M326 84h116" stroke="#fbf8ef" stroke-width="6"/>
    <path d="M0 34q160 42 306 6" fill="none" stroke="#7a4708" stroke-width="3"/>
    ${[[28, 46, -5], [98, 56, 3], [168, 58, -2]].map(([a, b, r], i) => `<g class="c-print" style="--i:${i}"><g transform="rotate(${r} ${a + 26} ${b})"><path d="M${a} ${b}h54v66H${a}z" fill="#fbfaf5"/><path d="M${a} ${b + 60}h54v6H${a}z" fill="#ddd5c1"/><path d="M${a + 10} ${b + 14}h30M${a + 10} ${b + 23}h22" stroke="#8fa3b5" stroke-width="2.6"/><path d="M${a + 22} ${b - 10}h8v20h-8z" fill="#c8553d"/></g></g>`).join('')}
    <g class="c-hold"><g transform="rotate(8 262 150)"><path d="M224 98h70v86h-70z" fill="#fbfaf5"/><path d="M224 177h70v7h-70z" fill="#ddd5c1"/><text x="233" y="122" font-family="'Courier Prime',monospace" font-size="17" fill="#1d3d6b">1998</text><path d="M234 134h42M234 144h28" stroke="#8fa3b5" stroke-width="2.6"/></g><path d="M282 176q-12-14 0-22l22 2q30 6 40 32l22 42H288q8-24-6-54z" fill="#8a5a3c"/><path d="M288 158q-22-6-26 2t22 14z" fill="#9a6846"/><path d="M322 230q4-34 32-44l52 44z" fill="#a33a2c"/></g>
    <path d="M22 156h92v22H22z" fill="#b98b4f"/><path d="M30 146h72v12H30z" fill="#f0ebdc"/><path d="M38 138h62v10H38z" fill="#e3dcc8"/>`),
}
