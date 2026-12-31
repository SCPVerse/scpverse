// Drawings of SCP-009, and its big letters: loose where the red water is steam, on a wave where it runs, in hard slabs where it is
// ice. No person and no animal is drawn, and the red is always straight-edged or see-through, so that it never looks like blood.
const at = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
/** Each letter apart, words kept whole. */
const letters = (t: string, style: (i: number) => string) => {
  // a full stop stays with the letter before it
  let i = 0
  return t.split(' ').map((w) => `<span class="h-w">${[...w].map((c) => `<span class="h-c" style="${style(/[.,]/.test(c) ? i - 1 : i++)}">${c}</span>`).join('')}</span>`).join(' ')
}
export const steam = (t: string) => letters(t, (i) => `--x:${((at(i, 1) - 0.5) * 0.16).toFixed(3)}em;--y:${((at(i, 2) - 0.5) * 0.34).toFixed(3)}em;--r:${((at(i, 3) - 0.5) * 26).toFixed(1)}deg;--d:${(at(i, 4) * -7).toFixed(2)}s`)
export const wave = (t: string) => letters(t, (i) => `--y:${(Math.sin(i * 0.55) * 0.13).toFixed(3)}em;--r:${(Math.cos(i * 0.55) * 7).toFixed(1)}deg;--d:${(i * -0.16).toFixed(2)}s`)
/** One slab for each word, each cut at its own angle. */
const CUT = ['polygon(0 4%, 97% 0, 100% 92%, 2% 100%)', 'polygon(2% 0, 100% 6%, 97% 100%, 0 95%)', 'polygon(0 0, 100% 3%, 100% 96%, 3% 100%)', 'polygon(3% 5%, 98% 0, 100% 100%, 0 94%)']
export const slabs = (t: string) => t.split(' ').map((w, i) => `<span class="h-slab" style="--cut:${CUT[i % 4]};--c:${20 + Math.round(at(i, 5) * 60)}%">${w}</span>`).join(' ')

const svg = (c: string, box: string, inner: string) => `<svg class="${c}" viewBox="${box}" aria-hidden="true" focusable="false">${inner}</svg>`

/** The tank, cut open, and the three machines that keep it cold. */
export const tank = () => svg('h-tank', '0 0 560 330', `
  <path class="a-line" d="M150 70h-74v44M280 70v-26h-122M410 70h74v44"/>
  <rect class="a-steel" x="130" y="70" width="300" height="236" rx="6"/><rect class="a-hollow" x="150" y="90" width="260" height="196"/>
  <path class="a-red" d="M150 152q22-12 43 0t43 0 43 0 43 0 44 0 44 0v134h-260z"/><path class="a-shine" d="M150 180q22-12 43 0t43 0 43 0 43 0 44 0 44 0M150 226q22-12 43 0t43 0 43 0 43 0 44 0 44 0"/>
  ${[[18, 114], [100, 6], [426, 114]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect class="a-steel" width="116" height="66" rx="5"/><circle class="a-hollow" cx="34" cy="33" r="21"/><g class="a-fan"><path d="M34 33l-5-17h10zM34 33l17-5v10zM34 33l5 17h-10zM34 33l-17 5v-10z"/></g><path class="a-line" d="M70 20h32M70 33h32M70 46h32"/></g>`).join('')}`)

/** At zero: the puddle in the street on one side, the red water on the other. */
export const trade = () => svg('h-trade', '0 0 700 210', `
  <path class="a-road" d="M0 128h700v82h-700z"/><path class="a-kerb" d="M0 128h700"/>
  <path class="a-pud" d="M52 160q36-24 112-20t130 18q8 24-70 30t-140-6q-46-10-32-22z"/><path class="a-shine" d="M98 160q24-8 48 0t48 0 46 2M128 174q22-7 44 0t42 0"/><path class="a-melt" d="M120 150l22-10 30 6 4 10-34 6zM210 158l18-7 22 7-10 8z"/>
  <path class="a-red" d="M408 178l-18-44 34-46 66-20 86 12 60 38 14 46-30 20z"/><path class="a-pale" d="M424 88l28 50-62-4M452 138l38-70M452 138l64 46M452 138l98-10 26-48M550 128l-34 56M550 128l100 36"/>`)

/** Red snow, straight flakes. In calm mode they hang where they are. */
export const flakes = () => `<div class="h-flakes" aria-hidden="true">${Array.from({ length: 34 }, (_, i) => `<i style="left:${(at(i, 6) * 98).toFixed(1)}%;top:${(at(i, 7) * 96).toFixed(1)}%;--s:${(5 + at(i, 8) * 9).toFixed(1)}px;--d:${(at(i, 9) * -14).toFixed(1)}s;--t:${(10 + at(i, 10) * 8).toFixed(1)}s"></i>`).join('')}</div>`

/** The pool and the spear: it goes in, and the bottom does not show. */
export const pool = () => svg('h-pool', '0 0 300 340', `
  <defs><linearGradient id="h9deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9323a"/><stop offset="0.75" stop-color="#5c0a10"/><stop offset="1" stop-color="#241f20"/></linearGradient></defs>
  <path fill="url(#h9deep)" d="M20 96h260l-14 244h-232z"/><path class="a-shine" d="M20 98q22-10 43 0t43 0 44 0 43 0 44 0 43 0"/>
  <path class="a-spear" d="M176 26l-32 206"/><path class="a-tip" d="M178 0l12 34-26-4z"/>`)

/** The mouth of the tunnel: ice around it and none inside, a faint light, a red puddle. */
export const tunnel = () => svg('h-tunnel', '0 0 360 330', `
  <path class="a-red" d="M34 300l-28-90 30-120 84-74 116-10 86 62 32 110-22 112-60 34h-180z"/><path class="a-pale" d="M6 210l74-20M36 90l62 32M120 16l14 72M236 6l-14 78M322 68l-62 52M354 178l-70 8M332 290l-62-42M34 300l60-50"/>
  <circle class="a-mouth" cx="182" cy="172" r="102"/><circle class="a-ring" cx="188" cy="162" r="78"/><circle class="a-ring" cx="193" cy="153" r="54"/><circle class="a-ring" cx="197" cy="146" r="33"/><circle class="a-glow" cx="200" cy="141" r="24"/><circle class="a-glow" cx="200" cy="141" r="13"/><ellipse class="a-puddle" cx="170" cy="240" rx="34" ry="8"/>`)

/** The beach: red ice, bare rock, grey sea. */
export const beach = () => svg('h-beach', '0 0 1440 420', `
  <path class="b-sea" d="M0 214h1440v206h-1440z"/><path class="b-wave" d="M900 250q30-9 60 0t60 0 60 0M1120 286q30-9 60 0t60 0 60 0 60 0M980 330q30-9 60 0t60 0 60 0M1240 232q30-9 60 0t60 0M1180 378q30-9 60 0t60 0 60 0"/>
  <path class="b-rock" d="M0 238l120-30 150 14 130-20 160 26 120-8 90 34 70 50 20 60 60 56h-920z"/><path class="b-crack" d="M60 300l110-20 70 34M300 262l90 30 120-10M560 330l90-26 74 30M180 372l140-20 90 24M640 392l110-18"/>
  <path class="a-red" d="M196 250l-26-70 40-64 92-26 76 30 60-18 74 46 10 66-40 42z"/><path class="a-pale" d="M210 116l44 74-84-10M254 190l48-100M254 190l70 62M254 190l124-70M378 120l28 82 106-54M406 202l-82 50M406 202l116 12"/>`)
