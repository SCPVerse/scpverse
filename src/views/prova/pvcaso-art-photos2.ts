// The second half of the case desk photographs (see pvcaso-art-photos.ts): sofa, armchair, canteen, kitchen wall, red door.
import { at, cam, dim, e, l, limb, many, p, patch, pg, r, rnd, shot, write, type Q, type V } from './pvcaso-art-photos-kit'

/* The rest room sofa: a guard, asleep, and what is keeping him company. */
const sofa = () => {
  const cushion = (x: number, y: number, w: number, h: number, a: string, b: string, hi: string, rot: number, mark: string) => at(x, y, p(`M${-w / 2} ${-h / 2 + 6}Q${-w / 2 - 4} ${-h / 2 - 5} ${-w / 2 + 9} ${-h / 2}Q0 ${-h / 2 + 5} ${w / 2 - 9} ${-h / 2}Q${w / 2 + 4} ${-h / 2 - 5} ${w / 2} ${-h / 2 + 7}Q${w / 2 - 4} 0 ${w / 2} ${h / 2 - 7}Q${w / 2 + 3} ${h / 2 + 5} ${w / 2 - 9} ${h / 2}Q0 ${h / 2 - 4} ${-w / 2 + 9} ${h / 2}Q${-w / 2 - 4} ${h / 2 + 4} ${-w / 2} ${h / 2 - 8}Q${-w / 2 + 4} 0 ${-w / 2} ${-h / 2 + 6}z`, a) + p(`M${w / 2} ${-h / 2 + 7}Q${w / 2 - 4} 0 ${w / 2} ${h / 2 - 7}Q${w / 2 + 3} ${h / 2 + 5} ${w / 2 - 9} ${h / 2}Q0 ${h / 2 - 4} ${-w / 2 + 9} ${h / 2}Q${w * 0.3} ${h * 0.3} ${w / 2} ${-h / 2 + 7}z`, b) + l(`M${-w / 2 + 10} ${-h / 2 + 5}Q0 ${-h / 2 + 10} ${w / 2 - 14} ${-h / 2 + 5}`, hi, 2.4) + mark, 1, rot)
  const stripes = (c: string) => l('M-22-24V24M-8-24V24M8-24V24M22-24V24', c, 4), check = (c: string) => l('M-26-10H26M-26 10H26M-10-24V24M10-24V24', c, 4), dot = (c: string) => many(9, (i) => e(-18 + (i % 3) * 18, -16 + Math.floor(i / 3) * 16, 4.4, c))
  const back = cushion(166, 152, 74, 66, '#d9a62e', '#a87718', '#f6d470', -5, stripes('#fff0c0')) + cushion(248, 150, 76, 68, '#c5452f', '#8c2a1e', '#ec7d5e', 3, check('#f3d9b0')) + cushion(334, 152, 78, 66, '#e9dfc4', '#b5a884', '#fffaf0', -2, dot('#2f7d8a'))
  // the mass: one outline, used for the colour, for what shows through and for the shine
  const mass = 'M150 214Q140 190 160 168Q184 140 226 128Q268 112 304 124Q338 128 356 152Q378 164 388 186Q402 200 396 222Q410 238 398 254Q396 276 380 272Q370 268 368 282Q366 306 348 304Q334 300 334 284Q318 276 306 286Q304 300 292 300Q280 298 280 282Q254 270 238 284Q236 312 218 314Q200 312 200 288Q186 272 172 270Q150 262 154 240Q144 230 150 214z'
  const lamp = e(420, 74, 120, '#6f7a5a', 104) + e(420, 74, 78, '#98955f', 66)
  return shot('#26383a', 2,
    r(-40, -40, 560, 300, '#3c5a55') + lamp + r(-40, 216, 560, 8, '#24393a') + r(-40, 224, 560, 220, '#5b4334') + many(6, (i) => l(`M-40 ${238 + i * i * 5}H520`, '#4a3529', 1.6)) + many(9, (i) => l(`M${30 + i * 60} ${238 + (i % 3) * 20}v${14 + (i % 2) * 14}`, '#4a3529', 1.6))
    // window, notice board and a coffee machine that nobody switched off
    + r(66, 14, 116, 84, '#1c2f33') + r(72, 20, 104, 72, '#122a44') + e(150, 40, 9, '#efe9cf') + e(146, 38, 8, '#122a44') + many(6, (i) => r(70, 20 + i * 12, 108, 5, i % 2 ? '#8fa79c' : '#7b948a')) + r(218, 26, 94, 62, '#8a6137') + r(223, 31, 84, 52, '#b98d56') + at(240, 50, r(-10, -13, 22, 27, '#f4ecd6') + l('M-6-6h13M-6 0h13M-6 6h8', '#8fa79c', 2), 1, -5) + at(272, 58, r(-12, -10, 24, 20, '#f0c94e'), 1, 4) + at(294, 47, r(-9, -11, 17, 22, '#9cc3bb') + l('M-5-4h9M-5 2h9', '#3c5a55', 2), 1, 7)
    // floor lamp behind the arm
    + l('M424 78V262', '#1c2a2b', 5) + p('M394 78L406 32H444L456 78z', '#f7dc8c') + p('M428 78L432 32H444L456 78z', '#e0b658') + p('M394 78h62l-4 7h-54z', '#fff6cf')
    // the sofa
    + e(250, 304, 218, '#2c1e18', 20) + p('M92 126Q94 108 116 108Q250 98 384 108Q404 108 406 128V240H92z', '#1f6470') + p('M100 122Q104 113 118 113Q250 104 382 113Q396 114 398 124Q250 112 100 122z', '#4f9ea0') + l('M196 110v120M302 110v120', '#164a55', 2.6) + p('M92 226H408V286H92z', '#1b5662') + p('M96 214Q96 208 106 208H394Q404 208 404 216V242Q250 252 96 242z', '#2f7f88') + l('M250 210v36', '#1b5662', 2.6) + r(110, 284, 12, 16, '#2b1a12') + r(384, 284, 12, 16, '#2b1a12')
    + back
    // the guard under it: arm, trunk, legs, only as dark shapes
    + p(limb([[150, 208, 24], [188, 206, 31], [240, 212, 30], [286, 214, 25]]), '#1d3557') + p(limb([[280, 208, 19], [322, 196, 17], [360, 204, 15], [408, 206, 13]]), '#182a46') + p(limb([[284, 222, 18], [330, 222, 16], [374, 222, 14], [412, 224, 13]]), '#22395c') + p(limb([[176, 200, 12], [204, 222, 10], [236, 214, 9]]), '#2c4a76') + e(246, 212, 9, '#c78a62', 7) + r(268, 196, 7, 38, '#0f1a2c')
    // sofa arms, the near side
    + p('M62 178Q62 156 88 156Q114 156 116 180V288H64z', '#256e79') + p('M62 178Q62 156 88 156Q114 156 116 180Q104 168 88 168Q72 168 62 178z', '#5fb0ae') + p('M104 176Q116 176 116 190V288H104z', '#1a525d')
    + p('M392 208Q392 190 414 190Q438 190 440 212V288H392z', '#256e79') + p('M392 208Q392 190 414 190Q438 190 440 212Q428 201 414 201Q400 201 392 208z', '#5fb0ae')
    // the boots, over the other arm
    + at(424, 196, p('M-20-12H6Q9-22 7-32Q7-40 15-40Q23-39 24-28L25 6Q25 12 17 12H-20z', '#15171c') + p('M15-40Q23-39 24-28L25 6Q25 12 20 12Q19-14 15-40z', '#5c4636') + l('M-14-8H2M-10-3l6-6M-3-3l6-6', '#6d7683', 1.8) + p('M-24-12h8v24h-8z', '#2a3f63'), 1, 6) + at(430, 218, p('M-24-11H4Q8-20 7-30Q8-38 16-37Q24-35 24-25L24 7Q24 12 17 12H-24z', '#23262d') + p('M16-37Q24-35 24-25L24 7Q24 12 20 12Q20-14 16-37z', '#7a5d47') + l('M-16-7H1M-11-2l6-6M-4-2l6-6', '#8f98a5', 1.8) + p('M-28-11h8v23h-8z', '#314a73'), 1, 14)
    // pillow, then the mass
    + cushion(122, 186, 92, 56, '#f1ead6', '#c3b897', '#ffffff', -14, '')
    + `<clipPath id="ph6c"><path d="${mass}"/></clipPath>` + p(mass, '#f08c1d', 'opacity="0.66"') + '<g clip-path="url(#ph6c)">' + p('M140 250Q250 236 410 214V330H140z', '#d8660f', 'opacity="0.5"') + p('M150 214Q140 190 160 168Q184 140 226 128Q268 112 304 124Q338 128 356 152Q378 164 388 186L372 190Q350 160 316 146Q270 130 226 148Q182 166 168 196Q162 216 168 240L150 240z', '#ffc65c', 'opacity="0.75"') + many(13, (i) => e(186 + ((i * 67) % 190), 168 + ((i * 41) % 90), 2 + (i % 4), '#ffe09a', undefined, 'opacity="0.75"')) + p('M196 312Q190 280 206 276Q214 296 212 314zM334 304Q332 288 344 280Q348 294 344 306z', '#ffb443', 'opacity="0.8"') + '</g>'
    + l('M208 150Q232 134 262 130', '#fff7de', 8) + l('M278 129l10 1', '#fff7de', 7) + l('M352 168Q368 178 374 194', '#fff0c4', 5) + l('M208 296v8M342 290v6M288 288v4', '#fff0c4', 4) + l('M388 236q4 6 0 12', '#fff0c4', 3.4)
    // his head, on the pillow, and the cap
    + at(124, 172, p('M12 20Q24 26 40 22L42 44Q20 46 4 34z', '#a8683f') + p('M-24-2Q-26-28 0-30Q26-30 27-2Q28 22 14 30Q4 36-8 31Q-23 24-24-2z', '#cf9468') + p('M27-2Q28 22 14 30Q4 36-8 31Q10 26 14 8Q16-12 12-28Q26-24 27-2z', '#a8683f') + p('M-24-4q-7-2-7 6t8 8z', '#cf9468') + e(-13, 12, 6, '#e08a6a', 4.4) + e(16, 12, 5, '#c06a4c', 4)
      + l('M-17 0q5 5 10 0M5 0q5 5 10 0', '#3a2015', 2.6) + l('M-18-9q5-4 10-1M5-10q6-3 10 1', '#4a2a1a', 3) + p('M-2 0Q-6 10-2 11Q3 12 5 9', '#b87850') + l('M-12 17Q0 29 13 16', '#5c1f16', 2.8) + l('M-14 15l-2 3M15 14l3 2', '#8a4a30', 2) + p('M-25-10Q-30-30-14-31L22-24Q28-18 27-8L22-14L-18-12z', '#4a2a1a')
      + at(-4, -26, p('M-30 2Q-34-26-4-30Q28-32 30-6L28 4Q0-6-30 2z', '#24407a') + p('M30-6L28 4Q14-2 2-2Q18-10 14-28Q28-24 30-6z', '#182b55') + p('M-31 1Q0-8 29 3L30 10Q-2 0-30 9z', '#0f1c38') + p('M-30 8Q-46 10-46 18Q-26 18-8 5z', '#101a30') + p('M-6-20l4-5 5 4-1 8-6 2z', '#e8c65a'), 1, -24), 1, -30)
    // two arms of the same stuff: one from behind the pillow, one over the shoulder
    + p(limb([[196, 176, 19], [176, 158, 15], [164, 164, 12], [158, 180, 11], [154, 196, 12]]), '#ee8a1c') + p(limb([[192, 171, 9], [176, 154, 6], [166, 158, 4]]), '#ffc65c') + l('M178 150q-7 0-11 5', '#fff7de', 4)
    + p(limb([[186, 246, 22], [160, 240, 17], [140, 228, 14], [126, 217, 13], [112, 210, 14]]), '#d8700f') + p(limb([[186, 242, 20], [160, 236, 15], [140, 224, 12], [126, 213, 11], [112, 206, 12]]), '#f5952a') + p(limb([[178, 232, 6], [154, 226, 5], [136, 214, 4], [118, 203, 4]]), '#ffc65c') + l('M148 221q-8-3-14-8M116 200q-6 0-9 4', '#fff7de', 4)
    // a mug and a sock of light on the floor
    + e(66, 318, 20, '#33241c', 5) + p('M50 292h28v22q0 5-6 5H56q-6 0-6-5z', '#e9e2cd') + p('M70 292h8v22q0 5-6 5h-6z', '#b9ae8f') + e(64, 292, 14, '#4a2a1a', 4) + l('M50 298q-10 0-9 8t10 6', '#e9e2cd', 4)
    // the doorway we are looking from
    + r(-40, -40, 58, 460, '#0f1a1c') + r(18, -40, 6, 460, '#2d4342') + r(462, -40, 60, 460, '#0f1a1c'),
    dim('ph6v', 236, 188, 320, '#0a1213', 0.78, 0.48))
}

