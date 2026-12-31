// SCP-682: what the graphics card runs: the skin, the walls, the props and the grain of each body.
import { type V } from './scenes'

export const NOISE = /* glsl */ `
float h3(vec3 p) { p = fract(p * .3183099 + vec3(.1, .2, .3)); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float fb(vec3 p) { return n3(p) * .55 + n3(p * 2.1) * .28 + n3(p * 4.3) * .17; }
uniform float uLevel, uDim, uGrey; uniform vec3 uTint, uLiqA, uLiqB;
// the light in the room: its colour, how much of it, and how much colour is left
vec3 lamp(vec3 o) { o = mix(o, vec3(dot(o, vec3(.32, .5, .18))) * vec3(.96, 1., 1.02), uGrey) * uTint; return mix(o * vec3(.1, .045, .11), o, uDim); }
float wave(vec2 p, float t) { return sin(p.x * 2.3 + t * 1.1) * .014 + sin(p.x * 5.1 - t * 1.7 + p.y * 2.) * .008 + sin(p.y * 4. + t * 1.3) * .008; }
`
export const VERT = /* glsl */ `
${NOISE}
attribute float ma, mb, mx, w;
uniform float uT, uJaw, uYaw, uPitch, uSway, uBig, uSwell, uBelly, uPart, uPaw, uShell;
varying vec3 vO, vP, vN; flat varying float vA, vB; varying float vX, vW; varying vec3 vC; flat varying vec3 vCf;
void rot(inout vec2 v, float a) { float c = cos(a), s = sin(a); v = mat2(c, s, -s, c) * v; }
void main() {
  vA = ma; vB = mb; vX = mx; vO = position;
  vec3 p = position, n = normal;
  // swelling: skin and flesh, never teeth; the eyes ride on it
  float soft = ma < 1.5 || (ma > 5.5 && ma < 9.5) ? 1. : 0.;
  p += n * soft * uSwell * (.2 + .13 * sin(p.x * 5.2 + 1.) * sin(p.y * 6.1 + p.z * 4.7)) * smoothstep(-3.2, -1.4, p.x) * (1. - .74 * smoothstep(1.5, 1.95, p.x));
  if (ma > 3.5 && ma < 4.5) p += vec3(.02, .035, sign(p.z) * .085) * uSwell;
  p += n * soft * uBelly * exp(-pow((p.x - .1) * 1.05, 2.)) * smoothstep(.75, -.2, p.y) * smoothstep(.72, .5, abs(p.z)) * .46;
  p += n * uShell * .05 * (ma > 2.5 && ma < 4.5 ? 0. : 1.);
  // the near front leg folds away while its paw is up; the raised arm is a piece of its own
  float wp = smoothstep(.46, .6, p.z) * smoothstep(.1, .3, p.x) * smoothstep(1.9, 1.7, p.x) * smoothstep(.04, -.1, p.y);
  vW = uPaw > .001 ? wp : 0.;
  // the jaw turns on its hinge
  float j = smoothstep(.3, .75, w);
  vec2 q = p.xy - vec2(1.46, .34); rot(q, uJaw * j); p.xy = q + vec2(1.46, .34); rot(n.xy, uJaw * j);
  // head and neck follow whoever is looking
  float k = smoothstep(.75, 1.65, p.x);
  q = p.xy - vec2(1.05, .35); rot(q, uPitch * k); p.xy = q + vec2(1.05, .35); rot(n.xy, uPitch * k);
  q = vec2(p.x - .95, p.z); rot(q, uYaw * k); p.x = q.x + .95; p.z = q.y; vec2 nn = n.xz; rot(nn, uYaw * k); n.xz = nn;
  // breath in the ribs, a slow bend in the tail
  float rib = exp(-pow((p.x - .3) * 1.1, 2.));
  p += n * rib * sin(uT * 1.25) * .018 * uSway;
  float tail = smoothstep(-.9, -3.1, p.x);
  p.z += sin(uT * .8 + p.x * 1.4) * .22 * tail * uSway; p.y += sin(uT * .55 + p.x) * .07 * tail * uSway;
  // in pieces, one for each box
  vC = vCf = floor(p * vec3(1.35, 1.9, 1.7) + vec3(.35, .3, .5));
  if (uPart > .001) {
    vec3 h = vec3(h3(vC + 1.3), h3(vC + 7.1), h3(vC + 12.7)); vec3 m0 = (vC + .5 - vec3(.35, .3, .5)) / vec3(1.35, 1.9, 1.7); vec3 e = p - m0;
    rot(e.xy, (h.x - .5) * 5. * uPart); rot(e.yz, (h.y - .5) * 5. * uPart); rot(n.xy, (h.x - .5) * 5. * uPart); rot(n.yz, (h.y - .5) * 5. * uPart);
    p = m0 + e + vec3((h.x - .5) * 1.6, (h.z - .3) * 1.3, (h.y - .5) * 1.3) * uPart; }
  p.xyz *= uBig;
  vec4 m = modelMatrix * vec4(p, 1.);
  vP = m.xyz; vN = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * m;
}`
export const FRAG = /* glsl */ `
precision highp float;
uniform float uT, uGone, uHeat, uFrost, uShell, uCrack, uPart, uLid, uWink, uFade, uSwell; uniform vec3 uEye, uEdge, uFx, uFxP; uniform float uFxOn;
varying vec3 vO, vP, vN; flat varying float vA, vB; varying float vX, vW; varying vec3 vC; flat varying vec3 vCf;
${NOISE}
void mat(float m, vec3 o, out vec3 c, out float gl, out float bump) {
  float a = fb(o * 3.1), b = fb(o * 9. + 4.);
  gl = .5; bump = 1.;
  if (m < .5) { // hide that rots and grows back
    c = mix(vec3(.105, .055, .06), vec3(.33, .17, .13), smoothstep(.3, .72, a));
    c = mix(c, vec3(.47, .32, .2), smoothstep(.56, .8, b) * .55);
    c = mix(c, vec3(.52, .1, .07), smoothstep(.62, .76, fb(o * 2.2 + 9.)) * .85); gl = .55; }
  else if (m < 1.5) { c = mix(vec3(.42, .035, .04), vec3(.85, .24, .16), b); gl = 1.; bump = .6; }
  else if (m < 2.5) { c = mix(vec3(.62, .5, .33), vec3(.95, .87, .68), a * .6 + b * .5); gl = .35; bump = .3; }
  else if (m < 3.5) { c = mix(vec3(.68, .5, .25), vec3(.98, .92, .74), smoothstep(.2, .7, b)); gl = .9; bump = .1; }
  else if (m < 4.5) { c = vec3(1., .74, .12); gl = 1.4; bump = 0.; }
  else if (m < 5.5) { c = mix(vec3(.07, .06, .085), vec3(.27, .24, .28), a) + smoothstep(.62, .7, b) * .07; gl = 1.1; bump = .5; }
  else if (m < 6.5) { c = vec3(.92, .2, .26); gl = .9; bump = .4; }
  else if (m < 7.5) { c = vec3(.6, .65, .68); gl = 3.; bump = .02; }
  else if (m < 8.5) { c = mix(vec3(.5, .13, .13), vec3(.86, .4, .24), a); gl = .5; bump = .6; }
  else if (m < 9.5) { c = mix(vec3(.75, .5, .42), vec3(.97, .8, .66), a); gl = 1.8; bump = .12; }
  else if (m < 10.5) { c = vec3(1., .32, .04); gl = .3; bump = .8; }
  else if (m < 11.5) { c = mix(vec3(.66, .56, .4), vec3(.9, .85, .7), a); c *= .8 + .2 * smoothstep(.2, .5, abs(fract(o.x * 13.) - .5)); gl = 2.4; bump = .12; }
  else if (m < 12.5) { c = mix(vec3(.5, .22, .1), vec3(.8, .42, .2), a); gl = 1.8; bump = .15; }
  else if (m < 13.5) { c = mix(vec3(.12, .06, .06), vec3(.9, .8, .6), step(.5, fract(length(o) * 9.))); gl = .5; bump = 0.; }
  else if (m < 14.5) { c = vec3(.03, .012, .015); gl = .5; bump = .1; }
  else if (m < 15.5) { c = mix(vec3(.55, .8, .95), vec3(.97, 1., 1.), a * .5 + b * .5); gl = 2.8; bump = .12; }
  else if (m < 16.5) { c = mix(vec3(.6, .4, .12), vec3(.95, .78, .36), b); gl = .3; bump = .25; }
  else { c = mix(vec3(.05, .035, .035), vec3(.24, .15, .12), smoothstep(.3, .8, b)) + vec3(.9, .25, .03) * smoothstep(.7, .85, b); gl = .5; bump = .6; }
}
void main() {
  // what the test took away
  float g = fb(vO * 2.6 + 3.) + (vO.y * -.05);
  float edge = g - uGone;
  if (edge < 0.) discard;
  if (vW > .35) discard;
  if (uPart > .001 && distance(vC, vCf) > .02) discard;
  vec3 N = normalize(vN); vec3 V = normalize(uEye - vP);
  bool inside = !gl_FrontFacing; if (inside) N = -N;
  vec3 c1, c2; float g1, g2, b1, b2;
  mat(vA, vO, c1, g1, b1); c2 = c1; g2 = g1; b2 = b1;
  float mx = vA == vB ? 0. : smoothstep(0., .5, vX) * .5;
  if (mx > .01) mat(vB, vO, c2, g2, b2);
  vec3 col = mix(c1, c2, mx); float gl = mix(g1, g2, mx), bp = mix(b1, b2, mx);
  if (inside) { col = mix(vec3(.3, .02, .03), vec3(.62, .1, .08), fb(vO * 7.)); gl = 1.; bp = 1.; }
  // in the boxes it is furniture: brown board outside, corrugated card inside
  if (uPart > .001) { float pk = smoothstep(0., .22, uPart); float soft = floor(vA + .5) == 2. || floor(vA + .5) == 3. || floor(vA + .5) == 4. ? 0. : 1.;
    vec3 bd = inside ? mix(vec3(.62, .4, .22), vec3(.86, .62, .38), smoothstep(.3, .7, abs(fract(vO.x * 11.) * 2. - 1.))) : mix(vec3(.2, .1, .07), vec3(.46, .27, .15), dot(col, vec3(.5, .4, .1)) * 1.6);
    col = mix(col, bd, pk * (inside ? 1. : soft)); if (inside) { bp *= 1. - pk; gl *= 1. - pk * .9; } }
  // scales and wrinkles, in the light only
  vec3 e = vec3(.012, 0., 0.); vec3 q = vO * vec3(7.5, 9.5, 9.5);
  #define H(p) (fb(p) * .75 + abs(n3((p) * 1.7) - .5) * .6)
  float h0 = H(q);
  vec3 gr = vec3(H(q + e.xyy * 12.) - h0, H(q + e.yxy * 12.) - h0, H(q + e.yyx * 12.) - h0) / .144;
  N = normalize(N - (gr - dot(gr, N) * N) * .55 * bp);
  float cav = smoothstep(.12, .62, h0);
  col *= mix(1., .42 + .85 * cav, bp);
  float under = smoothstep(.0, -.03, vP.y - uLevel - wave(vP.xz, uT));
  vec3 L1 = normalize(vec3(.35, 1., .75)); vec3 L2 = normalize(vec3(.3, -.75, .55)); vec3 L3 = normalize(vec3(-.6, .35, -.8));
  float d1 = max(0., dot(N, L1) * .85 + .15), d2 = max(0., dot(N, L2) * .7 + .3), d3 = pow(max(0., dot(N, L3)), 1.5);
  float occ = .55 + .45 * smoothstep(-.9, .7, vO.y);
  vec3 lit = vec3(1.55, 1.4, 1.24) * d1 + mix(uLiqA, uLiqB, .3) * d2 * .85 + vec3(1., .46, .34) * d3 * 1.1 + .1;
  vec3 R = reflect(-V, N);
  float sp = pow(max(0., dot(R, L1)), 34.) * gl + pow(max(0., dot(R, normalize(vec3(-.5, .8, .6)))), 60.) * gl * .8;
  float fr = pow(1. - max(0., dot(N, V)), 3.2);
  vec3 o = col * lit * occ + sp * vec3(1., .95, .82) * .85 + fr * uLiqA * .5 * (.4 + gl * .4);
  float m = floor(vA + .5);
  if (m == 4.) { // slit pupil
    float gd = pow(max(0., dot(reflect(-V, normalize(vN)), L1)), 60.);
    o = mix(vec3(1.35, .95, .16), vec3(.95, .3, .03), smoothstep(.25, .75, vX)); o = mix(o, vec3(.02, .0, .01), smoothstep(.2, .13, vX) + smoothstep(.78, .95, vX)); o += gd * 1.6; }
  if (m == 10.) o = mix(vec3(1., .2, .02), vec3(1., .85, .3), fb(vO * 8. - vec3(0., uT * .5, 0.))) * 1.25;
  // the lid comes down over the two eyes it was born with; the ones it grew stay open
  bool own = m == 4. && vO.x > 1.3;
  if (own) { float ld = max(uLid, vO.z > 0. ? uWink : 0.); float ly = .685 - ld * .165; o = mix(o, vec3(.2, .095, .08) * (.7 + .5 * d1) + sp * .2, smoothstep(-.004, .006, vO.y - ly) * step(.02, ld)); }
  // rash
  if (uSwell > .01) o = mix(o, vec3(1.02, .36, .3) * lit * .8, min(1., uSwell) * .72 * smoothstep(.42, .62, n3(vO * 4.4 + 2.)) * (m == 3. || m == 4. ? 0. : 1.));
  // the test's own light
  vec3 fl = uFxP - vP; float fd = length(fl);
  o += col * uFx * uFxOn * max(0., dot(N, fl / fd) * .7 + .3) * 4. / (1. + fd * fd * 2.2);
  if (uHeat > .001) { float cr = smoothstep(.55, .12, h0); o = mix(o, o * vec3(1.1, .62, .5), uHeat * .6) + uHeat * (vec3(1., .3, .05) * (fr * 1.1 + cr * 1.25 * (.75 + .25 * sin(uT * 3. + vO.x * 4.))) + vec3(1., .75, .3) * cr * cr * .5); }
  // a shell of solid helium
  if (uShell > .001) { float cv = smoothstep(.0, .16, uShell * 1.35 - fb(vO * 2.3 + 5.)); float pl = abs(n3(vO * 3.4) - .5); float ln = smoothstep(.012 + .05 * uCrack, .0, pl);
    vec3 fc = normalize(floor(N * 2.6 + .5) + .001); float sh = pow(max(0., dot(reflect(-V, fc), L1)), 9.);
    vec3 ic = mix(vec3(.42, .68, .86), vec3(.93, .99, 1.), max(0., dot(fc, L1)) * .75 + .15) + sh * .8 + fr * vec3(.5, .7, .9);
    ic = mix(ic, mix(vec3(.25, .5, .72), vec3(1., .62, .3), uCrack), ln * (.55 + .45 * uCrack)); ic *= vec3(.82, 1.02, 1.16) / mix(vec3(1.), uTint, .9); o = mix(o, ic, cv * (m == 4. ? .35 : .93)); }
  if (uFrost > .001) { float fv = smoothstep(.0, .22, uFrost * 1.75 - (.75 - vP.y * .38) * .75 - fb(vO * 3.) * .45);
    vec3 fc = vec3(.78, .91, .99) * (.45 + .75 * d1 + .2 * d2) + pow(n3(vO * 46.), 9.) * 1.6 + fr * .5 + sp * .5; o = mix(o, fc * mix(1., .72, smoothstep(.55, .3, h0)), fv * .93); }
  // below the line everything goes the colour of the acid
  float depth = max(0., uLevel - vP.y);
  float ca = pow(abs(sin(vP.x * 6. + sin(vP.z * 5. + uT * 1.2) * 1.4 + uT * .7) * sin(vP.y * 7. - uT * .9 + vP.x * 2.)), 5.);
  vec3 ac = mix(uLiqA, uLiqB, clamp(depth * .75, 0., 1.));
  float k = 1. - exp(-depth * .8 - .12 - max(0., .9 - vP.z) * .12);
  o = mix(o, mix(o * (uLiqA * .9 + .28) + ca * uLiqA * .5, ac, k), under);
  float line = smoothstep(.045, .0, abs(vP.y - uLevel - wave(vP.xz, uT) + (n3(vP * 14. + uT * .6) - .5) * .05));
  o = mix(o, mix(uLiqA, vec3(1.), .72), line * .9);
  // a hot rim where it is coming apart, and where it is growing back
  if (uGone > .01) o = mix(o, uEdge * 1.25, smoothstep(.055, .0, edge));
  o = o / (o * .32 + .82);
  o = pow(max(o, 0.), vec3(.86)); vec3 lit2 = lamp(o); if (m == 4.) lit2 = max(lit2, o * .8 * (1. - (own ? max(uLid, vO.z > 0. ? uWink : 0.) : 0.)));
  gl_FragColor = vec4(mix(lit2, vec3(.1, .035, .06), uFade), 1.);
}`

