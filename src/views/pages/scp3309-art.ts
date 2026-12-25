// SCP-3309: the three snapshots clipped to the files, printed in the same violet as the typing, so that they pale with it.
import type { FileId } from './scp3309-lines'

const V = '#4b2292'
const M = '#a78fd0'
const Q = '#e6def3'
const chair = `<path d="M0 0h120v104H0z" fill="${Q}"/><path d="M0 78h120v26H0z" fill="#d3c5ea"/><path d="M0 77h120" stroke="${M}" stroke-width="1.5"/>
<ellipse cx="63" cy="96" rx="31" ry="4" fill="${M}"/>
<g stroke="${V}" stroke-width="4.5" stroke-linecap="round" fill="none"><path d="M46 95V60M80 95V60M52 88V62M86 20l-3 40M50 20l2 40"/><path d="M47 80h33" stroke-width="3"/></g>
<path d="M49 22q19-7 38 0l-1 8q-18-6-36 0zM50 38q18-6 35 0l-1 7q-16-5-33 0z" fill="${V}"/>
<path d="M44 57h42l6 8H40z" fill="${M}" stroke="${V}" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M47 60h40M45 63h45" stroke="${V}" stroke-width="1"/>`
const lamp = `<path d="M0 0h120v104H0z" fill="#8f76bf"/><path d="M0 92h120v12H0z" fill="${V}"/>
<path d="M60 26L8 104h104z" fill="${Q}" opacity=".5"/>
<path d="M38 42h44v50H38z" fill="${V}"/><path d="M43 47h34v45H43z" fill="${M}"/><path d="M48 53h10v14H48zM62 53h10v14H62zM48 72h10v14H48zM62 72h10v14H62z" fill="#8f76bf"/><circle cx="74" cy="70" r="1.8" fill="${V}"/>
<path d="M34 92h52v5H34z" fill="${Q}"/><path d="M60 8v8" stroke="${V}" stroke-width="3"/><path d="M48 25q2-10 12-10t12 10z" fill="${V}"/><circle cx="60" cy="27" r="5.5" fill="#fff"/>
<path d="M14 92V74q6-7 12 0v18z" fill="${V}" opacity=".6"/><path d="M96 92V80q5-6 10 0v12z" fill="${V}" opacity=".6"/>`
const post = `<path d="M0 0h120v104H0z" fill="${Q}"/><path d="M0 72q34-14 62-4t58-5v41H0z" fill="#cdbde8"/><path d="M52 104q4-22 34-34" stroke="${Q}" stroke-width="9" fill="none"/>
<path d="M56 54h7v44h-7z" fill="${V}"/><ellipse cx="60" cy="98" rx="13" ry="2.5" fill="${M}"/>
<path d="M34 54V38q0-11 11-11h32q11 0 11 11v16z" fill="${M}" stroke="${V}" stroke-width="2.5" stroke-linejoin="round"/><path d="M34 54V38q0-11 11-11t11 11v16z" fill="${V}"/>
<path d="M78 40V24h11v7H81" fill="${V}" stroke="${V}" stroke-width="2"/><path d="M39 40l13-4 4 9-13 4z" fill="#fff" stroke="${V}" stroke-width="1.2"/><path d="M39 40l8 3 5-7" fill="none" stroke="${V}" stroke-width="1.2"/>`
export const photo = (id: FileId) => `<svg viewBox="0 0 120 104" aria-hidden="true">${{ chair, lamp, post }[id]}</svg>`
/** The two ways a line can be turned. */
export const turnSvg = '<svg class="wg-ud" viewBox="0 0 20 32" aria-hidden="true"><path d="M4 12l6-6 6 6M4 20l6 6 6-6"/></svg>'
export const envelope = '<svg viewBox="0 0 180 104" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2h176v100H2z" fill="#fff8ea" stroke="#d9a48f" stroke-width="2"/><path d="M2 102l66-54M178 102l-66-54" stroke="#d9a48f" stroke-width="2"/><path d="M2 2l88 62 88-62" fill="#fdeedd" stroke="#d9a48f" stroke-width="2" stroke-linejoin="round"/></svg>'