/* The big armchair, already taken. */
const armchair = () => {
  const L = ['#2e150c', '#4c2615', '#6d3a20', '#8f5230', '#b97a4c', '#e0ab79']
  const studs = (path: Q[]) => path.map(([x, y]) => e(x, y, 2.2, '#d9a94e') + e(x - 0.6, y - 0.7, 0.8, '#fff0bd')).join('')
  const G = ['#4a4f55', '#747a80', '#9aa0a3', '#c4c7c5', '#ecebe4']
  // the body: from the shoulders to the flat end
  const trunk = 'M196 176Q214 152 250 146Q276 142 296 148L300 226Q262 238 214 234Q190 232 186 214z'
  const cat = e(226, 236, 104, '#2e150c', 11, 'opacity="0.75"')
    + p(trunk, G[2]) + `<clipPath id="ph7c"><path d="${trunk}"/></clipPath><g clip-path="url(#ph7c)">` + p('M180 206Q230 218 306 204V244H180z', G[3]) + p('M180 222Q240 232 306 220V244H180z', G[1]) + ['M214 146Q208 172 216 196', 'M232 140Q224 172 234 206', 'M250 138Q243 170 252 208', 'M267 136Q261 170 269 206', 'M283 136Q278 168 285 204'].map((x, i) => l(x, G[0], 6.5 - (i % 2))).join('') + l('M196 170Q240 142 300 146', G[0], 5) + l('M222 160q3 16 0 26M241 158q-3 16 1 28M259 156q-3 18 0 30', G[3], 2.4) + '</g>'
    // the far foreleg and the near one, stretched past the form
    + p(limb([[196, 214, 14], [168, 226, 11], [138, 232, 9.5], [118, 234, 10]]), G[1]) + p(limb([[214, 218, 16], [186, 234, 12], [156, 243, 10], [134, 246, 11]]), G[2]) + p(limb([[206, 214, 7], [182, 229, 6], [156, 238, 5], [136, 241, 5]]), G[3]) + l('M196 220l8 14M182 226l7 14M168 231l5 13', G[0], 4) + l('M129 243l-2 8M136 244l-1 9M113 231l-3 7', G[0], 1.8) + p(limb([[140, 247, 9], [128, 247, 10]]), G[4]) + l('M124 244l-1 7M131 244l-1 8', G[1], 1.8)
  const head = at(166, 186, p('M-32-12L-36-44Q-34-48-28-44L-8-28zM32-12L38-42Q36-47 30-43L10-28z', G[1]) + p('M-30-20L-32-38L-15-28zM30-20L34-36L17-28z', '#d79a90') + p('M-37 2Q-38-28 0-31Q38-28 38 2Q38 22 22 30Q0 38-22 30Q-37 22-37 2z', G[2]) + p('M38 2Q38 22 22 30Q0 38-22 30Q12 30 22 12Q28-8 20-26Q38-18 38 2z', G[1])
    + l('M-12-28q2 8 1 14M0-31v18M12-28q-2 8-1 14M-5-16l5-6 5 6', G[0], 4) + l('M-36-4l11 3M-36 7l10 0M37-4l-11 3M37 7l-10 0', G[0], 3.6) + e(-8, 16, 12, G[4], 9) + e(8, 16, 12, '#d6d6ce', 9) + p('M-14 22Q0 34 14 22Q8 32 0 32T-14 22z', G[4])
    + l('M-23 1Q-15 9-7 1M7 1Q15 9 23 1', '#23272b', 3) + p('M-5 7H5L0 13z', '#c9736b') + l('M0 13v3M0 16q-4 5-8 3M0 16q4 5 8 3', '#23272b', 1.8) + l('M-14 15l-28-4M-14 18l-28 3M14 15l28-4M14 18l28 3', '#fffdf4', 1.2), 1, -5)
  const btn = (x: number, y: number) => l(`M${x} ${y}L${x - 26} ${y - 26}M${x} ${y}L${x + 26} ${y - 26}`, L[1], 2.4) + l(`M${x - 4} ${y - 9}q-7-7-15-12`, L[4], 2) + e(x, y, 4, L[1]) + e(x - 0.8, y - 1, 1.8, L[4])
  return shot('#2b3b36', -2.4,
    r(-40, -40, 560, 460, '#33483f') + e(112, 60, 190, '#40594c', 160) + many(11, (i) => r(-30 + i * 52, -40, 3, 300, '#293c34')) + r(-40, 212, 560, 10, '#22322c') + r(-40, 222, 560, 200, '#2a2320')
    // shelves with files on one side, a picture on the other
    + r(388, 18, 110, 206, '#3a2416') + [30, 92, 154].map((y, j) => r(394, y, 100, 54, '#1c110b') + many(8, (i) => r(396 + i * 12, y + 6 + ((i * 5 + j * 3) % 9), 10, 48 - ((i * 5 + j * 3) % 9), ['#7d2f22', '#2f5a5c', '#b08a3c', '#4d5b3a'][(i + j) % 4]))).join('') + r(10, 26, 62, 78, '#8f6a2c') + r(16, 32, 50, 66, '#a9b79a') + p('M16 98V78L34 58L46 74L54 66L66 82V98z', '#4c6a58')
    // the chair: wings, back, arms, seat
    + p('M92 86Q92 20 150 14Q230 0 316 12Q372 20 374 84Q376 150 366 214L340 250H126L100 214Q90 150 92 86z', L[2]) + p('M374 84Q376 150 366 214L340 250H300Q340 190 338 92Q336 40 300 11Q372 16 374 84z', L[1]) + p('M96 82Q98 26 152 19Q230 6 314 17Q344 22 358 42Q330 28 300 26Q230 16 160 28Q118 34 112 84Q108 130 114 190Q96 140 96 82z', L[4])
    + p('M128 88Q128 46 162 42Q232 32 304 41Q336 46 338 88Q342 140 334 216H134Q124 140 128 88z', L[3]) + p('M338 88Q342 140 334 216H290Q316 160 312 90Q310 58 292 40Q336 42 338 88z', L[2]) + btn(174, 78) + btn(233, 74) + btn(292, 78) + btn(203, 110) + btn(263, 110) + btn(174, 142) + btn(233, 140) + btn(292, 142)
    + studs(Array.from({ length: 21 }, (_, i): Q => { const a = Math.PI * (1 + i / 20); return [233 + Math.cos(a) * 112, 92 + Math.sin(a) * 57] }))
    + p('M122 218Q230 204 344 218L356 262H110z', L[3]) + p('M122 218Q230 204 344 218L346 226Q230 212 120 226z', L[4]) + p('M110 256H356V300H110z', L[1])
    // the folded form under her chin
    + '<g transform="translate(-22 -4)">' + p('M150 246L236 228L292 247L262 276L206 284z', '#2e150c', 'opacity="0.5"') + p('M146 240L230 224L288 242L258 272Q230 274 200 280z', '#f8f2de') + p('M200 280Q230 274 258 272L258 290Q228 292 202 298z', '#cfc4a0') + p('M230 224L288 242L258 272L252 270L276 244L226 227z', '#d9cfae') + l('M206 262l44-7M210 269l40-6M218 254l40-6', '#8a9a94', 2.4) + r(228, 276, 22, 8, '#b3261a', 'transform="rotate(-6 239 280)"') + '</g>' + '<g transform="translate(26 14) scale(0.93)">' + cat + head
    // where she ends: flat, smooth and nothing else
    + '<ellipse cx="298" cy="187" rx="23" ry="40" transform="rotate(-3 298 187)" fill="#000"/></g>'
    + p('M64 176Q62 148 92 146Q122 146 124 176L128 300H70z', L[3]) + p('M64 176Q62 148 92 146Q122 146 124 176Q112 160 92 160Q74 160 64 176z', L[5]) + p('M108 164Q124 162 124 178L128 300H112z', L[1]) + studs(Array.from({ length: 9 }, (_, i): Q => [74 + i * 0.7, 178 + i * 13]))
    + p('M344 176Q346 146 376 146Q406 148 404 178L398 300H340z', L[2]) + p('M344 176Q346 146 376 146Q406 148 404 178Q392 160 376 160Q356 160 344 176z', L[4]) + p('M388 166Q404 164 404 180L398 300H384z', L[0]) + studs(Array.from({ length: 9 }, (_, i): Q => [350 + i * 0.3, 180 + i * 13]))
    // the desk in front, with a director's things on it
    + p('M-40 288H520V304H-40z', '#c08a52') + p('M-40 304H520V420H-40z', '#5b3419') + p('M-40 304H520V311H-40z', '#3b200e') + l('M-30 294H300M340 297H510', '#dcab72', 2) + p('M14 288l84-9 10 11-88 10z', '#1f4a47') + p('M20 286l70-7 9 9-72 8z', '#f4ecd6') + l('M34 288l44-4M37 292l32-3', '#a9b3a2', 2) + at(410, 286, p('M-30 6Q-30-14-14-16H26Q40-14 40 6z', '#1b2220') + e(4, -6, 10, '#c9c2a8', 7) + e(4, -6, 4.4, '#1b2220', 3) + p('M-34-18Q-34-28-24-28H34Q44-28 44-18L34-14Q32-20 24-20H-14Q-22-20-24-14z', '#0f1514') + l('M-22-25H32', '#6f8078', 2.4)) + l('M300 292l34-8', '#7d2f22', 4) + l('M334 284l6-1.400', '#e8c65a', 4),
    dim('ph7v', 226, 176, 320, '#120c08', 0.78, 0.48))
}

