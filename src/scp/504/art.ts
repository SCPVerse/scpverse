// SCP-504: the woman in the booth, who laughs easily, and a man at lunch.
import { box, C, E, g, many, man, P, R, S } from '../../views/rooms/art'

const INK = '#1c2a20'
/** Bust, 200 × 190. Its face follows the class on .tt-who: is-hold, is-laugh, is-ouch. */
export const colleague = () => `<svg viewBox="0 0 200 190" aria-hidden="true"><g class="tt-b">
  <path d="M8 192Q10 142 62 134L84 128H118L140 134Q190 142 192 192z" fill="#efe6cc"/><path d="M80 130L100 158L122 130L112 124H90z" fill="#d0533a"/><path d="M62 134L82 192M140 134L120 192" stroke="#cbbf9d" stroke-width="3" fill="none"/>
  <path d="M86 112h30v22q-15 12-30 0z" fill="#a86a45"/>
  <g class="tt-hd"><path d="M42 70Q34 18 100 14Q168 18 160 74Q170 98 156 112Q150 124 138 116L62 116Q46 124 44 108Q32 94 42 70z" fill="#2a1a14"/>${many(7, (i) => C(48 + i * 17.5, 26 + Math.abs(i - 3) * 6, 15, '#2a1a14'))}
    <path d="M62 66Q62 36 100 36Q140 36 140 66V84Q138 122 101 124Q64 122 62 84z" fill="#c08055"/><path d="M60 62Q76 58 84 42Q104 58 142 56Q138 30 100 29Q62 30 60 62z" fill="#2a1a14"/>
    <path d="M46 74Q40 6 100 5Q162 6 156 74" fill="none" stroke="#d9b24c" stroke-width="7"/><rect x="38" y="62" width="19" height="36" rx="8" fill="${INK}"/><rect x="145" y="62" width="19" height="36" rx="8" fill="${INK}"/>
    <g class="f-n"><path d="M75 65q7-6 15-2M111 63q8-4 15 2" class="ln"/><ellipse cx="83" cy="77" rx="4" ry="5" fill="${INK}"/><ellipse cx="119" cy="77" rx="4" ry="5" fill="${INK}"/><path d="M90 104q11 6 23-1" class="ln"/></g>
    <g class="f-h"><path d="M74 60q8-6 16-3M111 57q8-3 16 3" class="ln"/><ellipse cx="83" cy="77" rx="5.500" ry="6.500" fill="${INK}"/><ellipse cx="119" cy="77" rx="5.500" ry="6.500" fill="${INK}"/><path d="M94 105h14" class="ln"/><circle cx="72" cy="99" r="8" fill="#d0704f" opacity=".6"/><circle cx="130" cy="99" r="8" fill="#d0704f" opacity=".6"/></g>
    <g class="f-l"><path d="M74 62q8-7 16-3M111 59q8-4 16 3M75 79q8-9 16 0M111 79q8-9 16 0" class="ln"/><path d="M82 95Q101 99 120 95Q118 118 101 118Q84 118 82 95z" fill="#4a1a14"/><path d="M85 96.500Q101 100 117 96.500L116 102H86z" fill="#fff8ea"/><path d="M68 84q-5 7-1 10q4-3 1-10zM134 84q5 7 1 10q-4-3-1-10z" fill="#bfe0e6"/></g>
    <g class="f-o"><path d="M74 60l16 6M127 60l-16 6M76 74l13 5l-13 4M126 74l-13 5l13 4" class="ln"/><path d="M88 106q4-6 8 0t8 0t8 0" class="ln"/></g>
    <path d="M101 82q-5 9 2 10" class="ln" style="stroke:#8f5836"/></g></g></svg>`

/** The cafeteria, 320 × 200: a man lifts his fork. The slices are the ones listening. */
export const cafe = () => {
  const plate = (x: number, y: number, n: number, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${E(0, 0, 25, 5.500, '#f7f3e6') + E(0, -1, 19, 3.600, '#dcd6c2') + many(6, (i) => E(-13 + i * 5.400, -4 - (i % 2) * 2, 5.400, 3, i % 2 ? '#6aa64e' : '#4f8f3a'))}${many(n, (i) => `<g transform="translate(${-11 + i * 9} -9)"><g class="tt-sl" style="--d:${i * 70}ms">${E(0, 0, 6, 5.400, '#c23620') + E(0, 0, 4.700, 4.100, '#ee5f3f') + many(3, (j) => E((j - 1) * 2.700, 0.500, 0.800, 1.300, '#f9e09a'))}</g></g>`)}</g>`
  const fork = `<g transform="rotate(-24)">${S('M0 3V-19', '#e8ecec', 2) + S('M-3.500 -28V-20Q0 -16 3.500 -20V-28M0 -28V-18', '#e8ecec', 1.300)}</g>`
  return `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${box(320, 200, '#5f9a92', '#3c5a56', { dado: '#4d857d' })}
    ${R(120, 26, 84, 54, '#9c6b3c', 1) + R(124, 30, 76, 46, '#d9b076') + R(130, 35, 20, 26, '#fdf6e4') + R(154, 34, 18, 18, '#f3cf5a') + R(176, 38, 18, 24, '#fdf6e4') + S('M134 41h12M134 46h12M134 51h8M180 44h10M180 49h10', '#5b5a50', 1.300) + C(140, 36, 1.600, '#c23620') + C(163, 35, 1.600, '#2f6d68') + C(185, 39, 1.600, '#c23620')}
    ${g('tt-mn', man(162, 188, { h: 118, sit: true, coat: '#c9793a', s: 1, hr: 1, a: 128, b: 40, hold: fork }))}
    ${R(20, 146, 280, 8, '#e9dcc0', 1) + R(20, 154, 280, 3, '#b3a27c') + R(40, 157, 8, 40, '#8f8468') + R(272, 157, 8, 40, '#8f8468')}
    ${plate(76, 144, 3) + plate(172, 145, 2, 0.86) + plate(248, 144, 3)}${P('M112 145l2-17h12l2 17z', '#cfe3e4', '', 0, 'opacity=".8"')}</svg>`
}
