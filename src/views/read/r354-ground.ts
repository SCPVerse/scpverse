// The ground of SCP-354, painted once by the graphics card and kept as pictures. The file says the pool has no definite banks:
// soil mixes with the liquid until it is mostly soil. So nothing here draws an edge. There is one height (the lumps of the
// ground) and one level that rises down the page, and red is whatever lies under it. That is how it goes from the slab on.
// Above the slab there is no liquid yet: one dark wet mud that reddens evenly with every step, by distance alone and never in
// patches (patches looked like splashes of blood). The title is written there in dull reddish clay.
const FRAG = `precision highp float;
uniform vec2 uRes; uniform float uTop, uK, uTall; uniform vec2 uL[12]; uniform sampler2D uT; uniform vec4 uTR; uniform vec2 uS;
float r(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*1.7+p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
float level(float y){ float v=uL[0].y; for(int i=1;i<12;i++){ v=mix(v,uL[i].y,smoothstep(0.,1.,clamp((y-uL[i-1].x)/max(1.,uL[i].x-uL[i-1].x),0.,1.))); } return v; }
float word(vec2 p){ vec2 u=(p-uTR.xy)/uTR.zw; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) return 0.; return texture2D(uT,u).r; }
vec2 flat_(vec2 p){ return vec2(p.x, p.y*2.1+520.*(1.-exp(-p.y/110.))); }
float lumps(vec2 p){ vec2 q=flat_(p); vec2 w=vec2(fbm(q/310.),fbm(q/290.+40.)); 
  return fbm(q/235.+w*1.5)*.72+fbm(q/62.+w*2.)*.26+fbm(q/15.)*.085; }
float soft(vec2 q){ return fbm(q/190.)*.80+fbm(q/38.+9.)*.20+fbm(q/11.)*.105; }
vec3 mud(vec2 p,vec2 q){ // how red it is depends only on how far down the page it lies
  float t=clamp(p.y/uS.x,0.,1.); float e=1.6; float s=soft(q); vec2 g=vec2(soft(q+vec2(e,0.))-s,soft(q+vec2(0.,e))-s)/e*30.;
  float fine=fbm(q/5.),grit=n(q/1.7); float light=1.-(g.x*.5+g.y*.8)*.50+(fine-.47)*.34+(grit-.5)*.12;
  vec3 c=mix(vec3(.255,.222,.188),vec3(.284,.176,.138),smoothstep(0.,.55,t)); c=mix(c,vec3(.300,.098,.080),smoothstep(.40,1.,t));
  float m=word(p+vec2(fbm(q/20.)-.47,fbm(q/17.+9.)-.47)*uTR.w*.020+vec2(fine-.47)*uTR.w*.008),mm=word(p); vec2 gm=vec2(word(p+vec2(3.,0.))-mm,word(p+vec2(0.,3.))-mm);
  c*=light*(1.-.35*word(p-vec2(.006,.010)*uTR.w)*(1.-m));
  c+=vec3(.50,.50,.49)*pow(clamp(.62-g.y*.45-g.x*.15+(fine-.47)*.5,0.,1.),6.)*.30; // the sky on wet mud
  vec3 clay=vec3(.725,.515,.415)*(1.+(light-1.)*.62-clamp((gm.x*.4+gm.y*.7)*.5,-.10,.22));
  return mix(c,clay,smoothstep(.28,.72,m)); }
void main(){
  vec2 p=vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uK; p.y+=uTop;
  vec2 q=flat_(p); float e=1.6;
  float m=word(p+vec2(fbm(q/26.)-.47,fbm(q/22.+9.)-.47)*9.);
  float h0=lumps(p), hx=lumps(p+vec2(e,0.)), hy=lumps(p+vec2(0.,e));
  float mx=word(p+vec2(3.,0.)), my=word(p+vec2(0.,3.)), mm=word(p);
  float L=level(p.y)+(fbm(q/520.+3.)-.47)*.34;
  float low=(p.y-uTR.y)/max(1.,uTR.w);
  float d=L-h0+m*(.18+.34*smoothstep(.25,1.,low));
  // light: an overcast sky, a little stronger from the upper left
  vec2 g=vec2(hx-h0,hy-h0)/e*46.; vec2 gm=vec2(mx-mm,my-mm)*1.15;
  float fine=fbm(q/5.5); float grit=n(q/2.1);
  float lit=1.-.62*(g.x*.55+g.y*.8)+(gm.x*.55+gm.y*.85)+(fine-.47)*.5+(grit-.5)*.13;
  lit*=1.-m*.48;
  vec3 dry=mix(vec3(.44,.375,.315),vec3(.565,.50,.425),smoothstep(.35,.7,fbm(q/120.+20.)));
  dry=mix(dry,vec3(.40,.40,.31),.35*smoothstep(.5,.72,fbm(q/75.+50.)));
  float near=smoothstep(-.40,.04,d);
  vec3 soil=mix(dry,vec3(.36,.175,.135),near); soil=mix(soil,vec3(.33,.075,.06),smoothstep(-.17,.05,d));
  soil*=clamp(lit,.35,1.7);
  // wet mud shines before there is any pool
  float wet=smoothstep(-.3,.0,d); soil+=vec3(.55,.5,.5)*wet*pow(clamp(.5-g.y*.5+(fine-.5)*.7,0.,1.),5.)*.75;
  // the liquid: thin and muddy where it starts, then dark
  float deep=smoothstep(.1,.62,d);
  vec3 liq=mix(vec3(.345,.125,.092),vec3(.455,.035,.045),smoothstep(.06,.40,d+m*.4)); liq=mix(liq,vec3(.335,.014,.03),deep);
  float swell=fbm(vec2(q.x/330.,q.y/120.)+fbm(q/400.)*2.); float fold=fbm(vec2(q.x/90.,q.y/21.)+swell*3.);
  liq+=vec3(.30,.13,.13)*pow(smoothstep(.42,.78,swell),2.)*.55; liq+=vec3(.42,.27,.27)*smoothstep(.60,.83,fold)*.32*(.35+smoothstep(.4,.7,swell));
  liq*=.93+.14*fold;
  // no line: the two are mixed over a wide belt, and grains of soil float in it
  float a=smoothstep(-.035,.085,d+(fine-.47)*.07); a=max(a,m*smoothstep(.0,.06,d));
  vec3 c=mix(soil,liq,a);
  c=mix(c,soil*.9,(1.-deep)*a*smoothstep(.60,.72,fine)*.45);
  c=mix(mud(p,q),c,smoothstep(uS.x-90.,uS.y,p.y));
  // mist at the foot of the trees
  c=mix(c,vec3(.727,.745,.72),(1.-smoothstep(0.,92.,p.y+fbm(vec2(p.x/160.,1.))*30.-15.))*.95);
  gl_FragColor=vec4(c,1.);
}`
const VERT = 'attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }'