/* The canteen: back again, and hungry. */
const lunch = () => {
  const S = ['#8d4c33', '#c98660', '#e9b58f', '#f8d3b2'], B = ['#1f3f5c', '#2f5f86', '#4a82ac', '#79abd0']
  const label = (word: string, x: number, y: number, rot: number, band: string, ink: string, w: number) => at(x, y, r(-w / 2 + 2, -17, w, 40, '#16304a', 'opacity="0.45" rx="4"') + r(-w / 2, -20, w, 40, '#fffdf4', 'rx="4"') + p(`M${-w / 2} -11V-16Q${-w / 2} -20 ${-w / 2 + 4} -20H${w / 2 - 4}Q${w / 2} -20 ${w / 2} -16V-11z`, band) + at(-(word.length * 14.5 - 4.5) * 0.5 * 1.12, -5, write(word, ink, 3), 1.12), 1, rot)
  const snow = (path: string, low: string) => p(path, '#ffffff') + p(low, '#b9d3df')
  const body = 'M120 300Q104 232 126 198Q140 178 186 168L262 168Q308 178 322 198Q344 232 330 300z'
  return shot('#8fa79b', -2.2,
    r(-40, -40, 560, 250, '#b9c8b4') + r(-40, 120, 560, 160, '#6f9386') + r(-40, 116, 560, 6, '#47685e') + many(12, (i) => l(`M${-20 + i * 46} 122V280`, '#5f8276', 2)) + l('M-40 176H520M-40 230H520', '#5f8276', 2)
    // neon tube: cold light on everything from above
    + e(250, 6, 220, '#d6e2cd', 46) + r(130, 2, 232, 7, '#5f7a74') + r(136, 8, 220, 9, '#fbfff0', 'rx="4"') + r(130, 6, 10, 13, '#47615c') + r(352, 6, 10, 13, '#47615c')
    // the hatch, closed at this hour
    + r(364, 52, 130, 62, '#47615c') + many(6, (i) => r(369, 56 + i * 9, 126, 7, i % 2 ? '#93a89f' : '#a7bbb1')) + r(356, 112, 150, 9, '#e3e6d6')
    // the fan, going
    + l('M66 154V300', '#2b4244', 8) + l('M63 154V300', '#6f8f8c', 2) + e(66, 98, 58, '#2b4244') + e(66, 98, 54, '#9fc0b8') + at(66, 98, many(3, (i) => at(0, 0, p('M0-6Q22-48 46-26Q50-8 8 4z', '#e9f1e2', 'opacity="0.95"') + p('M0-6Q6-46 24-46Q10-30 6-4z', '#cfe0d6', 'opacity="0.75"'), 1, i * 120 + 14))) + many(3, (i) => `<circle cx="66" cy="98" r="${20 + i * 14}" fill="none" stroke="#5d7f7b" stroke-width="1.6"/>`) + many(12, (i) => l(`M66 98L${(66 + Math.cos((i * Math.PI) / 6) * 55).toFixed(1)} ${(98 + Math.sin((i * Math.PI) / 6) * 55).toFixed(1)}`, '#5d7f7b', 1.5)) + e(66, 98, 11, '#c9442f') + e(63, 95, 4, '#f19a80') + l('M128 78q14-6 24 0t22 0M130 100q12-6 20 0', '#f2f7ea', 2.6, 'opacity="0.8"')
    // chair back, trunk, sleeves
    + p('M112 190Q112 176 126 176H322Q336 176 336 190V290H112z', '#b5562f') + p('M112 190Q112 176 126 176H322Q336 176 336 190V196H112z', '#de8450')
    + p(body, B[1]) + p('M150 190Q200 172 262 172Q300 176 312 200Q318 240 300 300H150Q132 236 150 190z', B[2]) + p('M126 198Q140 178 186 168L206 168Q160 186 152 214Q144 250 152 300H120Q104 232 126 198z', B[1]) + p('M150 204q14 6 12 22t10 22-6 30h-18q-10-40 2-74zM294 200q-10 10-6 26t-6 24 8 28h14q12-44-10-78z', B[1])
    + p('M202 150L200 174Q224 194 248 174L246 150z', S[1]) + p('M202 158Q224 176 246 156L247 166Q224 184 201 170z', S[0]) + p('M190 168L200 164Q224 192 248 164L260 168L240 200L224 184L206 200z', B[3]) + p('M224 184L240 200L260 168L250 166z', B[2]) + l('M224 186V204', B[0], 2.4)
    // the head
    + p('M176 112Q168 106 169 118T182 134zM272 112Q281 106 279 118T266 134z', S[1]) + p('M178 104Q178 62 224 62Q270 62 270 104Q273 134 258 150Q242 166 224 166Q206 166 190 150Q175 134 178 104z', S[2]) + p('M270 104Q273 134 258 150Q242 166 224 166Q206 166 190 150Q224 160 244 142Q260 124 256 84Q270 90 270 104z', S[1]) + p('M186 100Q188 80 206 78Q196 96 194 118Q190 126 186 118z', S[3]) + e(194, 128, 11, '#e58a6c', 8) + e(252, 128, 10, '#d0704f', 8) + l('M206 160Q224 168 242 159', S[0], 2.2)
    + p('M172 106Q164 58 200 50Q216 40 240 47Q272 50 277 82Q279 96 274 108Q268 100 266 88Q252 92 240 82Q222 92 204 84Q190 88 184 92Q180 98 178 110z', '#dba84a') + p('M184 78Q194 56 222 54Q206 64 204 80zM232 52Q256 54 264 76Q250 66 236 72z', '#f7d583') + p('M266 88Q268 100 274 108Q279 96 277 82Q272 62 258 54Q268 70 266 88z', '#a87728')
    // eyes that look aside, brows up in the middle, a smile on one side only
    + e(206, 112, 8.5, '#fffdf4', 6.4) + e(242, 112, 8.5, '#fffdf4', 6.4) + e(202, 113, 4.4, '#3f6f7a') + e(238, 113, 4.4, '#3f6f7a') + e(202, 113, 2.1, '#1a1512') + e(238, 113, 2.1, '#1a1512') + e(200.4, 111, 1.2, '#fff') + e(236.4, 111, 1.2, '#fff') + l('M197 109Q206 103 215 109M233 109Q242 103 251 109', '#5e3423', 2.4) + l('M195 101Q203 98 212 93M236 93Q245 97 253 101', '#a87728', 4) + l('M223 112Q217 126 220 129Q225 132 230 128', S[0], 2.4) + p('M206 142Q222 150 244 137Q242 150 226 152Q212 152 206 142z', '#fffdf4') + l('M203 140Q222 151 246 135', '#7a2f20', 3) + l('M246 131q4 3 2 7M202 137q-3 2-2 5', S[0], 2)
    // snow
    + snow('M118 206Q116 186 138 180Q146 168 164 173Q180 162 192 168Q190 178 180 180Q178 192 168 188Q166 206 158 204Q154 192 146 196Q142 216 134 214Q132 202 118 206z', 'M118 206Q124 198 134 200Q140 190 150 188Q164 182 180 180Q178 192 168 188Q166 206 158 204Q154 192 146 196Q142 216 134 214Q132 202 118 206z') + snow('M330 206Q334 188 312 180Q304 168 286 172Q270 162 256 168Q258 178 268 179Q272 190 280 186Q284 202 292 200Q296 190 304 194Q310 212 318 210Q320 200 330 206z', 'M330 206Q324 198 314 199Q308 190 298 187Q284 180 268 179Q272 190 280 186Q284 202 292 200Q296 190 304 194Q310 212 318 210Q320 200 330 206z') + snow('M196 54Q202 42 216 44Q226 36 238 44Q250 44 252 54Q238 50 226 55Q210 50 196 54z', 'M196 54Q206 49 216 50Q226 47 238 49Q248 50 252 54Q238 50 226 55Q210 50 196 54z')
    + l('M138 220v9M163 210v7M288 206v8M314 216v12M156 240v5M307 240v6', '#dff1f8', 3.4) + many(9, (i) => e(102 + i * 31, 60 + ((i * 47) % 100), 2.4, '#ffffff'))
    // one name over another
    + label('GRABNOK', 226, 226, 5, '#2f8a5b', '#1f5a3c', 124) + label('GUY', 180, 250, -11, '#2b57a5', '#1d3b78', 70) + label('STEVE', 256, 262, -4, '#c5402b', '#8f2417', 92)
    // the table
    + p('M-40 292H520V420H-40z', '#e4dcc3') + p('M-40 292H520V299H-40z', '#fffbea') + p('M-40 336H520V420H-40z', '#c9bd9c') + p(patch(112, 322, 40, 7, 6, undefined, 0.4), '#a9c9d2') + p(patch(110, 321, 26, 3.6, 7, undefined, 0.4), '#e9f7f7') + e(224, 330, 74, '#a4966f', 11)
    // his right arm, resting beside the bowl
    + p(limb([[134, 226, 23], [112, 262, 21], [120, 290, 17], [146, 302, 14]]), B[1]) + p(limb([[126, 226, 12], [104, 262, 11], [110, 288, 8]]), B[2]) + p(limb([[144, 302, 11], [160, 307, 11]]), S[2]) + many(4, (i) => p(limb([[160, 300 + i * 4.6, 4], [172, 302 + i * 4.8, 3.8], [180, 306 + i * 4.2, 3.4]]), i % 2 ? S[2] : S[3]) + l(`M163 ${302.500 + i * 4.6}l13 3`, S[1], 1.1)) + p(limb([[154, 298, 5], [166, 294, 4.4], [174, 296, 3.8]]), S[3])
    // the soup, still hot
    + p('M170 308Q174 344 208 348H242Q276 344 280 308z', '#f6f1e0') + p('M252 346Q276 340 280 308H262Q262 332 236 348z', '#c4bb9d') + e(225, 308, 55, '#fffdf4', 13) + e(225, 309, 48, '#b65a22', 9.5) + e(220, 308, 38, '#e08a35', 6.4) + e(206, 307, 6, '#f3c65a', 3) + e(232, 310, 7, '#5c9a4a', 3) + e(246, 306, 5, '#f3c65a', 2.4) + l('M174 326Q186 340 206 342', '#2f7d8a', 3) + l('M262 306L304 286', '#7d8f91', 5) + l('M262 305L304 285', '#e6eeea', 2) + l('M206 292q-9-10 0-20t0-20M228 294q-9-11 0-22t0-22M250 292q-8-9 0-18t0-18', '#ffffff', 4.4, 'opacity="0.62"')
    // his left hand and the torch he forgot to switch off
    + p('M384 226L500 150V292L390 244z', '#fff6b8', 'opacity="0.5"') + p('M384 230L500 186V262L390 242z', '#fffce0', 'opacity="0.75"') + p(limb([[316, 226, 23], [340, 262, 20], [338, 280, 15], [330, 262, 14]]), B[1]) + p(limb([[312, 224, 22], [342, 256, 20], [334, 262, 14]]), B[1]) + p(limb([[318, 222, 11], [340, 248, 10]]), B[2]) + at(342, 246, p('M-26-9H18V9H-26Q-30 9-30 5V-5Q-30-9-26-9z', '#23292c') + p('M-28-7H18V-3H-28z', '#6d7a7c') + p('M18-10L36-16V16L18 10z', '#343d40') + p('M18-10L36-16V-9L18-6z', '#8b999a') + e(37, 0, 5, '#fffce0', 16) + e(38, 0, 3, '#ffffff', 11) + p('M-16-13Q8-18 12-11L10 14Q-6 19-17 13z', S[1]) + many(4, (i) => p(limb([[-13 + i * 7, -11, 4.2], [-11 + i * 7, 0, 4.4], [-13 + i * 7, 11, 3.8]]), i % 2 ? S[2] : S[3])) + p(limb([[-18, -8, 5.5], [-6, -15, 5], [6, -15, 4.2]]), S[2]), 1, -9),
    dim('ph8v', 232, 176, 330, '#0b1c1d', 0.62, 0.5))
}

