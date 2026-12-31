// The drawings of SCP-024: one obstacle course printed twice, as the tape shows it and as the winner told it. Every place is
// in the same spot both times. What is missing on the told side is the point, so nothing here says it in words.
export type Side = 'tape' | 'told'

/** Joints of a small figure standing on 0 0, about 100 high: head, then trunk, legs and arms. */
const POSE = {
  run: ['9 -92', 'M4-76L-3-44', 'M-3-44L15-27L7 0M-3-44L-17-24L-36-17', 'M4-74L20-58L33-69M4-74L-15-64L-20-46'],
  hang: ['0 -92', 'M0-76L5-44', 'M5-44L18-22L10 0M5-44L-4-20L-17-4', 'M0-74L-10-100L-4-126M0-74L10-100L4-126'],
  climb: ['8 -92', 'M3-76L-4-45', 'M-4-45L18-38L16-14M-4-45L-8-22L-22 0', 'M3-73L22-80L32-98M3-73L22-60L34-66'],
  win: ['0 -94', 'M0-78L0-45', 'M0-45L-9-22L-13 0M0-45L9-22L13 0', 'M0-75L-20-92L-19-116M0-75L20-92L19-116'],
}
const man = (p: keyof typeof POSE, at: string, k = 1) => {
  const [h, t, l, a] = POSE[p]
  return `<g class="t-man" transform="translate(${at}) scale(${k})"><circle cx="${h.split(' ')[0]}" cy="${h.split(' ')[1]}" r="11"/><path stroke-width="19" d="${t}"/><path stroke-width="11" d="${l}"/><path stroke-width="8.500" d="${a}"/></g>`
}
const box = '<g class="t-box"><path d="M-27-148h54v34h-54z"/><path class="t-rib" d="M-4-148h8v34h-8zM-27-134h54v7h-54z"/><path class="t-rib" d="M0-149c-20-18-22 2 0 0c20-18 22 2 0 0"/></g>'

const bulbs = (d: [number, number][]) => d.map(([a, b]) => `<circle class="t-bulb" cx="${a}" cy="${b}" r="5"/>`).join('')
const arc = (cx: number, cy: number, r: number, n: number): [number, number][] => Array.from({ length: n }, (_, i) => { const a = Math.PI * (1 + i / (n - 1)); return [Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r)] })

/** Whoever holds a stretch of the course: on the tape a person in a costume, standing still. */
const costume = `<g class="t-cos"><path class="c1" d="M738 470l26-172q36-34 72 0l26 172z"/><path class="c2" d="M800 283l21 47-21 47-21-47zM800 377l21 46-21 47-21-47zM764 298l15 32-24 26zM836 298l-15 32 24 26zM779 330l21 47-27 40-21-28zM821 330l-21 47 27 40 21-28z" opacity=".9"/>
<path class="c3" d="M757 296q43-34 86 0l-7 20q-36-23-72 0z"/><path class="c4" d="M766 214l-13-50 28 20 19-38 19 38 28-20-13 50z"/><path class="c5" d="M764 214q36-20 72 0q4 52-36 78q-40-26-36-78z"/><path class="c6" d="M776 236q9-9 19 0q-9 8-19 0zM805 236q9-9 19 0q-9 8-19 0zM784 264q16 10 32 0q-16 4-32 0z"/><path class="c7" d="M694 372L906 338"/><circle class="c5" cx="764" cy="361" r="11"/><circle class="c5" cx="838" cy="349" r="11"/></g>`
/** The same figure as the winner remembers it: too big for the room, and with no face. */
const shadow = '<path class="t-shade" d="M596 470C616 340 622 250 690 214C730 194 762 196 776 176C742 152 734 104 740 46L716-40L776 8L812-60L850 8L910-40L886 46C892 104 884 152 850 176C864 196 900 194 938 214C1006 250 1012 340 1034 470zM700 236L520 296L516 284L690 214z"/>'