export const PLAIN = 'varying vec3 vP; void main() { vec4 m = modelMatrix * vec4(position, 1.); vP = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }'
/** Steel plates washed in coral light, on the wall and on the floor, with whatever the tests did to them. */
export const wallFrag = (floor: boolean) => `precision highp float; uniform float uT, uFxOn, uCoil, uHole, uHot, uMelt, uWall, uBurst, uRoof, uSoot; uniform vec3 uFx, uFxP; varying vec3 vP; ${NOISE}
  void main() { vec2 p = ${floor ? 'vec2(vP.x, vP.z * 1.3 + 3.)' : 'vP.xy'}; vec2 c = vec2(1.7, 1.25); vec2 q = p / c; vec2 f = fract(q); vec2 id = floor(q);
    vec3 w = mix(vec3(.93, .52, .42), vec3(.98, .7, .56), n3(vec3(id * 3.7, 1.)) * .6 + n3(vec3(p * vec2(1.2, 9.), 2.)) * .3);
    w *= ${floor ? '.72 + .1 * vP.z' : '.84 + .24 * smoothstep(-.4, 2.6, p.y)'};
    vec2 e = min(f, 1. - f) * c; float seam = smoothstep(.022, .012, min(e.x, e.y)); w = mix(w, vec3(.42, .14, .13), seam * .75);
    vec2 r = (abs(f - .5) - .5) * c + .11; float rv = length(r); w = mix(w, vec3(.62, .26, .22), smoothstep(.05, .035, rv)); w += smoothstep(.03, .0, length(r + vec2(.012, -.014))) * .28;
    float drip = smoothstep(.55, .8, n3(vec3(p.x * 7., p.y * .5, 5.))) * smoothstep(1.7, .1, p.y); w = mix(w, vec3(.62, .52, .12), drip * .5);
    ${floor ? 'float gd = length((vP.xz - vec2(.5, .9)) * vec2(1., 1.15)); w = mix(w, vec3(.3, .1, .1), smoothstep(.42, .4, gd)); w = mix(w, vec3(.75, .42, .34), smoothstep(.4, .38, gd) * step(.5, fract(vP.x * 9.))); if (uMelt > .001) { float md = length((vP.xz - vec2(.15, .35)) * vec2(.6, .95)) + (n3(vec3(vP.xz * 2.2, 6.)) - .5) * .4 + (1. - uMelt) * .9; w = mix(w, mix(vec3(.42, .17, .14), vec3(1., .5, .1), uHot), smoothstep(.98, .8, md)); w = mix(w, vec3(.09, .03, .05), smoothstep(.82, .76, md)); w += vec3(1., .4, .08) * uHot * uMelt * .6 * exp(-abs(md - .8) * 5.); }'
      : `// heating coils come out of the wall
      if (uCoil > .001 && p.y > .28 && p.y < 2.75) { float s = .42; float row = floor(p.y / s); float cy = abs(p.y - (row + .5) * s); float tb = smoothstep(.062, .05, cy); float hum = .85 + .15 * sin(uT * 2. + row);
        w = mix(w, w * vec3(1.25, .72, .5), uCoil * .55); w += vec3(1., .3, .06) * uCoil * .55 * exp(-cy * 9.) * hum; vec3 tc = mix(vec3(.3, .1, .09), mix(vec3(1., .3, .05), vec3(1., .92, .55), smoothstep(.05, .0, cy)) * 1.15 * hum, uCoil); w = mix(w, tc, tb * smoothstep(.0, .25, uCoil)); }
      if (uSoot > .001) { float sd = length((p - vec2(-1.1, .7)) * vec2(.62, 1.)); float so = smoothstep(2.3, .1, sd + (n3(vec3(p * 2.2, 4.)) - .5) * 1.5) * uSoot; w = mix(w, vec3(.16, .07, .07), so * .72); }
      if (uRoof > .001) { float bx = abs(p.x - .1 - (2.9 - p.y) * .16) - .62 - (2.9 - p.y) * .12; w += uRoof * smoothstep(.12, -.2, bx) * vec3(.36, .33, .24) * (.8 + .2 * n3(vec3(p * 1.4, uT * .2))); }
      if (uWall > .001) { float wd = length((p - vec2(-.55, 1.3)) * vec2(.8, 1.)); float cr = abs(n3(vec3(p * 2.1, 9.)) - .5) + abs(n3(vec3(p * 5.7, 3.)) - .5) * .35; float ln = smoothstep(.09, .03, cr) * smoothstep(1.7 * uWall, .3, wd); w = mix(w, vec3(.2, .06, .08), ln);
        float dent = smoothstep(1.2, .1, wd) * uWall; w *= 1. - dent * .22 + dent * .3 * smoothstep(-.4, .5, (p.y - 1.3)); }
      if (uBurst > .001) { float bd = length((p - vec2(-.5, .75)) * vec2(.72, .95)) + abs(fract(dot(p, vec2(2.3, 1.1))) - .5) * .34 + abs(fract(dot(p, vec2(-1.4, 2.9))) - .5) * .26 - .16 + (n3(vec3(p * 2.4, 2.)) - .5) * .5; if (bd < uBurst * 1.25) discard; w = mix(w, vec3(.3, .1, .1), smoothstep(uBurst * 1.25 + .16, uBurst * 1.25, bd)); }
      if (uHole > .001) { float hd = length((p - vec2(2.42, 1.12)) * vec2(1., 1.12)) + (n3(vec3(p * 2.7, 3.)) - .5) * .42; float hr = uHole * .6; vec3 dk = mix(vec3(.13, .045, .07), vec3(.3, .12, .12), smoothstep(-.4, .9, p.y - .6));
        float run = smoothstep(.62, .78, n3(vec3(p.x * 9., p.y * .7, 8.))) * smoothstep(1., .0, abs(p.x - 2.42)) * smoothstep(1., .3, p.y) * uHole; w = mix(w, mix(vec3(.55, .2, .16), vec3(1., .5, .1), uHot), run * .8);
        w = mix(w, mix(vec3(.5, .2, .17), vec3(1., .55, .12), uHot), smoothstep(.16, .0, abs(hd - hr)) ); w = mix(w, dk, smoothstep(.02, -.03, hd - hr)); w += vec3(1., .4, .08) * uHot * .7 * exp(-abs(hd - hr) * 4.); }`}
    float d = max(0., uLevel - vP.y); vec3 a = mix(uLiqA * vec3(1.15, 1.09, 2.), uLiqB * 1.3, clamp(d * .62, 0., 1.));
    float ca = pow(abs(sin(p.x * 3. + sin(p.y * 4. + uT) * 1.2) * sin(p.y * 3.4 - uT * .7 + p.x)), 4.); a += ca * .12;
    vec3 o = mix(w, mix(w * (uLiqA + .1), a, ${floor ? 'clamp(.45 + d * .5, 0., .9)' : '.86'}), smoothstep(.0, .02, d));
    float fd = length(vP - uFxP); o += uFx * uFxOn * .5 / (1. + fd * fd);
    gl_FragColor = vec4(lamp(o), 1.); }`

