// The end of SCP-106: the same wall, with warnings painted to be read from 200, 60, 30, 20 and 0 metres. Going down the page is
// walking up to his cell: the letters shrink, the rust thins out and the paint gets newer, so whoever reads goes closer by
// themselves exactly where they should stop. Then a stretch of bare clean wall, and the stain comes in from the side.
// The numbers in the comments are the facts of folhas/106-fim.md. Nothing before TURN may say that the calm is the bait.
import './scp106-end.css'
import { esc, type PageCtx } from '../../ui/scp-page'
import { hrefOf } from '../../data/files'
import { pieces, say, type Two } from '../prova/pvfim-kit'
import { CELL, NOISE } from './scp106-wall'

// ---------------------------------------------------------------- the words
const M: Two = ['metres', 'metros']
const FAR: Two[] = [
  // 27 35
  ['Whoever left that mark looks like an old man who died long ago. His appearance changes, the rot stays. He sinks into a wall and comes out of the ceiling, or of any other point joined to where he went in.', 'Quem deixou a marca parece um velho morto há muito tempo. A aparência dele muda, a podridão fica. Ele some dentro de uma parede e sai pelo teto, ou por outro ponto ligado ao lugar onde entrou.'],
  // 32 33
  ['Anything solid that he touches rusts, rots and cracks within seconds. A black slime is left. On people it is worse: it is thought to be a way of digesting before eating.', 'O que é sólido e ele toca enferruja, apodrece e racha em segundos. Sobra uma gosma preta. Em gente é pior: supõem que seja um jeito de digerir antes de comer.'],
  // 6
  ['Report rust on a wall, on a person or anywhere else within 200 metres of the Old Man.', 'Avise de ferrugem em parede, em pessoa ou em qualquer lugar a até 200 metros do Velho.'],
]
// 17 2 18
const RULE: Two = ['Today’s rule. Everybody stays at least 60 metres from the Old Man’s cell, except during an escape. Touching him is forbidden, unless two thirds of the O5, the council that runs the Foundation, vote for it. It is then done in a maximum security place, with non-essential staff sent away.', 'A regra de hoje. Todos ficam a pelo menos 60 metros da cela do Velho, menos durante uma fuga. Encostar nele é proibido, a não ser com dois terços dos votos do O5, o conselho que manda na Fundação. Aí é num lugar de segurança máxima, já sem o pessoal que não é essencial.']
const BOX = {
  h: ['Where he is kept', 'Onde ele fica'] as Two,
  p: [
    // 19 20
    ['In a sealed box of lead-lined steel. Around it are forty layers of the same material, with at least 36 cm of empty space between them and the supports set at random. Magnets hold the box in the air, 60 centimetres or more from any surface.', 'Numa caixa selada de aço forrado de chumbo. Em volta há quarenta camadas do mesmo material, com pelo menos 36 cm de vazio entre elas e apoios fora de ordem. Ímãs seguram a caixa no ar, a 60 centímetros ou mais de qualquer superfície.'],
    // 21 22 23
    ['Outside it are sixteen round cells, with different liquids and surfaces put together at random. The lights can flood it all at once with 80,000 lumens, and nobody has to press a button. It is watched 24 hours a day.', 'Por fora ficam dezesseis celas redondas, com líquidos diferentes e superfícies montadas ao acaso. As luzes podem inundar tudo de uma vez, com 80 mil lúmens, sem ninguém apertar botão. A vigia é de 24 horas.'],
  ] as Two[],
  // 14
  cap: ['The box, cut open. The stains are his way through, layer by layer.', 'A caixa em corte. As manchas são o caminho dele, de camada em camada.'] as Two,
}
const USE = {
  h: ['What each thing is for', 'Para que serve cada coisa'] as Two,
  rows: [
    // 13
    [['Lead', 'Chumbo'], ['Slows him a little, thick or thin.', 'Atrasa um pouco, grosso ou fino.']],
    // 14
    [['Many layers', 'Muitas camadas'], ['Slow him down. He has to go into each one and come out again.', 'Atrasam. Ele tem de entrar e sair de cada uma.']],
    // 15
    [['Liquid', 'Líquido'], ['Confuses him for a while.', 'Confunde por um tempo.']],
    // 24
    [['Structures put together at random', 'Estrutura montada ao acaso'], ['Confuse him. He takes longer to go in and to get out.', 'Confunde. Ele demora mais para entrar e para sair.']],
    // 25
    [['Sudden light', 'Luz repentina'], ['Does not hurt him. He escapes into the wall, to a place of his own.', 'Não machuca. Ele foge por dentro da parede, para um lugar dele.']],
  ] as [Two, Two][],
  // 26 39
  fell: ['With all that was learned, escapes fell by 43%. Even so, nothing can tie him down, and blows have no effect.', 'Com tudo o que se aprendeu, as fugas caíram 43%. Mesmo assim, nada consegue prendê-lo, e pancada não faz efeito.'] as Two,
}
const TAKEN = {
  h: ['Whoever he takes', 'Quem ele leva'] as Two,
  p: [
    // 30 37 46 36
    ['He attacks so that the person cannot run, and pulls them into his own place, all halls and rooms. It seems that only he can reach it. It may be where he came from, or he may have made it. It is not known.', 'Ele ataca para a pessoa não poder fugir e a puxa para o lugar dele, feito de corredores e salas. Parece que só ele chega lá. Pode ser de onde veio, ou pode ter sido ele que fez. Não se sabe.'],
    // 48 47 38 52
    ['In there he seems to rule time, space and what people perceive, and he plays with whoever he caught. Radios and recorders work, very badly. It can go on for days. He lets some go, to hunt them again. One agent came back after two hours and lived for only one more hour.', 'Lá dentro ele parece mandar no tempo, no espaço e no que se percebe, e brinca com quem pegou. Rádio e gravador funcionam, muito mal. Isso pode durar dias. Alguns ele solta, para caçar de novo. Um agente voltou depois de duas horas e viveu só mais uma hora.'],
    // 7
    ['Whoever is taken is listed as missing or dead. No rescue is attempted, under any circumstances.', 'Quem é levado passa a constar como desaparecido ou morto. Não se tenta resgate, em nenhuma hipótese.'],
  ] as Two[],
}
const DEAD: Two = ['No longer valid', 'Não vale mais']
const OLD30: Two[] = [
  // 10 11 12
  ['The rule before today’s. Everybody stayed at least 30 metres from the Old Man’s cell. The box had sixteen layers of steel and lead, 18 cm apart, and hung in a flowing liquid that was changed every 48 hours.', 'A regra anterior à de hoje. Todos ficavam a pelo menos 30 metros da cela do Velho. A caixa tinha dezesseis camadas de aço com chumbo, com 18 cm entre elas, e ficava suspensa num líquido em corrente, trocado a cada 48 horas.'],
  // 16
  ['When he escaped, the current was still running and spread the rust. The box broke open in several places, and everything failed.', 'Na fuga, a corrente continuou ligada e espalhou a ferrugem. A caixa abriu em vários pontos, e tudo falhou.'],
]
const OLD20: Two[] = [
  // 3 4 5
  ['An even older rule. Everybody stayed at least 20 metres from the Old Man’s cell, which hung inside another one: empty, lit and watched all the time. Anything that moved in there locked down the whole base.', 'Uma regra mais antiga ainda. Todos ficavam a pelo menos 20 metros da cela do Velho, pendurada dentro de outra, vazia, iluminada e vigiada o tempo todo. Qualquer coisa que se mexesse ali trancava a base inteira.'],
  // 9
  ['It was dropped because he escaped too often.', 'Essa regra caiu porque ele fugia demais.'],
]
const NEAR: Two[] = [
  ['There is no rust here. The paint is dry.', 'Aqui não há ferrugem. A tinta está seca.'],
  // 28 29
  ['The Old Man is not agile. He climbs any wall and stays upside down for as long as he likes.', 'O Velho não é ágil. Sobe em qualquer parede e fica de cabeça para baixo pelo tempo que quiser.'],
  // 44 45
  ['He hunts out of desire, not hunger. He takes several people at a time, with no known limit, and keeps many of them alive for a long time.', 'Caça por vontade, não por fome. Leva várias pessoas de uma vez, sem limite conhecido, e guarda muitas delas vivas por muito tempo.'],
  // 28 42
  ['He spends days without moving. It can be as long as three months.', 'Passa dias sem se mexer. Pode chegar a três meses.'],
  // 40
  ['The rules are reviewed every three months, or after an escape.', 'As regras são revistas a cada três meses, ou depois de uma fuga.'],
  ['All is quiet today. You can come closer.', 'Hoje está tudo quieto. Pode chegar mais perto.'],
]
const TURN = {
  // 8 28 42
  h: ['He is never calm.', 'Ele nunca está calmo.'] as Two,
  p: [
    ['When the Old Man moves less, or obeys more, it is bait. He is waiting for prey, and then he attacks.', 'Quando o Velho se mexe menos, ou obedece mais, é isca. Ele está à espera de uma presa, e depois ataca.'],
    // 43 49
    ['He wakes up very agitated. He attacks, takes staff and does great damage to the cell and the base. To bring him back, they use a person as bait in the repaired cell.', 'Ele acorda muito agitado. Ataca, leva funcionários e faz um grande estrago na cela e na base. Para trazê-lo de volta, usam uma pessoa como isca na cela consertada.'],
    // 34
    ['What he touched goes on rusting for six hours. Then it stops.', 'O que ele tocou continua enferrujando por seis horas. Depois para.'],
  ] as Two[],
  last: [['Wait six hours.', 'Espere seis horas.'], ['Paint it again.', 'Pinte de novo.'], ['Raise the number.', 'Aumente o número.']] as Two[],
}
const OUT = {
  left: ['What the original also has', 'O que o original tem a mais'] as Two,
  leftL: [
    ['The whole protocol for bringing him back, which is far crueller.', 'O protocolo inteiro para trazê-lo de volta, bem mais cruel.'],
    ['Which people he prefers to hunt.', 'Quem ele prefere caçar.'],
    ['How he wounds the people he attacks.', 'Como ele fere quem ataca.'],
    ['More active rules, dropped after five escapes with the numbers blacked out.', 'Regras mais ativas, abandonadas depois de cinco fugas com os números apagados.'],
    ['The photographs.', 'As fotos.'],
  ] as Two[],
  kin: ['More like this one', 'Parecidos com este'] as Two,
  kinL: [
    ['939', ['also lures people, with the voice of somebody it has already caught.', 'também atrai as pessoas, com a voz de quem já pegou.']],
    ['682', ['also lives trying to escape, and nothing destroys it. Dr Gears is one of its authors.', 'também vive tentando fugir, e nada o destrói. O Dr Gears é um dos autores.']],
    ['1983', ['another door to a bad place, and things used to come out of it for people.', 'outra porta para um lugar ruim, de onde saía coisa para pegar gente.']],
  ] as [string, Two][],
  ours: ['The painted warnings, the red strokes, the wall that gets cleaner, the drawing of the box and the last three orders are ours too. The distances, the three sets of rules, the reasons they were dropped and the 43% come from the article.', 'Os avisos pintados, os riscos vermelhos, a parede que vai ficando limpa, o desenho da caixa e as três últimas ordens também são nossos. As distâncias, as três regras, os motivos da queda e os 43% vêm do artigo.'] as Two,
}