function stage(side: Side): string {
  const tape = side === 'tape'
  const stripes = `<defs><pattern id="t-s-${side}" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="skewX(-38)"><rect class="t-a" width="34" height="34"/><rect class="t-b" width="17" height="34"/></pattern></defs>`
  return `${stripes}
<path class="t-wall" d="M0 0h1200v470H0z"/>${tape ? `<path class="t-ray" d="M600 470L-60 90V-60zM600 470L120-60H300zM600 470L470-60H640zM600 470L800-60H960zM600 470L1140-60h200V100zM600 470L1300 250V350z"/><path class="t-glow" d="M108 0H1092L1186 470H14z"/>` : ''}
${tape ? '' : shadow}
<path class="t-rope" d="M392 0V206M470 0V206M548 0V206"/>${[392, 470, 548].map((a) => `<circle class="t-ring" cx="${a}" cy="224" r="17"/>`).join('')}
<path class="t-c" d="M22 470V262q0-92 78-92t78 92v208z"/><path class="t-dark" d="M44 470V268q0-74 56-74t56 74v202z"/>${bulbs(arc(100, 260, 67, 9))}
<g class="t-horn"><path d="M196 214l44-24v64l-44-24z"/><path d="M182 212h16v20h-16z"/></g><path class="t-call" d="M254 206q8 16 0 32M268 198q13 24 0 48"/>
<path d="M190 470l122-96v96z" fill="url(#t-s-${side})"/><path class="t-c" d="M312 374h52v96h-52z"/><path class="t-lip" d="M306 366h64v12h-64z"/>
<g class="t-soft"><circle cx="386" cy="452" r="20"/><circle cx="424" cy="446" r="25"/><circle cx="470" cy="452" r="20"/><circle cx="508" cy="446" r="25"/><circle cx="550" cy="452" r="19"/><circle cx="446" cy="464" r="17"/><circle cx="530" cy="464" r="17"/></g>
<path d="M576 344h72v126h-72z" fill="url(#t-s-${side})"/><path class="t-lip" d="M568 334h88v13h-88z"/><path class="t-c" d="M648 388h38v82h-38zM686 430h38v40h-38z"/>
<path class="t-post" d="M914 470V336M982 470V336"/><path class="t-lip" d="M902 398l94-26v14l-94 26zM902 344l94-26v14l-94 26z"/>
<path class="t-c" d="M1020 470v-46h40v-44h76v44h40v46z"/><path class="t-lip" d="M1014 416h50v12h-50zM1132 416h50v12h-50zM1052 370h92v13h-92z"/><path class="t-arch" d="M1022 414V236a76 76 0 0 1 152 0v178"/>${bulbs(arc(1098, 236, 76, 9))}
${tape ? costume : ''}
${tape ? man('run', '246 424') + man('hang', '470 338') + man('climb', '618 334') + man('run', '934 392', 0.94) : ''}
<g transform="translate(1098 370)">${man('win', '0 0', 1.050)}<g transform="scale(1.050)">${box}</g></g>
<path class="t-floor" d="M0 470h1200v92H0z"/>`
}
/** The same crowd every time the page opens: heads and arms along the edge of the stage. */
function crowd(): string {
  let back = ''
  let front = ''
  for (let i = 0; i < 26; i++) {
    const a = i * 47 + ((i * 29) % 17)
    const up = (i * 7) % 5
    const arm = up === 0 ? `M-20 34L-34-6L-26-36M20 34L36-4L28-34` : up === 2 ? 'M20 34L38 4L36-28' : up === 3 ? 'M-20 34L-36 2L-30-26' : ''
    const g = `<g transform="translate(${a} ${(i % 2 ? 508 : 532) + ((i * 13) % 11)})"><path class="t-arm" d="${arm}"/><circle r="${18 + ((i * 5) % 4)}"/><path d="M-38 90q0-64 38-64t38 64z"/></g>`
    if (i % 2) back += g
    else front += g
  }
  return `<g class="t-crowd is-far"><g>${back}</g></g><g class="t-crowd"><g>${front}</g></g>`
}
/** Two pieces side by side, cut between two obstacles; on a phone the second goes under the first, and the course goes on. */
export function scene(side: Side): string {
  const all = stage(side) + (side === 'tape' ? crowd() : '')
  const part = (a: number, w: number) => `<svg viewBox="${a} 0 ${w} 560" style="aspect-ratio:${w}/560">${all.replace(/t-s-t/g, `t-s${a}-t`)}</svg>`
  return `<div class="t-scene is-${side}" aria-hidden="true">${part(0, 564)}${part(564, 636)}</div>`
}

/** One of the six studios. They are all this same drawing: that is how the hiding works. */
export const studios = () => `<div class="t-six" aria-hidden="true">${'<svg viewBox="0 0 150 112"><path class="s1" d="M8 104V40h134v64z"/><path class="s1" d="M30 40V18h90v22z"/><path class="s2" d="M38 24h74v10H38z"/><path class="s2" d="M58 104V62h34v42z"/><path class="s3" d="M75 62v42"/><path class="s2" d="M18 54h26v16H18zM106 54h26v16h-26z"/><path class="s4" d="M0 104h150v4H0z"/><g class="s5"><circle cx="112" cy="79" r="4.500"/><path d="M106 104V88q0-4 6-4t6 4v16z"/></g></svg>'.repeat(6)}</div>`

/** The last picture: the box outside the main door, shut, with nobody near it. */
export const street = () => `<svg class="t-street" viewBox="0 0 1000 540" preserveAspectRatio="xMinYMax slice" aria-hidden="true">
<path class="n1" d="M0 0h1000v440H0z"/><path class="n2" d="M0 70h1000M0 140h1000M0 210h1000M0 280h1000M0 350h1000M90 0v70M330 0v70M570 0v70M210 70v70M450 70v70M90 140v70M330 140v70M570 140v70M210 210v70M450 210v70M90 280v70M330 280v70M570 280v70M210 350v90M450 350v90"/>
<path class="n3" d="M650 440V120h270v320z"/><path class="n4" d="M668 440V138h112v302zM790 440V138h112v302z"/><path class="n5" d="M762 262v64M808 262v64"/><path class="n6" d="M684 158h80v80h-80zM806 158h80v80h-80z"/><path class="n3" d="M690 62h190v34H690z"/>
<path class="n7" d="M0 440h1000v120H0z"/><path class="n8" d="M0 500h1000M160 440l-50 60M420 440l-20 60M640 440l10 60M880 440l44 60"/><ellipse class="n9" cx="336" cy="506" rx="150" ry="17"/>
<path class="m1" d="M320 330h32v176h-32z"/><path class="m2" d="M206 330V236q0-62 58-62h142q58 0 58 62v94z"/><path class="m3" d="M206 330V236q0-62 58-62t58 62v94z"/><path class="m4" d="M230 240h68v11h-68z"/><path class="m5" d="M442 262h14V176h36v26h-22v60z"/><path class="m6" d="M264 174h142q58 0 58 62"/></svg>`