/** Paper, wood, cardboard and steel: everything that is brought in. */
export const PROP_V = `varying vec3 vP, vN; varying vec2 vU; void main() { mat4 mm = modelMatrix;
  #ifdef USE_INSTANCING
  mm = modelMatrix * instanceMatrix;
  #endif
  vec4 m = mm * vec4(position, 1.); vP = m.xyz; vN = normalize(mat3(mm) * normal); vU = uv; gl_Position = projectionMatrix * viewMatrix * m; }`
export const PROP_F = `precision highp float; uniform float uT, uFxOn, uMapOn, uShine; uniform vec3 uCol, uFx, uFxP, uEye; uniform sampler2D uMap; varying vec3 vP, vN; varying vec2 vU; ${NOISE}
  void main() { vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec4 t = uMapOn > .5 ? texture2D(uMap, vU) : vec4(1.); if (t.a < .5) discard; vec3 V = normalize(uEye - vP);
    vec3 L = normalize(vec3(.35, 1., .75)); float d = max(0., dot(N, L)); vec3 c = uCol * t.rgb * (.88 + .24 * n3(vP * 7.));
    vec3 o = c * (vec3(1.42, 1.28, 1.14) * d + .42 + uLiqA * .16 * max(0., -N.y + .3)); o += pow(max(0., dot(reflect(-V, N), L)), 26.) * uShine;
    vec3 fl = uFxP - vP; float fd = length(fl); o += c * uFx * uFxOn * max(0., dot(N, fl / fd)) * 3. / (1. + fd * fd * 1.6);
    float u = smoothstep(.0, -.04, vP.y - uLevel - wave(vP.xz, uT)); o = mix(o, mix(o * uLiqA, mix(uLiqA, uLiqB, clamp((uLevel - vP.y) * .7, 0., 1.)), .62), u);
    o = o / (o * .32 + .82); gl_FragColor = vec4(lamp(pow(max(o, 0.), vec3(.86))), 1.); }`