/* The kitchen wall: twelve slices, twelve tiles, seen along the wall. */
const slices = () => {
  const EY = 1.1, EZ = -1.5, YAW = 0.5
  const c = cam({ at: [0, EY, EZ], f: 330, cx: 214, cy: 100, yaw: YAW }), T = 0.2, X0 = -0.6, Y0 = 0.62, k = rnd(33), P = (v: V) => c(v[0], v[1], v[2]), wl = (x: number, y: number) => c(x, y, 0)
  const spots: [number, number, number][] = [[3, 2, 80], [4, 3, 112], [5, 1, 62], [6, 2, 96], [7, 4, 74], [7, 1, 116], [8, 3, 68], [9, 2, 100], [10, 4, 84], [11, 3, 70], [12, 2, 108], [13, 4, 92]]
  const tile = (i: number, j: number): Q[] => [[X0 + i * T, Y0 + j * T], [X0 + (i + 1) * T, Y0 + j * T], [X0 + (i + 1) * T, Y0 + (j + 1) * T], [X0 + i * T, Y0 + (j + 1) * T]]
  const hit = new Set(spots.map(([i, j]) => `${i} ${j}`)), inset = (q: Q[], g: number): Q[] => [[q[0][0] + g, q[0][1] + g], [q[1][0] - g, q[1][1] + g], [q[2][0] - g, q[2][1] - g], [q[3][0] + g, q[3][1] - g]]
  let wall = ''
  for (let j = 0; j < 14; j++) for (let i = 0; i < 26; i++) { const q = inset(tile(i, j), 0.004), far = i / 26, v = k(); wall += pg(q.map(([x, y]) => wl(x, y)), far > 0.62 ? '#93a5a0' : far > 0.42 ? (v < 0.5 ? '#b5c4bc' : '#bccac1') : v < 0.16 ? '#d6ddd2' : v < 0.4 ? '#e4e9dd' : '#edf0e5'); if (i < 15 && !hit.has(`${i} ${j}`)) wall += l(`M${wl(q[3][0] + 0.02, q[3][1] - 0.018)}L${wl(q[3][0] + 0.075, q[3][1] - 0.018)}`, '#ffffff', i < 8 ? 2.2 : 1.4) }
  const one = ([i, j, deg]: [number, number, number], m: number) => {
    const q = tile(i, j), x = (q[0][0] + q[1][0]) / 2 + (k() - 0.5) * 0.03, y = (q[0][1] + q[2][1]) / 2 + (k() - 0.5) * 0.03, a = (deg * Math.PI) / 180, U: V = [Math.cos(a), Math.sin(a), 0], R = 0.088, lean = (k() - 0.5) * 0.35, H = 0.034
    // N points out of the wall, a little to one side
    const N: V = [-U[1] * lean, U[0] * lean, -Math.sqrt(1 - lean * lean)], W: V = [U[1] * N[2], -U[0] * N[2], U[0] * N[1] - U[1] * N[0]], side = W[0] * (0 - x) + W[1] * (EY - y) + W[2] * EZ > 0 ? 1 : -1
    const pt = (u: number, n: number, t: number): V => [x + U[0] * u + N[0] * (n + H) + W[0] * t * side, y + U[1] * u + N[1] * (n + H) + W[1] * t * side, N[2] * (n + H)]
    const oval = (u: number, n: number, ru: number, rn: number, t: number, rot = 0, cnt = ru < 0.03 ? 9 : 18) => { const o: V[] = []; for (let h = 0; h < cnt; h++) { const b = (h / cnt) * Math.PI * 2, g = Math.cos(b) * ru, w = Math.sin(b) * rn; o.push(pt(u + g * Math.cos(rot) - w * Math.sin(rot), n + g * Math.sin(rot) + w * Math.cos(rot), t)) }
      // whatever is past the wall is inside it
      const z: V[] = []; o.forEach((A, h) => { const B = o[(h + 1) % cnt]; if (A[2] <= 0) z.push(A); if ((A[2] <= 0) !== (B[2] <= 0)) { const s = A[2] / (A[2] - B[2]); z.push([A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s, 0]) } }); return z }
    const face = (u: number, n: number, ru: number, rn: number, t: number, f: string, rot = 0) => { const z = oval(u, n, ru, rn, t, rot); return z.length > 2 ? pg(z.map(P), f) : '' }
    const sh = oval(0, 0, R, R, 0).map((v) => wl(v[0] + -v[2] * 0.75, v[1] + v[2] * 0.6)), L = Math.sqrt(R * R - H * H)
    // the broken tile: cracks to its own edges and a bite round the slit
    const at2 = (b: number, g: number): Q => { const X = x + Math.cos(b) * g, Y = y + Math.sin(b) * g; return [Math.max(q[0][0] + 0.004, Math.min(q[1][0] - 0.004, X)), Math.max(q[0][1] + 0.004, Math.min(q[2][1] - 0.004, Y))] }
    const rays = Array.from({ length: 9 }, (_, h) => (h / 9) * 6.283 + k() * 0.45), ends = rays.map((b) => at2(b, 0.2)), mids = rays.map((b, h) => at2(b + 0.12, 0.05 + (h % 3) * 0.012))
    const shards = rays.map((_, h) => pg([[x, y] as Q, mids[h], ends[h], ends[(h + 1) % 9], mids[(h + 1) % 9]].map((v) => wl(v[0], v[1])), i > 9 ? ['#a3b3ab', '#b6c4bb', '#94a69e'][h % 3] : ['#d3dbcf', '#eef1e6', '#bccac0', '#dfe5d9'][(h * 3) % 4], 'stroke="#7d918b" stroke-width="0.9"')).join('')
    const bite = Array.from({ length: 12 }, (_, h): Q => { const b = (h / 12) * Math.PI * 2, g = 0.013 + k() * 0.017; return wl(x + U[0] * Math.cos(b) * (L + 0.012) - U[1] * Math.sin(b) * g, y + U[1] * Math.cos(b) * (L + 0.012) + U[0] * Math.sin(b) * g) })
    return shards + pg(sh, '#5c7672', 'opacity="0.6"') + pg(bite, '#8d5f45') + pg(bite.map(([X, Y], h): Q => [X + (h % 2 ? 0.8 : 0), Y + 1.4]), '#4b352c', 'opacity="0.55"')
      + [0, 0.25, 0.5, 0.75].map((t) => face(0, 0, R, R, t * 0.011, t < 0.3 ? '#8f1a14' : '#b3231a')).join('') + face(0, 0, R, R, 0.011, '#d8301f') + face(0, 0, R * 0.87, R * 0.87, 0.011, '#ef6a4a') + many(5, (h) => { const b = (h / 5) * 6.283 + m, u = Math.cos(b) * R * 0.5, n = Math.sin(b) * R * 0.5; return face(u, n, R * 0.24, R * 0.2, 0.011, '#c22a1c', b) + face(u * 1.02, n * 1.02, R * 0.16, R * 0.12, 0.011, '#f0a04a', b) + face(u * 1.1, n * 1.1, R * 0.05, R * 0.035, 0.011, '#fff0bd', b) + face(u * 0.8, n * 0.8, R * 0.05, R * 0.035, 0.011, '#fff0bd', b) }) + face(0, 0, R * 0.13, R * 0.13, 0.011, '#ffb08f')
  }
  const F = (x: number, z: number) => c(x, 0, z)
  // the crate: a box standing on the floor by the wall
  const u: Q = [Math.cos(YAW + 0.2), -Math.sin(YAW + 0.2)], v2: Q = [-u[1], u[0]], x0 = 1.2, z0 = -0.3, wide = 0.64, deep = 0.34, h = 0.56
  const K = (a: number, y: number, b: number) => c(x0 + u[0] * a + v2[0] * b, y, z0 + u[1] * a + v2[1] * b), A = K(0, 0, 0), C = K(wide, h, 0), D = K(0, h, 0), B = K(wide, 0, 0), G = K(0, h, deep), I = K(wide, h, deep), J = K(wide, 0, deep)
  const skew = (o: Q, u: Q, v: Q, w: number, hh: number, s: string) => `<g transform="matrix(${((u[0] - o[0]) / w).toFixed(3)} ${((u[1] - o[1]) / w).toFixed(3)} ${((v[0] - o[0]) / hh).toFixed(3)} ${((v[1] - o[1]) / hh).toFixed(3)} ${o[0]} ${o[1]})">${s}</g>`
  const crate = pg([K(-0.1, 0, -0.05), K(wide + 0.14, 0, -0.03), K(wide + 0.14, 0, deep), K(-0.1, 0, deep)], '#33413f') + pg([B, J, I, C], '#8a5a2c') + pg([G, D, C, I], '#e0b06a') + pg([A, B, C, D], '#c58f4c')
    + skew(D, C, A, 120, 106, r(0, 0, 120, 106, '#c58f4c') + r(0, 33, 120, 2.4, '#8a5a2c') + r(0, 70, 120, 2.4, '#8a5a2c') + r(0, 0, 9, 106, '#dba862') + r(111, 0, 9, 106, '#a87238') + at(14.5, 14, write('KEEP IN', '#3a1a10', 3, 'butt', 13.4), 1) + at(12.5, 46, write('SILENCE', '#3a1a10', 3, 'butt', 14.6), 1) + l('M20 84h78', '#a3261a', 5) + e(4.5, 7, 1.6, '#5b3a1c') + e(4.5, 99, 1.6, '#5b3a1c') + e(115, 7, 1.6, '#5b3a1c') + e(115, 99, 1.6, '#5b3a1c'))
  // the salad, on the corner of the table nearest to us
  const leaf = (x: number, y: number, s: number, rot: number, a: string, b: string) => at(x, y, p('M0 22Q-18 20-24 8Q-32 2-26-8Q-28-20-14-22Q-8-32 4-27Q16-32 21-20Q32-14 26-2Q30 10 18 15Q12 24 0 22z', a) + l('M0 20Q2 0-2-22M0 8Q10 2 18-8M0 4Q-10 0-18-8M-1-8Q6-12 10-20', b, 2.2), s, rot)
  const cuke = (x: number, y: number, rot: number) => at(x, y, e(0, 3, 17, '#1f4a2a', 10) + e(0, 0, 17, '#2f7a3c', 10) + e(0, 0, 14.500, '#d6ecb0', 8.200) + e(0, 0, 9, '#b9dc8d', 5) + many(6, (i) => e(Math.cos(i * 1.047) * 6, Math.sin(i * 1.047) * 3.3, 1.5, '#f6fbdc', 1)), 1, rot)
  const bowl = at(136, 292, e(6, 44, 108, '#6b4526', 17) + p('M-108-6Q-100 54-40 62H44Q100 54 110-6z', '#dfe6e6') + p('M30 62H44Q100 54 110-6H84Q84 44 30 62z', '#8fa5a8') + l('M-92 14Q-82 44-46 53', '#ffffff', 5) + e(1, -6, 109, '#f7faf6', 36) + e(1, -4, 100, '#7f979b', 31) + e(-2, -1, 92, '#a9bcbc', 26)
    + leaf(-62, -14, 1.05, -30, '#5da53f', '#a9d873') + leaf(-34, -28, 1.05, 12, '#79bb4c', '#c4e88c') + leaf(4, -31, 1, 40, '#4c9038', '#94c95f') + leaf(-76, 2, 0.8, -70, '#8cc957', '#d3f09c') + leaf(38, -28, 0.8, 80, '#6cb045', '#b5dd7c') + leaf(-42, 2, 0.95, 160, '#4c9038', '#94c95f')
    + cuke(-46, 8, -8) + cuke(-22, 13, 4) + cuke(-34, -4, 10) + cuke(-8, 2, -4)
    // the gap: bare bowl, a few seeds and a wet ring where the rest used to be
    + p(patch(48, 0, 38, 17, 8, undefined, 0.18), '#c9d7d4') + p(patch(50, 2, 31, 12, 9, undefined, 0.18), '#e6eeea') + l('M26 1q4-8 16-9M58 11q12-1 16-7', '#e58a6c', 2.4, 'opacity="0.8"') + [[36, 3], [47, -5], [55, 5], [64, -1], [44, 9]].map(([x, y]) => e(x, y, 2, '#f0c878', 1.3)).join(''))
  const ty = 0.62, t0 = c(0.7, ty, -0.12), t1 = c(0.62, ty, -0.95)
  return shot('#5d716d', 3,
    pg([F(-1, 0), F(9, 0), F(9, -1), F(0.5, -1)], '#5d716d') + r(-60, 200, 640, 260, '#566a66') + many(7, (i) => l(`M${F(0.9 + i * 0.55, 0)}L${F(0.5 + i * 0.5, -0.95)}`, '#465855', 2.4)) + l(`M${F(0.8, -0.4)}L${F(8, -0.4)}`, '#465855', 2)
    + pg([wl(-0.8, 0.1), wl(6, 0.1), wl(6, 3), wl(-0.8, 3)], '#7f9791') + wall + pg([wl(-0.8, 0), wl(6, 0), wl(6, Y0), wl(-0.8, Y0)], '#3f5b5a') + pg([wl(-0.8, Y0 - 0.03), wl(6, Y0 - 0.03), wl(6, Y0 + 0.012), wl(-0.8, Y0 + 0.012)], '#24403f') + pg([wl(-0.8, 0), wl(6, 0), wl(6, 0.1), wl(-0.8, 0.1)], '#24403f')
    + [...spots].sort((a, b) => b[0] - a[0]).map((s, i) => one(s, i)).join('') + crate
    // the table
    + p(`M-60 ${t0[1]}L${t0}L${t1[0]} 460L-60 460z`, '#b98a55') + p(`M-60 ${t0[1]}L${t0}l-2 5L-60 ${t0[1] + 5}z`, '#e6bd84') + p(`M${t0}L${t1[0]} 460l9 0L${t0[0] + 5} ${t0[1] + 9}z`, '#6b4526') + l(`M-40 ${t0[1] + 26}H${t0[0] - 6}M-40 ${t0[1] + 58}H${t0[0] + 4}`, '#a37543', 2.4)
    + bowl,
    dim('ph9v', 210, 170, 330, '#101c1c', 0.7, 0.5))
}

