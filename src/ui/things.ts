// The three things in boxes and the statue, drawn once: the page of one minute (src/views/minute.ts) and the cell that needs
// cleaning (src/views/cleaning.ts) use them.
export type Thing = '504' | '999' | '426'
/** The ink of every outline. */
export const K = 'stroke="#17110d" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'
export const OBJ: Record<Thing, string> = {
  '504': `<g ${K}><circle cy="-40" r="42" fill="#d8361f"/><path d="M0-78q-8-14 6-24M0-78q-26-12-36 6 20 4 36-6 22 16 38 4-16-16-38-4z" fill="#4d8a3a"/></g><path d="M-22-56q4-14 18-18" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7"/>`,
  '999': `<g ${K}><path d="M-74 0q-12-66 38-84 38-14 74 4 46 26 36 80z" fill="#f58a1f"/><path d="M-70-24q-26-16-26-36M72-24q26-16 24-38" fill="none" stroke-width="20"/><path d="M-70-24q-26-16-26-36M72-24q26-16 24-38" fill="none" stroke="#f58a1f" stroke-width="10"/></g><circle cx="-18" cy="-48" r="7" fill="#17110d"/><circle cx="20" cy="-48" r="7" fill="#17110d"/><path d="M-10-30q12 14 24 0" fill="none" stroke="#17110d" stroke-width="5" stroke-linecap="round"/>`,
  '426': `<g ${K}><g class="th-toast"><path d="M-30-74q-8-34 30-34t30 34v30h-60z" fill="#e9b469"/></g><path d="M-62 0v-52q0-26 28-26h68q28 0 28 26V0z" fill="#c22f1d"/><path d="M62-50h16v18H62" fill="#fff3da"/><path d="M-50 0v8M50 0v8" stroke-width="10"/></g><path d="M-46-20h70" stroke="#fff3da" stroke-width="5" stroke-linecap="round"/>`,
}
export const statue = '<g transform="translate(-58 -150)"><path d="M30 146 26 62q0-14 14-16l4-30 16-10 18 4 6 32q14 4 12 20l-6 84H64l-3-20-3 20z" fill="#a0947a" stroke="#17110d" stroke-width="5" stroke-linejoin="round"/><path d="M78 10l6 32q14 4 12 20l-6 84H76l4-84z" fill="#857a62"/><circle cx="53" cy="24" r="5" fill="#17110d"/><circle cx="69" cy="24" r="5" fill="#17110d"/></g>'