/** size, life, gravity, colour, how it starts */
export const GRAINS: Record<string, { c: V; s: number; l: number; g: number; at: (h: V) => V; v: () => V }> = (() => {
  const r = (a = 1) => (Math.random() - 0.5) * 2 * a
  const u = (a: number, b: number) => a + Math.random() * (b - a)
  const up = (h: V): V => [h[0] + r(1.6), h[1] + 0.35 + Math.random() * 0.3, h[2] + r(0.4)]
  return {
    frost: { c: [0.95, 0.99, 1], s: 0.07, l: 1.5, g: 1.4, at: () => [0.6 + r(1.3), u(1.6, 2.6), 0.4 + r(0.6)], v: () => [r(0.3), u(-1.2, -0.4), r(0.2)] },
    steam: { c: [1, 0.97, 0.93], s: 0.34, l: 1.9, g: -0.5, at: up, v: () => [r(0.25), u(0.5, 1.2), r(0.2)] },
    ember: { c: [1, 0.55, 0.12], s: 0.05, l: 1.3, g: 1.6, at: (h) => [h[0] + 1.6 + r(0.9), 0.7 + r(0.4), 0.3 + r(0.7)], v: () => [r(0.8), u(0.4, 1.7), r(0.6)] },
    shard: { c: [0.88, 0.97, 1], s: 0.1, l: 1.4, g: 3.2, at: up, v: () => [r(4), u(0, 3.4), r(3)] },
    bubble: { c: [0.9, 1, 1], s: 0.07, l: 1.2, g: -1, at: (h) => [h[0] + 1.6 + r(0.5), h[1] + r(0.2), 0.9 + r(0.3)], v: () => [r(0.1), u(0.3, 0.8), 0] },
    dust: { c: [1, 0.93, 0.8], s: 0.028, l: 60, g: 0, at: () => [r(3), u(0.1, 2.3), u(-0.6, 1.7)], v: () => [r(0.06), u(-0.16, -0.05), 0] },
    debris: { c: [0.86, 0.5, 0.42], s: 0.11, l: 1.5, g: 4.6, at: () => [-0.4 + r(1.4), 0.9 + r(0.9), -1.4 + r(0.4)], v: () => [r(3.4), u(0.2, 3), u(0, 3)] },
    nuts: { c: [0.9, 0.62, 0.3], s: 0.12, l: 1.4, g: 4, at: () => [r(2.8), u(2.4, 3), r(1.2)], v: () => [r(0.2), u(-3, -1.6), 0] },
    card: { c: [0.86, 0.62, 0.38], s: 0.16, l: 1.3, g: 3, at: () => [r(1.6), u(0.2, 1.4), u(0.2, 0.9)], v: () => [r(2.6), u(0.6, 3), r(1.6)] },
    flame: { c: [1, 0.72, 0.28], s: 0.24, l: 0.7, g: -0.4, at: (h) => [h[0] + r(1.8), h[1] - 0.9, r(0.7)], v: () => [r(1.1), u(-3.4, -1.6), r(1)] },
    splash: { c: [0.86, 0.94, 0.3], s: 0.1, l: 1.2, g: 5, at: (h) => [h[0] + r(2), 0.05, r(1)], v: () => [r(2), u(1.2, 4.4), r(1.6)] },
  }
})()