// ---------------------------------------------------------------- the box, cut open
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
/** Forty layers round a box, sixteen round cells outside. `px` and `py` are how far apart the layers sit; `side` cells stand beside it. */
function cut(cls: string, W: number, H: number, bw: number, bh: number, px: number, py: number, R: number, side: number, rows: number) {
  const r = rnd(41), cx = W / 2, cy = H / 2, f = (n: number) => n.toFixed(1)
  let steel = '', struts = '', cells = '', stains = ''
  for (let i = 1; i <= 40; i++) {
    const a = bw / 2 + i * px, b = bh / 2 + i * py
    steel += `M${f(cx - a)} ${f(cy - b)}h${f(a * 2)}v${f(b * 2)}h${f(-a * 2)}z`
    for (let j = 0; j < 3; j++) {
      const at = r() * 2 - 1, k = Math.floor(r() * 4)
      struts += k < 2 ? `M${f(cx + at * (a - px))} ${f(cy + (k ? 1 : -1) * b)}v${f((k ? -1 : 1) * py)}` : `M${f(cx + (k > 2 ? 1 : -1) * a)} ${f(cy + at * (b - py))}h${f((k > 2 ? -1 : 1) * px)}`
    }
  }
  // out of the box and through the layers: in at one point, out at another
  let an = 2.4
  for (let i = 1; i < 33; i += 1 + Math.floor(r() * 2)) {
    an += (r() - 0.3) * 1.5
    const a = bw / 2 + i * px, b = bh / 2 + i * py, c = Math.cos(an), s = Math.sin(an), k = Math.min(a / Math.abs(c), b / Math.abs(s)), flat = b / Math.abs(s) < a / Math.abs(c)
    // a run of uneven spots along the plate, and what dripped from it
    for (let j = 0, l = px * (2 + r() * 2.6); j < 13; j++) {
      const o = (j / 12 - 0.5) * 2 * l, z = px * (0.42 + r() * 0.62) * (1.25 - Math.abs(j / 12 - 0.5) * 1.5)
      stains += `<circle cx="${f(cx + c * k + (flat ? o : (r() - 0.5) * px * 0.5))}" cy="${f(cy + s * k + (flat ? (r() - 0.5) * py * 0.5 + z * 0.3 : o))}" r="${f(z)}"/>`
    }
  }
  const LIQ = ['#7a9c78', '#b98a3a', '#4f7d86', '#94a89b', '#8c6a4a', '#5d7f5a', '#c2a65a', '#6d8f96']
  const at: [number, number][] = []
  const ox = bw / 2 + 40 * px, oy = bh / 2 + 40 * py, per = (16 - side * 2) / 2 / rows
  for (const up of [-1, 1]) for (let q = 0; q < rows; q++) for (let i = 0; i < per; i++) at.push([cx + (i - (per - 1) / 2) * ((W - R * 2.3) / Math.max(1, per - 1)), cy + up * (oy + R * 1.42 + q * R * 2.16)])
  for (const s of [-1, 1]) for (let i = 0; i < side; i++) at.push([cx + s * (ox + R * 1.42), cy + (i - (side - 1) / 2) * R * 2.3])
  at.forEach(([x, y], i) => {
    const lv = R * (r() * 0.9 - 0.45), half = Math.sqrt(R * R - lv * lv), sticks = [0, 1, 2, 3].map(() => { const a = r() * 6.3, b = a + 1.6 + r() * 2; return `M${f(x + Math.cos(a) * R * 0.94)} ${f(y + Math.sin(a) * R * 0.94)}L${f(x + Math.cos(b) * R * 0.8)} ${f(y + Math.sin(b) * R * 0.8)}` }).join('')
    cells += `<circle cx="${f(x)}" cy="${f(y)}" r="${R}" fill="#f1ebce"/><path d="M${f(x - half)} ${f(y + lv)}A${R} ${R} 0 ${lv < 0 ? 1 : 0} 0 ${f(x + half)} ${f(y + lv)}z" fill="${LIQ[(i * 5) % 8]}"/><path d="${sticks}" stroke="#14231b" stroke-width="${f(R * 0.07)}"/><circle cx="${f(x)}" cy="${f(y)}" r="${R}" fill="none" stroke="#14231b" stroke-width="${f(R * 0.09)}"/>`
  })
  const mg = R * 0.34
  const magnets = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, b]) => { const x = cx + a * (ox + mg * 0.85), y = cy + b * (oy + mg * 0.85), w = a ? mg * 0.8 : mg * 3, h = a ? mg * 3 : mg * 0.8; return `<path d="M${f(x - w / 2)} ${f(y - h / 2)}h${f(w)}v${f(h)}h${f(-w)}z"/>` }).join('')
  return `<svg class="wa-cut ${cls}" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">${cells}<path d="M${f(cx - ox)} ${f(cy - oy)}h${f(ox * 2)}v${f(oy * 2)}h${f(-ox * 2)}z" fill="#d9d5bd"/><path d="${steel}" fill="none" stroke="#3b4a45" stroke-width="${f(px * 0.24)}"/><path d="${struts}" stroke="#3b4a45" stroke-width="${f(px * 0.24)}"/><g fill="#1c3a2c">${magnets}</g><path d="M${cx - bw / 2} ${cy - bh / 2}h${bw}v${bh}h${-bw}z" fill="#2a3531" stroke="#14231b" stroke-width="${f(px * 0.7)}"/><g fill="#8a4316">${stains}</g></svg>`
}