/** As many heights as the shader reads (uL, twice in FRAG): one more in the page would be dropped without a word. */
const LEVELS = 12
export interface Spot { y: number; at: number }
/** Paints the ground behind the page into `box`. `slab` is where the slab starts and stops: the mud ends and the pool begins under it. `words` are the lines of the title. Returns false when there is no WebGL. */
export function paintGround(box: HTMLElement, levels: Spot[], words: HTMLElement[], slab: [number, number]): boolean {
  const W = box.clientWidth
  const H = box.clientHeight
  if (levels.length > LEVELS) console.warn('SCP-354: too many heights for the ground')
  const small = W < 700
  const k = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.25)
  const glc = document.createElement('canvas')
  const gl = glc.getContext('webgl', { preserveDrawingBuffer: true, antialias: false })
  if (!gl) return false
  const tile = Math.min(1024, H)
  glc.width = Math.round(W * k)
  glc.height = Math.round(tile * k)
  const pr = gl.createProgram()!
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return false }
    gl.attachShader(pr, s)
  }
  gl.linkProgram(pr)
  gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(pr, 0, 'a')
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0)
  const u = (n: string) => gl.getUniformLocation(pr, n)

  // the title, as a finger or a stick would press it: rounded letters, soft at the rim
  const b0 = box.getBoundingClientRect()
  const rs = words.map((w) => w.getBoundingClientRect())
  const x0 = Math.min(...rs.map((r) => r.left)) - b0.left - 30
  const y0 = Math.min(...rs.map((r) => r.top)) - b0.top - 20
  const tw = Math.max(...rs.map((r) => r.right)) - b0.left + 30 - x0
  const th = Math.max(...rs.map((r) => r.bottom)) - b0.top + 30 - y0
  const tc = document.createElement('canvas')
  tc.width = 1024
  tc.height = Math.min(1024, Math.round((1024 * th) / tw))
  const g = tc.getContext('2d')!
  g.fillStyle = '#000'
  g.fillRect(0, 0, tc.width, tc.height)
  g.scale(tc.width / tw, tc.height / th)
  g.fillStyle = '#fff'
  g.textBaseline = 'alphabetic'
  g.filter = `blur(${small ? 1.6 : 2.6}px)`
  words.forEach((w, i) => {
    const s = getComputedStyle(w)
    g.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`
    const size = parseFloat(s.fontSize)
    g.fillText(w.textContent!, rs[i].left - b0.left - x0, rs[i].top - b0.top - y0 + rs[i].height / 2 + size * 0.35)
  })
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc)
  for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v)
  gl.uniform4f(u('uTR'), x0, y0, tw, th)
  gl.uniform2f(u('uRes'), glc.width, glc.height)
  gl.uniform1f(u('uK'), k)
  gl.uniform1f(u('uTall'), H)
  gl.uniform2f(u('uS'), ...slab)
  const lv = Array.from({ length: LEVELS }, (_, i) => levels[Math.min(i, levels.length - 1)])
  gl.uniform2fv(u('uL'), new Float32Array(lv.flatMap((s) => [s.y, s.at])))
  gl.viewport(0, 0, glc.width, glc.height)

  const parts: HTMLCanvasElement[] = []
  for (let top = 0; top < H; top += tile) {
    gl.uniform1f(u('uTop'), top)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    const part = document.createElement('canvas')
    const high = Math.min(tile, H - top)
    part.width = glc.width
    part.height = Math.round(high * k)
    part.style.height = `${high}px`
    part.getContext('2d')!.drawImage(glc, 0, 0)
    parts.push(part)
  }
  box.replaceChildren(...parts)
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return true
}