/* The red door, and the two who will not let anybody near it. */
const drops = () => {
  const c = cam({ at: [0, 0.42, 0], f: 340, cy: 236 }), W = 1.25, Z = 3.3, H = 2.5, F = (x: number, z: number) => c(x, 0, z)
  const zs = [0.5, 0.95, 1.5, 2.2, 3.3], wl = ['#3b4b55', '#52656c', '#647a7d', '#5a7074'], fl = ['#7c8784', '#8b9691', '#7a8683', '#667370']
  const q4 = (x: number, y0: number, y1: number, a: number, b: number, f: string, o = '') => pg([c(x, y0, a), c(x, y1, a), c(x, y1, b), c(x, y0, b)], f, o)
  const dz = Z - 0.02, D = (x: number, y: number) => c(x, y, dz), dr = (x0: number, y0: number, x1: number, y1: number, f: string, o = '') => pg([D(x0, y0), D(x1, y0), D(x1, y1), D(x0, y1)], f, o)
  const drop = (x: number, y: number, s: number, rot: number, C: string[], id: string) => {
    const body = 'M4-150Q10-128 28-108Q56-78 56-44Q56 6 0 8Q-56 6-56-44Q-56-78-26-108Q-6-128 4-150z'
    // the iris: rings and spokes, no lid anywhere
    const eye = e(0, -46, 40, C[0], 41) + e(0, -46, 37, '#f4f8f2', 38) + e(0, -46, 34, '#0f2f6b') + e(0, -46, 31.5, '#1c5fc4') + many(28, (i) => { const a = (i / 28) * 6.283, k = i % 3 ? 27 : 30; return l(`M${(Math.cos(a) * 13).toFixed(1)} ${(-46 + Math.sin(a) * 13).toFixed(1)}L${(Math.cos(a) * k).toFixed(1)} ${(-46 + Math.sin(a) * k).toFixed(1)}`, i % 2 ? '#5fb4f2' : '#3a8ae0', 2.4) }) + `<circle cx="0" cy="-46" r="15.5" fill="none" stroke="#a5e0ff" stroke-width="3"/>` + e(0, -46, 12.5, '#060b16') + r(-20, -70, 13, 11, '#ffffff', 'rx="2.5"') + e(13, -32, 4, '#d6f1ff')
    return at(x, y, e(6, 24, 58, '#1c2627', 8, 'opacity="0.85"') + `<g transform="rotate(${rot} 0 20)">` + e(0, 12, 12.5, '#15191b', 13) + e(0, 12, 7.5, '#7d898b', 8) + e(0, 12, 2.6, '#15191b') + l('M-8 4q3-4 8-4', '#9fadad', 2) + p('M-14 2H14L9 12Q0 4-9 12z', C[0]) + p(body, C[1]) + `<clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})">` + p('M4-150Q-8-118-36-94Q-62-62-54-20Q-40 12 6 10Q70 8 58-60Q48-96 20-118z', C[2]) + p('M-60-160H4Q-4-128-24-104Q-48-78-46-40Q-44-8-20 8H-70z', C[3]) + p('M26-112Q48-76 46-40Q42 0 4 10H70V-120z', C[1]) + p('M48-86Q56-50 48-14L60-14V-86z', '#d8412f', 'opacity="0.6"') + '</g>' + l('M-34-84Q-26-98-14-108', '#fffbe6', 7) + e(-41, -70, 3.4, '#fffbe6', 5) + l('M4-138q4 10 9 16', '#fffbe6', 2.6, 'opacity="0.8"') + eye + '</g>', s)
  }
  const plate = (x: number, y: number, w: number, h: number, inner: string) => { const a = D(x, y); return at(a[0], a[1], r(-w / 2 + 1.5, -h / 2 + 2, w, h, '#4d0d0a', 'rx="2"') + r(-w / 2, -h / 2, w, h, '#f6c93a', 'rx="2"') + r(-w / 2 + 2.4, -h / 2 + 2.4, w - 4.8, h - 4.8, '#1d1a14', 'rx="1"') + r(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, '#f6c93a') + inner) }
  const bolts: [number, number][] = [0.2, 0.62, 1.05, 1.48, 1.9].flatMap((y): [number, number][] => [[-0.5, y], [0.5, y]])
  const wheel = D(0, 1.02)
  return shot('#2a363c', -3,
    pg([c(-W, H, 0.5), c(W, H, 0.5), c(W, H, Z), c(-W, H, Z)], '#35434a') + many(zs.length - 1, (i) => { const j = zs.length - 2 - i, a = zs[j], b = zs[j + 1]; return q4(-W, 0, H, a, b, wl[j]) + q4(W, 0, H, a, b, wl[Math.max(0, j - 1)]) + pg([F(-W, a), F(W, a), F(W, b), F(-W, b)], fl[j]) + l(`M${F(-W, b)}L${F(W, b)}`, '#56625f', 3 / b) + [-W, W].map((x) => l(`M${c(x, 0, b)}L${c(x, H, b)}`, '#2d3b42', 4 / b)).join('') })
    + many(5, (i) => l(`M${F(-0.9 + i * 0.45, 0.5)}L${F(-0.9 + i * 0.45, Z)}`, '#6b7774', 1.6)) + [-W, W].map((x) => q4(x, 0, 0.12, 0.5, Z, '#24323a') + q4(x, 1.02, 1.1, 0.5, Z, '#c9b04a')).join('')
    + pg([c(-W, 0, Z), c(W, 0, Z), c(W, H, Z), c(-W, H, Z)], '#465a60') + pg([c(-W, 0, Z), c(W, 0, Z), c(W, 0.12, Z), c(-W, 0.12, Z)], '#24323a')
    // the door
    + dr(-0.76, 0, 0.76, 2.24, '#1b2529') + dr(-0.7, 0, 0.7, 2.18, '#7f959a') + dr(-0.6, 0.02, 0.6, 2.08, '#8f1812') + dr(-0.57, 0.05, 0.57, 2.05, '#d2281e') + dr(-0.57, 0.05, -0.53, 2.05, '#ff6a50') + dr(0.38, 0.05, 0.57, 2.05, '#ad1d15') + dr(-0.44, 0.16, 0.44, 0.78, '#ad1d15') + dr(-0.42, 0.16, 0.44, 0.75, '#c2241a') + dr(-0.44, 1.26, 0.44, 1.94, '#ad1d15') + dr(-0.42, 1.26, 0.44, 1.91, '#c2241a')
    + bolts.map(([x, y]) => { const a = D(x, y); return e(a[0], a[1] + 0.8, 3, '#5d0f0b') + e(a[0], a[1], 2.5, '#ff8468') }).join('') + dr(-0.7, 0.3, -0.58, 0.5, '#3a4a50') + dr(-0.7, 1.62, -0.58, 1.82, '#3a4a50')
    + `<circle cx="${wheel[0]}" cy="${wheel[1]}" r="18" fill="none" stroke="#1b2529" stroke-width="5.5"/><circle cx="${wheel[0]}" cy="${wheel[1] - 1}" r="18" fill="none" stroke="#a9babb" stroke-width="2"/>` + many(3, (i) => at(wheel[0], wheel[1], l('M-17 0H17', '#1b2529', 4) + l('M-17-1H17', '#a9babb', 1.4), 1, i * 60 + 12)) + e(wheel[0], wheel[1], 5, '#dfe9e6')
    // warnings, all pictures
    + plate(-0.24, 1.6, 36, 32, p('M0-11L11 8H-11z', '#1d1a14') + p('M0-6L6.500 6H-6.500z', '#f6c93a') + l('M0-3v4M0 4v0.1', '#1d1a14', 2.2)) + plate(0.2, 1.62, 34, 30, '<circle r="8" fill="none" stroke="#1d1a14" stroke-width="3"/>' + l('M-5.5-5.5L5.5 5.5', '#1d1a14', 3)) + plate(-0.02, 1.34, 40, 12, l('M-12 0H-5M0 0H11', '#1d1a14', 2.4))
    // a red lamp over the frame, and what the flash finds on the floor
    + (() => { const a = c(0, 2.36, Z); return e(a[0], a[1], 26, '#8f3a34', 12) + r(a[0] - 9, a[1] - 6, 18, 11, '#ff6a50', 'rx="4"') + r(a[0] - 5, a[1] - 4, 6, 4, '#ffe0c8') })() + p(patch(0, 2.55, 0.62, 0.5, 4, F, 0.12, 16), '#a8574c', 'opacity="0.6"') + p(patch(0, 1.05, 0.72, 0.42, 4, F, 0.1, 18), '#a9b2a9', 'opacity="0.8"')
    // mop bucket left behind by whoever was here
    + at(424, 262, e(0, 30, 34, '#1c2627', 6, 'opacity="0.7"') + l('M8-4L36-150', '#d9b36a', 5) + p('M-28-18H28L22 28H-22z', '#3f7fa6') + p('M8-18H28L22 28H6z', '#2c5c7c') + e(0, -18, 28, '#79abd0', 7) + e(0, -17, 23, '#24414f', 5) + l('M-28-18Q0-52 28-18', '#c9d3cb', 2.4))
    + drop(142, 290, 1, -5, ['#7a2f0a', '#c9540f', '#ee7a1f', '#ffa24c'], 'ph10a') + drop(312, 297, 1.06, 4, ['#6b4a08', '#b98612', '#e2b02a', '#fbd766'], 'ph10b'),
    dim('ph10v', 232, 206, 320, '#0c1417', 0.75, 0.5))
}

export const PHOTOS2: Record<string, string> = {
  'sofa-blob-hug': sofa(),
  'tabby-armchair': armchair(),
  'snowy-man-lunch': lunch(),
  'slices-in-wall': slices(),
  'two-drops-door': drops(),
}