// ---------------------------------------------------------------- the paint
const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'
/** The cream paint of the page (scp106-wall.ts), with an age: new paint has no dirt and no rust. uF: rot, age, where the words are. uI: what is painted on it. */
const FS = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes,uFs;uniform float uTop,uPage,uK,uCell;uniform sampler2D uF,uI;
${NOISE}
vec3 S(vec3 c){return pow(c,vec3(2.2));}
float height(vec2 p,float c,out float e){
  float n=fbm(p*.017),f=fbm(p*.085+9.);
  e=c+(n-.5)*.62*smoothstep(0.,.25,c)+(f-.5)*.24*smoothstep(0.,.3,c);
  float paint=1.-smoothstep(.27,.31,e);
  return paint*2.2+f*(1.-paint)*4.2*(1.-smoothstep(.75,1.05,e)*.8)+n*1.2;
}
void main(){
  vec2 q=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uK+vec2(0,uTop);
  vec2 p=q+vec2(0,uPage);
  vec3 F=texture(uF,(q/uCell+.5)/uFs).rgb;float c=F.r*1.4,age=F.g,words=F.b;
  float e,e2,e3,h=height(p,c,e),hx=height(p+vec2(1.6,0),c,e2),hy=height(p+vec2(0,1.6),c,e3);
  vec3 N=normalize(vec3(h-hx,h-hy,1.5)),L=normalize(vec3(-.42,-.62,.72));
  float brush=vn(vec2(p.x*.9,p.y*.035))*.6+vn(vec2(p.x*.25,p.y*.012))*.4;
  vec3 col=S(vec3(.898,.868,.722));
  col*=mix(1.02+brush*.05,.9+brush*.16,min(1.,age*2.));
  col*=1.-smoothstep(.45,.8,fbm(p*.0035))*.16*age;
  // what is painted on the wall, worn where the wall is old
  vec4 I=texture(uI,vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes);
  col=mix(col,S(I.rgb)*(.86+brush*.3),I.a*(1.-smoothstep(.6,.86,vn(p*vec2(.35,.02))*.5+fbm(p*.03)*.6)*age*.5));
  float g=fbm(p*.055+4.),g2=fbm(p*.19+vec2(0.,p.x*.02)),run=vn(vec2(p.x*.13,p.y*.011));
  vec3 rust=mix(S(vec3(.58,.31,.13)),S(vec3(.27,.13,.065)),smoothstep(.26,.66,g+(e-.42)*1.1+(run-.5)*.35));
  rust=mix(rust,S(vec3(.72,.45,.2)),smoothstep(.56,.74,g2)*.5);
  vec3 blk=mix(S(vec3(.13,.085,.055)),S(vec3(.045,.036,.03)),smoothstep(.75,1.05,e));
  vec3 body=mix(rust,blk,smoothstep(.5,.86,e+(g-.5)*.34));
  float bare=smoothstep(.27,.31,e);
  float above=0.;for(int i=1;i<8;i++)above=max(above,texture(uF,((q-vec2(0.,float(i)*24.))/uCell+.5)/uFs).r*1.4*(1.-float(i)*.12));
  float tear=smoothstep(.50,.86,vn(vec2(p.x*.085,3.+p.y*.002))*.7+vn(vec2(p.x*.31,p.y*.006))*.42)*smoothstep(.2,.7,above)*(1.-words);
  col=mix(col,col*S(vec3(.70,.46,.24)),tear*.8);
  col=mix(col,col*mix(vec3(1),S(vec3(.86,.66,.38)),.75),smoothstep(.1,.29,e));
  col=mix(col,min(col*1.5+.05,1.),smoothstep(.235,.27,e)*(1.-bare)*.7);
  col=mix(col,body,bare);
  col*=.62+max(0.,dot(N,L))*.52;
  float wet=smoothstep(.72,.98,e);
  col+=wet*pow(max(0.,dot(N,normalize(L+vec3(0,0,1)))),34.)*vec3(.24,.23,.2);
  o=vec4(pow(col,vec3(1./2.2)),1.);
}`
type Paint = (cv: HTMLCanvasElement, top: number, page: number, w: number, f: { w: number; h: number; px: Uint8Array }, ink: HTMLCanvasElement | null) => void
/** One hidden WebGL canvas that paints every stretch of the wall in turn. Null without WebGL: the flat colours of the sheet stay. */
function painter(): { paint: Paint; end(): void } | null {
  const cv = document.createElement('canvas')
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false })
  if (!gl) return null
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s }
  const p = gl.createProgram()!
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const u = (n: string) => gl.getUniformLocation(p, n)
  for (const i of [0, 1]) {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  }
  gl.uniform1i(u('uF'), 0); gl.uniform1i(u('uI'), 1); gl.uniform1f(u('uCell'), CELL)
  return {
    paint(to, top, page, w, f, ink) {
      const k = to.width / w
      if (cv.width !== to.width || cv.height !== to.height) { cv.width = to.width; cv.height = to.height }
      gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, f.w, f.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, f.px)
      gl.activeTexture(gl.TEXTURE1)
      if (ink) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ink)
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
      gl.viewport(0, 0, cv.width, cv.height)
      gl.uniform2f(u('uRes'), cv.width, cv.height); gl.uniform2f(u('uFs'), f.w, f.h); gl.uniform1f(u('uTop'), top); gl.uniform1f(u('uPage'), page); gl.uniform1f(u('uK'), k)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      to.getContext('2d')!.drawImage(cv, 0, 0)
    },
    end: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  }
}
const ease = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
/** How tall each painted stretch is. */
const PIECE = 800
/** Pages where the stain has already come in: a new language does not send it back. */
const came = new WeakSet<HTMLElement>()

// ---------------------------------------------------------------- the block
export function signs({ root, L, reduced, onEnd }: PageCtx) {
  const { old, bar, credit, ours, links } = pieces(root)
  const warn = old.querySelector<HTMLElement>('.spf-w')
  const t = (a: Two) => esc(say(a, L))
  const ps = (a: Two[]) => a.map((p) => `<p>${t(p)}</p>`).join('')
  const num = (n: number) => `<span class="wa-n" data-n="${n}">${n}</span>`
  const head = (n: number) => `<h3 class="wa-h">${num(n)} <span class="wa-m">${t(M)}</span></h3>`
  const el = document.createElement('section')
  el.className = 'wa'
  el.setAttribute('aria-labelledby', 'wa-h')
  el.innerHTML = `<div class="wa-paint" aria-hidden="true"></div>
    <section class="wa-s is-200"><h2 id="wa-h"><span>${t(['Seen any rust?', 'Viu ferrugem?'])}</span> <span>${t(['You are at', 'Você está a'])}</span> <span class="wa-big">${num(200)} <span class="wa-m">${t(['metres.', 'metros.'])}</span></span> <span>${t(['Report it now.', 'Avise agora.'])}</span></h2>${ps(FAR)}</section>
    <section class="wa-s is-60">${head(60)}<p class="wa-rule">${t(RULE)}</p>
      <div class="wa-box"><h4>${t(BOX.h)}</h4>${ps(BOX.p)}</div>
      <figure>${cut('is-wide', 1180, 800, 150, 90, 8.4, 5.2, 58, 2, 1)}${cut('is-tall', 400, 816, 44, 66, 3.6, 4.6, 40, 0, 2)}<figcaption>${t(BOX.cap)}</figcaption></figure>
      <div class="wa-use"><h4>${t(USE.h)}</h4><dl>${USE.rows.map(([a, b]) => `<div><dt>${t(a)}</dt><dd>${t(b)}</dd></div>`).join('')}</dl><p>${t(USE.fell)}</p></div>
      <div class="wa-took"><h4>${t(TAKEN.h)}</h4>${ps(TAKEN.p)}</div></section>
    <section class="wa-s is-30 is-dead">${head(30)}<p class="wa-off">${t(DEAD)}</p>${ps(OLD30)}</section>
    <section class="wa-s is-20 is-dead">${head(20)}<p class="wa-off">${t(DEAD)}</p>${ps(OLD20)}</section>
    <section class="wa-s is-0">${head(0)}${ps(NEAR)}</section>
    <div class="wa-bare" aria-hidden="true"></div>
    <section class="wa-s is-turn"><h3>${t(TURN.h)}</h3>${ps(TURN.p)}<p class="wa-last">${TURN.last.map((a) => `<span>${t(a)}</span>`).join(' ')}</p></section>
    <div class="wa-out"><div class="wa-bar"></div><div class="wa-more"><div><h3>${t(OUT.left)}</h3><ul>${OUT.leftL.map((a) => `<li>${t(a)}</li>`).join('')}</ul></div><div><h3>${t(OUT.kin)}</h3><ul class="wa-kin">${OUT.kinL.map(([id, a]) => `<li><a href="${hrefOf(id)}">SCP-${id}</a> <span>${t(a)}</span></li>`).join('')}</ul></div></div><footer></footer></div>`
  if (bar) el.querySelector('.wa-bar')!.append(bar)
  const mine = document.createElement('p')
  mine.textContent = say(OUT.ours, L)
  el.querySelector('footer')!.append(credit, ours, mine, ...(warn ? [warn] : []), ...links)
  old.replaceWith(el)

  // here nobody touches the wall: the hand that rusts the page (scp106.ts, on the root) is lifted while it is over these warnings
  const lift = () => root.dispatchEvent(new PointerEvent('pointerleave'))
  const keepOff = (e: Event) => e.stopPropagation()
  el.addEventListener('pointerenter', lift)
  for (const k of ['pointermove', 'touchstart', 'touchmove']) el.addEventListener(k, keepOff, { passive: true })

  const host = el.querySelector<HTMLElement>('.wa-paint')!
  const $ = (q: string) => el.querySelector<HTMLElement>(q)!
  let gl: ReturnType<typeof painter> = null
  let tried = false
  let live = true
  let W = 0, H = 0, page = 0
  /** How far the stain has come in, 0 to 1. */
  let in_ = reduced || came.has(root) ? 1 : 0
  type Piece = { cv: HTMLCanvasElement; top: number; h: number; ink: HTMLCanvasElement | null; near: boolean; done: boolean }
  let bits: Piece[] = []
  const f = { w: 0, h: 0, px: new Uint8Array(0) }
  /** Rot that is always there, and what the stain adds and when it arrives. */
  let calm = new Float32Array(0), stain = new Float32Array(0), when = new Float32Array(0)
  let from = 0, till = 0
  const box = (e: Element) => { const a = e.getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, r: a.right - b.left, b: a.bottom - b.top, w: a.width, h: a.height } }

  const field = () => {
    f.w = Math.ceil(W / CELL) + 1; f.h = Math.ceil(H / CELL) + 1
    const n = f.w * f.h
    f.px = new Uint8Array(n * 4); calm = new Float32Array(n); stain = new Float32Array(n); when = new Float32Array(n)
    const r = rnd(106)
    const blot = (x: number, y: number, R: number, p: number) => {
      const a = x / CELL, b = y / CELL, q = R / CELL
      for (let j = Math.max(0, Math.floor(b - q)); j <= Math.min(f.h - 1, b + q); j++) for (let i = Math.max(0, Math.floor(a - q)); i <= Math.min(f.w - 1, a + q); i++) { const d = 1 - Math.hypot(i - a, j - b) / q; if (d > 0) calm[j * f.w + i] = Math.min(1.05, calm[j * f.w + i] + d * p) }
    }
    const scale = Math.min(1, 0.5 + W / 2400)
    // how much rust each warning has round it: less and less, then none
    for (const [k, much, big, edge] of [['is-200', 46, 190, 0.35], ['is-60', 26, 120, 0.7], ['is-30', 6, 80, 0.75], ['is-20', 3, 50, 0.8]] as const) {
      const s = box($(`.wa-s.${k}`)), many = Math.round(much * Math.min(1.5, Math.max(0.6, (s.h * W) / 1.5e6)))
      for (let i = 0; i < many; i++) {
        const side = r() < edge
        const x = side ? (r() < 0.5 ? r() * 0.11 : 1 - r() * 0.11) * W : r() * W
        // the first wall is worst at the top, the others thin out on the way down
        blot(x, s.y + Math.pow(r(), 1.35) * s.h * (k === 'is-20' ? 0.55 : 1), (0.35 + r() * 0.75) * big * scale, 0.45 + r() * 0.55)
      }
    }
    // the numbers stay readable, and his hand is on the first
    for (const e of el.querySelectorAll('.wa-n')) { const b = box(e); for (let j = Math.max(0, Math.floor(b.y / CELL)); j <= Math.min(f.h - 1, b.b / CELL); j++) for (let i = Math.max(0, Math.floor(b.x / CELL)); i <= Math.min(f.w - 1, b.r / CELL); i++) calm[j * f.w + i] *= 0.12 }
    const big = box($('[data-n="200"]'))
    for (const [a, b, R] of [[0.5, 0.98, 0.3], [1, 0.08, 0.34], [0.66, 0.52, 0.17]]) blot(big.x + a * big.w, big.y + b * big.h, R * big.h, 0.8)
    // the stain: in from the right, widest beside the turn, and up the bare wall that was just crossed
    const bare = box($('.wa-bare')), turn = box($('.wa-s.is-turn'))
    from = bare.y + bare.h * 0.12; till = turn.b + 60
    const mid = bare.b + (turn.b - bare.b) * 0.12
    for (let j = Math.max(0, Math.floor(from / CELL)); j < Math.min(f.h, till / CELL); j++) {
      const y = j * CELL, v = y < mid ? (y - from) / (mid - from) : 1 - (y - mid) / (till - mid)
      const reach = W * (W < 760 ? 0.86 : 0.58) * Math.pow(Math.max(0, v), 0.6)
      for (let i = 0; i < f.w; i++) {
        const d = (W - i * CELL) / Math.max(1, reach)
        if (d >= 1) continue
        stain[j * f.w + i] = (1.02 + 0.16 * Math.sin(y * 0.017 + i * 0.21) + 0.12 * Math.sin(i * 0.47 - y * 0.031)) * ease(0, 0.8, 1 - d)
        when[j * f.w + i] = 0.5 * d + 0.3 * (1 - v)
      }
    }
    // no rust under the words, and the paint gets newer all the way down to 0
    const age = [[0, 1], [box($('.wa-s.is-60')).y, 0.85], [box($('.wa-s.is-30')).y, 0.45], [box($('.wa-s.is-20')).y, 0.25], [box($('.wa-s.is-0')).y, 0], [turn.b, 0], [turn.b + 300, 0.5], [H + 1, 0.5]]
    const words = [...el.querySelectorAll('h2 > span:not(.wa-big), .wa-m, h3, h4, p, dt, dd, li, figure, .wa-off, .acx')].filter((e) => !e.querySelector('.wa-n')).flatMap((e) => { if (e.matches('figure, .acx, .wa-off')) return [box(e)]; const q = document.createRange(), o = el.getBoundingClientRect(); q.selectNodeContents(e); return [...q.getClientRects()].map((a) => ({ x: a.left - o.left, y: a.top - o.top, r: a.right - o.left, b: a.bottom - o.top, w: a.width, h: a.height })) })
    const free = new Float32Array(n).fill(1)
    for (const b of words) for (let j = Math.max(0, Math.floor((b.y - 110) / CELL)); j <= Math.min(f.h - 1, (b.b + 110) / CELL); j++) for (let i = Math.max(0, Math.floor((b.x - 110) / CELL)); i <= Math.min(f.w - 1, (b.r + 110) / CELL); i++) {
      const x = i * CELL, y = j * CELL, k = j * f.w + i
      // the edge wanders, so that the clean part does not look like a box
      const o = (W < 760 ? 6 : 14) * Math.max(0, Math.sin(x * 0.019 + y * 0.011) + Math.sin(y * 0.041 - x * 0.013) + 0.7 * Math.sin(x * 0.053 + y * 0.067) + 1)
      free[k] = Math.min(free[k], ease(12 + o, (W < 760 ? 40 : 54) + o, Math.hypot(Math.max(b.x - x, 0, x - b.r), Math.max(b.y - y, 0, y - b.b))))
    }
    for (let j = 0; j < f.h; j++) {
      const y = j * CELL, a = age.findIndex((_, i) => y < (age[i + 1]?.[0] ?? 1e9)), [y0, a0] = age[a], [y1, a1] = age[a + 1] ?? age[a]
      const g = a0 + (a1 - a0) * Math.max(0, Math.min(1, (y - y0) / Math.max(1, y1 - y0)))
      for (let i = 0; i < f.w; i++) { const k = j * f.w + i; calm[k] *= free[k]; stain[k] *= free[k]; f.px[k * 4 + 1] = g * 255; f.px[k * 4 + 2] = (1 - free[k]) * 255; f.px[k * 4 + 3] = 255 }
    }
    soak()
  }
  /** Puts the stain on the field, as far as it has come. */
  const soak = () => {
    for (let k = 0; k < calm.length; k++) f.px[k * 4] = Math.min(255, (Math.max(calm[k], stain[k] ? stain[k] * ease(when[k], when[k] + 0.2, in_) : 0) / 1.4) * 255)
  }
  /** The numbers and the red strokes, as they were painted on this stretch. */
  const inkOf = (b: Piece, k: number) => {
    const here = [...el.querySelectorAll<HTMLElement>('.wa-n')].map((e) => ({ e, r: box(e) })).filter(({ r }) => r.b + 40 > b.top && r.y - 40 < b.top + b.h)
    if (!here.length) return null
    const c = document.createElement('canvas')
    c.width = b.cv.width; c.height = b.cv.height
    const g = c.getContext('2d')!
    g.scale(k, k); g.translate(0, -b.top)
    for (const { e, r } of here) {
      const cs = getComputedStyle(e)
      g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      g.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing
      g.fillStyle = '#1c3a2c'
      const m = g.measureText(e.textContent!)
      g.fillText(e.textContent!, r.x, r.y + (r.h - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent)
      if (!e.closest('.is-dead')) continue
      const q = rnd(Number(e.dataset.n) * 31), right = r.r
      g.strokeStyle = '#a3231a'; g.lineCap = 'round'
      for (const [y1, y2] of [[0.7, 0.3], [0.36, 0.66]]) for (let i = 0; i < 16; i++) {
        const o = (i / 16 - 0.5) * r.h * 0.15
        g.lineWidth = r.h * (0.008 + q() * 0.012); g.globalAlpha = 0.7 + q() * 0.3
        g.beginPath(); g.moveTo(r.x - r.h * (0.1 + q() * 0.08), r.y + y1 * r.h + o); g.quadraticCurveTo((r.x + right) / 2, r.y + ((y1 + y2) / 2 + 0.03) * r.h + o, right + r.h * (0.06 + q() * 0.16), r.y + y2 * r.h + o); g.stroke()
      }
      g.globalAlpha = 1
    }
    return c
  }
  const draw = (b: Piece) => {
    if (!live) return
    if (!tried) { tried = true; gl = painter(); if (gl) el.classList.add('is-painted') }
    if (!gl) return
    page = Math.round(el.getBoundingClientRect().top + scrollY)
    if (!b.cv.width || b.cv.dataset.w !== `${W}`) {
      const k = Math.min(1.5, devicePixelRatio || 1)
      b.cv.width = Math.round(W * k); b.cv.height = Math.round(b.h * k); b.cv.dataset.w = `${W}`
      b.ink = inkOf(b, b.cv.width / W)
    }
    gl.paint(b.cv, b.top, page, W, f, b.ink)
    b.done = true
    // nothing left to paint: the graphics card is given back, and asked for again if the wall changes
    if (in_ === 1 && bits.every((c) => c.done)) { gl.end(); gl = null; tried = false }
  }
  const io = new IntersectionObserver((en) => en.forEach((x) => { const b = bits.find((c) => c.cv === x.target); if (!b) return; b.near = x.isIntersecting; if (b.near && !b.done) draw(b) }), { rootMargin: '500px 0px' })
  const lay = () => {
    const w = el.clientWidth, h = el.offsetHeight
    if (!live || !w || !h || (w === W && h === H)) return
    W = w; H = h
    io.disconnect(); host.textContent = ''; bits = []
    field()
    for (let y = 0, hh = 0; y < H; y += hh) {
      // the last one is never a sliver: it fades into the wall of the page
      hh = H - y < PIECE * 1.5 ? H - y : PIECE
      const cv = document.createElement('canvas')
      cv.width = 0; cv.style.top = `${y}px`; cv.style.height = `${hh}px`
      host.append(cv); bits.push({ cv, top: y, h: hh, ink: null, near: false, done: false }); io.observe(cv)
    }
  }
  const ro = new ResizeObserver(lay)
  // the numbers are painted with this letter, so it has to be here first
  void Promise.race([Promise.allSettled([document.fonts.load("800 100px 'Big Shoulders Stencil'", '0236')]), new Promise((r) => setTimeout(r, 1500))]).then(() => live && ro.observe(el))

  // ---- the stain comes in once, slowly, when the sentence about him is on the screen
  let raf = 0
  const grow = () => {
    came.add(root)
    const t0 = performance.now()
    let last = 0
    const go = (now: number) => {
      if (!live) return
      in_ = Math.min(1, (now - t0) / 5200)
      if (now - last > 60 || in_ === 1) {
        last = now
        soak()
        for (const b of bits) if (b.top < till && b.top + b.h > from) { b.done = false; if (b.near) draw(b) }
      }
      if (in_ < 1) raf = requestAnimationFrame(go)
    }
    raf = requestAnimationFrame(go)
  }
  const see = new IntersectionObserver((en) => { if (!en.some((x) => x.isIntersecting)) return; see.disconnect(); if (in_ < 1) grow() }, { rootMargin: '0px 0px -20% 0px' })
  see.observe($('.wa-s.is-turn'))

  onEnd(() => {
    live = false
    cancelAnimationFrame(raf)
    ro.disconnect(); io.disconnect(); see.disconnect()
    gl?.end()
  })
}
