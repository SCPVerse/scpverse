// SCP-106: his place, under the page. Corridors that fold back on themselves: three doors in each, and he
// has already been through the rusty ones, so the least eaten door is the way on. A wrong door, or standing
// still, and he is nearer. Sudden light (two bulbs on the ceiling) sends him into the wall, and he comes out
// somewhere else. A radio still works, badly, and the time it tells is never the same. Nobody escapes: he lets go.
import * as THREE from 'three'
import type { PageCtx } from '../../ui/scp-page'
import { record } from '../../ui/game'
import { glyph } from '../../ui/finger'
import { stuck } from '../../ui/here'
import { rust } from '../../data/traces'
import { bed, hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer, type Line } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { MAN_H, MAN_W, manRelief, NOISE } from './scp106-wall'

export type How = 'left' | 'out' | 'kept'
export interface Below {
  i: number
  near: number
  /** The bulbs that still work. */
  lamps: number[]
  secs: number
  seed: number
  right: number
  /** How many holes the rust has eaten in each door. This is the whole riddle. */
  eaten: number[]
  /** Somebody's writing on the wall has been noticed. */
  read: boolean
  /** What the radio has already said. */
  aired: Call[]
  /** Which kind of room this is, and the kinds still to come. A wrong door never changes it. */
  kind: number
  bag: number[]
}
export const fresh = (): Below => ({ i: 0, near: 0, lamps: [0, 1], secs: 0, seed: 1 + Math.floor(Math.random() * 90), right: 0, eaten: [], read: false, aired: [], kind: HALL, bag: [1, 2, 3, 4, 6, 7, 8, 9].map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((k) => k[1]) })
/** The first room is under the hole you fell through and the last is the back of the page. In between, four of the other eight. */
const HALL = 0
const PAGE = 5
interface Kind { /** The place, all the time. */ air: [string, number, number]; /** Now and then, far off. */ far?: [string, number, number, number?]; step: [string, number]; door: string; says: [string, string]; hear: [string, string] }
const KINDS: Kind[] = [
  { air: ['ventilacao', 0.12, 0.6], step: ['passo-concreto', 0.26], door: 'porta-metal', says: ['', ''], hear: ['air in an old duct', 'ar num duto velho'] },
  { air: ['maquina', 0.08, 0.5], far: ['vapor', 0.07, 0.7], step: ['passo-concreto', 0.26], door: 'porta-metal', says: ['Another corridor. Something is moving along inside the pipes.', 'Outro corredor. Alguma coisa anda por dentro dos canos.'], hear: ['steam and old pipes', 'vapor e canos velhos'] },
  { air: ['goteira', 0.2, 0.8], step: ['agua', 0.16], door: 'porta-metal', says: ['This one is flooded up to your ankles.', 'Este aqui está alagado até o tornozelo.'], hear: ['water dripping into water', 'água pingando na água'] },
  { air: ['vento', 0.08, 0.5], far: ['passo-madeira', 0.12, 0.7, 3], step: ['passo-madeira', 0.22], door: 'porta-metal', says: ['The corridor is upside down. The footsteps come from above.', 'O corredor está de cabeça para baixo. Os passos vêm de cima.'], hear: ['footsteps on the ceiling', 'passos no teto'] },
  { air: ['lampada', 0.12, 0.65], step: ['passo-concreto', 0.26], door: 'porta-metal', says: ['There is hardly any light in here. Something hums.', 'Quase não há luz aqui. Alguma coisa zune.'], hear: ['a dying lamp', 'uma lâmpada no fim'] },
  { air: ['chuva', 0.06, 0.6], far: ['papel-grande', 0.14, 0.6], step: ['papel', 0.2], door: 'porta-metal', says: ['These are the letters of the page, the wrong way round.', 'São as letras da página, vistas do avesso.'], hear: ['a very large sheet of paper', 'uma folha de papel enorme'] },
  { air: ['ventilacao', 0.14, 0.35], far: ['corrente', 0.09, 0.6], step: ['passo-metal', 0.2], door: 'porta-pesada', says: ['Lead-lined steel, one wall inside another. This is his cell, the way he remembers it.', 'Aço forrado de chumbo, uma parede dentro da outra. É a cela dele, do jeito que ele lembra.'], hear: ['chains, and steel settling', 'correntes, e aço estalando'] },
  { air: ['relogio', 0.2, 0.62], step: ['passo-madeira', 0.22], door: 'porta-madeira', says: ['The clocks in here run backwards.', 'Aqui os relógios andam para trás.'], hear: ['clocks, too slow', 'relógios, devagar demais'] },
  { air: ['escritorio', 0.12, 0.55], far: ['telefone', 0.035, 0.6], step: ['passo-concreto', 0.26], door: 'porta-metal', says: ['It looks like a corridor on the Site. It smells of rust.', 'Parece um corredor do Sítio. Cheira a ferrugem.'], hear: ['an office, slowed down', 'um escritório, em câmera lenta'] },
  { air: ['vento', 0.07, 0.8], far: ['porta-madeira', 0.1, 0.42], step: ['passo-madeira', 0.22], door: 'porta-madeira', says: ['Crooked floors and beams that hold nothing up. That is how they tried to confuse him.', 'Chão torto e vigas que não seguram nada. Foi assim que tentaram confundir ele.'], hear: ['timber creaking', 'madeira rangendo'] },
]
/** The radio. Nobody may be sent in after whoever he takes, time belongs to him in here, and he is never calm:
 *  three things from the file, told by somebody on duty. Same words in pesquisa/falas/106.json. */
export type Call = 'here' | 'nine' | 'tuesday' | 'beside' | 'bait'
export const CALLS: Record<Call, [string, string]> = {
  here: ['This is the Site. We can hear you. Nobody is allowed to go in and get you.', 'Aqui é o Sítio. Dá para ouvir você. Ninguém pode ir aí te buscar.'],
  nine: ['You have been gone for nine minutes.', 'Faz nove minutos que você sumiu.'],
  tuesday: ['You have been gone since Tuesday. Is that still you?', 'Você sumiu na terça-feira. Ainda é você?'],
  beside: ['You are standing right here, next to me. You have not gone down yet.', 'Você está aqui, do meu lado. Você ainda nem desceu.'],
  bait: ['He went quiet? Then it is bait. He is never calm.', 'Ele ficou quieto? Então é isca. Ele nunca está calmo.'],
}
/** Which corridor each one arrives in. The one about bait comes after the first bulb. */
const AT: (Call | undefined)[] = [undefined, 'here', 'nine', 'tuesday', 'beside']
/** Holes in the cleanest door, the next one and the worst: plain at first, then closer together. */
const ROOMS = [[0, 6, 10], [1, 6, 9], [1, 5, 9], [2, 6, 8], [3, 6, 8], [3, 5, 7]]
const MOST = 12
const T = {
  en: {
    label: 'The place under the page', radio: 'Radio', hiss: 'the radio crackles', doors: ['Left', 'Ahead', 'Right'], leave: 'Back to the page', lamp: 'Switch this bulb on', dead: 'Burnt-out bulb', start: 'Three doors. Somebody has already been through some of them.',
    at: ['You are alone in here. For now.', 'There is somebody behind the door {s}.', 'He is coming out of the wall.', 'He is in here with you.', 'He is within reach of you.'],
    side: ['on the left', 'ahead', 'on the right'], hint: 'He avoids sudden light.', wrong: 'The same corridor, with more rust.', right: 'Another corridor.', gone: 'He went into the wall.', back: 'He went into the wall and is already coming out again.', none: 'Both bulbs are burnt out.', idle: 'You stood still too long.',
    wall: ['HE USES THE ROTTEN ONES', 'TAKE THE CLEANEST DOOR'], found: 'Somebody scratched the wall before you: “He uses the rotten ones. Take the cleanest door.”',
    out: ['The last door has no rust at all.', 'He was holding it open for you.'], kept: ['He has you.', 'There is no telling for how long.', 'Then he opens his hand.'],
    aria: 'A decaying corridor that ends in three doors, some more eaten by rust than others',
  },
  'pt-BR': {
    label: 'O lugar embaixo da página', radio: 'Rádio', hiss: 'o rádio chia', doors: ['Esquerda', 'Em frente', 'Direita'], leave: 'Voltar à página', lamp: 'Acender esta lâmpada', dead: 'Lâmpada queimada', start: 'Três portas. Alguém já passou por algumas delas.',
    at: ['Você está só aqui. Por enquanto.', 'Tem alguém atrás da porta {s}.', 'Ele está saindo da parede.', 'Ele está aqui dentro com você.', 'Ele está ao alcance de você.'],
    side: ['da esquerda', 'da frente', 'da direita'], hint: 'Ele evita luz repentina.', wrong: 'O mesmo corredor, com mais ferrugem.', right: 'Outro corredor.', gone: 'Ele entrou na parede.', back: 'Ele entrou na parede e já está saindo de novo.', none: 'As duas lâmpadas queimaram.', idle: 'Você ficou tempo demais no mesmo lugar.',
    wall: ['ELE USA AS PODRES', 'VÁ PELA MAIS LIMPA'], found: 'Alguém riscou a parede antes de você: “Ele usa as podres. Vá pela mais limpa.”',
    out: ['A última porta não tem ferrugem nenhuma.', 'Ele estava segurando ela aberta para você.'], kept: ['Ele pegou você.', 'Não dá para saber por quanto tempo.', 'Depois ele abre a mão.'],
    aria: 'Um corredor apodrecido que termina em três portas, umas mais comidas pela ferrugem que as outras',
  },
}
/** The door in words, for whoever does not see it. The count makes two doors never sound the same. */
const doorWords = (n: number, L: 'en' | 'pt-BR') => {
  const k = n < 1 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 8 ? 3 : 4
  const w = L === 'en' ? ['almost clean door', 'door with a little rust', 'rusty door', 'very rusty door', 'door eaten away by rust'][k] : ['porta quase limpa', 'porta com pouca ferrugem', 'porta enferrujada', 'porta muito enferrujada', 'porta comida pela ferrugem'][k]
  return n ? `${w}, ${n} ${L === 'en' ? (n > 1 ? 'holes' : 'hole') : n > 1 ? 'furos' : 'furo'}` : w
}

// ---------------------------------------------------------------- the rooms
const VS = `varying vec3 P;varying vec3 Nw;varying vec2 U;void main(){U=uv;vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;Nw=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`
const LIT = `
uniform vec3 uLamp,uDir;uniform float uCone,uFade,uFlash,uShaft,uGlowI,uDim;uniform vec3 uGlow[3];uniform float uH,uW;
vec3 lit(vec3 col,vec3 N,float spec){
  vec3 V=uLamp-P;float d=length(V);V/=d;
  float c=smoothstep(uCone,uCone+.16,dot(-V,uDir));
  float k=max(0.,dot(N,V))*.75+.25;
  vec3 l=uDim*vec3(1.,.93,.74)*k*(c*1.5+.17)*(13./(6.+d*d*.62));
  vec3 H=normalize(V+normalize(cameraPosition-P));
  vec3 s=vec3(1.,.95,.8)*spec*pow(max(0.,dot(N,H)),26.)*(c+.12)*1.3;
  for(int i=0;i<3;i++){vec3 g=uGlow[i]-P;float e=length(g);l+=vec3(.62,.74,.5)*uGlowI*(max(0.,dot(N,g/e))*.8+.2)*1.5/(1.+e*e*.8);}
  // the page, seen from below, lets some day through
  vec3 q=vec3(0.,uH,3.4)-P;float t=length(q);l+=vec3(1.,.97,.82)*uShaft*(max(0.,dot(N,q/t))*.8+.2)*7./(1.+t*t);
  l+=vec3(1.,.97,.88)*uFlash*(k+.5);
  return col*l+s;
}
vec3 done(vec3 c){float f=smoothstep(3.,-9.5,P.z);c=mix(c,vec3(.006,.006,.004),f*.93*(1.-uFlash*.5));c=c/(1.+c*.55);return pow(c*uFade,vec3(1./2.2));}
`
const ROOM_FS = `precision highp float;varying vec3 P;varying vec3 Nw;varying vec2 U;
uniform float uDado,uRot,uInv,uFlood,uSeed,uPageT,uKind,uT,uClock,uProp;
${NOISE}${LIT}
vec3 S(vec3 c){return pow(c,vec3(2.2));}
float hnd(vec2 p,float a,float l,float w){vec2 d=vec2(sin(a),cos(a));return 1.-smoothstep(w,w+.007,length(p-d*clamp(dot(p,d),-.03,l)));}
// a clock whose hands go the wrong way
vec3 dial(vec3 col,vec2 p,float r,float k){
  float d=length(p);if(d>r)return col;
  vec3 c=mix(S(vec3(.90,.87,.72)),S(vec3(.07,.08,.07)),smoothstep(r*.86,r*.88,d));
  float a=atan(p.x,p.y)/6.28318*12.;
  c=mix(c,S(vec3(.07,.08,.07)),step(abs(fract(a+.5)-.5),.045)*step(r*.66,d));
  float t=-uT*.35-k*9.;
  c=mix(c,S(vec3(.07,.08,.07)),max(hnd(p,t/12.+k,r*.42,.016),hnd(p,t,r*.62,.011)));
  return mix(c,S(vec3(.55,.12,.06)),hnd(p,-floor(uT*1.6)*.10472+k,r*.7,.005));
}
void main(){
  vec3 A=abs(Nw);vec3 emi=vec3(0.);bool prop=uProp>.5;bool flat_=A.y>.5&&!prop;
  vec2 q=(flat_?P.xz:(A.x>.5?P.zy:P.xy))+uSeed*7.3;
  float hall=step(P.z,-.02);
  vec3 cream=S(vec3(.86,.82,.66)),green=S(vec3(.24,.42,.33)),mint=S(vec3(.62,.72,.58));
  vec3 col;float spec=.1;
  float n=fbm(q*1.6),f=fbm(q*7.);
  float y=uInv>.5?uH-P.y:P.y;
  float down=uInv>.5?step(P.y,.02):step(uH-.02,P.y);
  if(flat_){
    if(down<.5){vec2 t=floor(P.xz/.5);float ck=mod(t.x+t.y,2.);col=mix(cream*.75,green*.8,ck);vec2 g=abs(fract(P.xz/.5)-.5);col*=1.-.55*smoothstep(.475,.495,max(g.x,g.y));spec=.35;}
    else col=cream*.7;
  }else{
    float l=uDado+.012*sin(q.x*3.)+(uKind>8.5?(A.x>.5?P.z*.13:P.x*.2):0.);
    col=mix(green,mix(cream,mint,hall*.6),smoothstep(l,l+.01,y));
    col=mix(col,S(vec3(.05,.06,.05)),smoothstep(l-.05,l-.04,y)*(1.-smoothstep(l-.005,l,y)));
    col=mix(col,S(vec3(.05,.055,.05)),1.-smoothstep(.13,.135,y));
    // lines of writing, the wrong way round: this is the back of the page
    if(uPageT>.5&&y>uDado+.2&&hall<.5){vec2 r=vec2(P.x*3.2,P.y*5.2);float row=floor(r.y);float wd=step(.32,h21(vec2(floor(r.x*1.7+row*3.1),row)));float ln=step(.38,fract(r.y))*step(fract(r.y),.62)*wd*step(.1,fract(r.x*1.7+row*3.1));col=mix(col,S(vec3(.12,.17,.13)),ln*.6);}
    spec=y<l?.2:.05;
  }
  if(prop&&uKind<5.5){col=S(vec3(.60,.68,.55));spec=.45;}
  if(prop&&uKind>8.5){col=S(vec3(.62,.44,.25))*(.62+.5*vn(vec2(dot(P,vec3(.6,.2,.6))*2.,(P.y+P.z)*46.)));spec=.04;}
  if(uKind>5.5&&uKind<6.5){
    // his cell: riveted plates, each inside another
    if(!flat_){
      vec2 g=vec2(q.x/1.1,P.y/.875),r=fract(g);
      float sx=min(r.x,1.-r.x)*1.1,sy=min(r.y,1.-r.y)*.875;
      col=S(vec3(.52,.57,.58))*(.72+.3*h21(floor(g)));
      col*=mix(.16,1.,smoothstep(.005,.022,min(sx,sy)));
      float k=min(length(vec2((fract(q.x/.22)-.5)*.22,sy-.065)),length(vec2((fract(P.y/.175)-.5)*.175,sx-.065)));
      col=mix(col*mix(.5,1.,smoothstep(.02,.034,k)),S(vec3(.78,.81,.79)),1.-smoothstep(.013,.02,k));
    }else{vec2 g=abs(fract(P.xz/.2)-.5);col=S(vec3(.36,.40,.40))*mix(.2,1.,smoothstep(.3,.36,max(g.x,g.y)));}
    spec=.5;
  }else if(uKind>6.5&&uKind<7.5&&!flat_&&hall<.5){
    if(A.z>.5)col=dial(col,vec2(P.x,P.y-2.86)*mix(9.,1.,uClock),.31,0.);
    else{float k=floor((P.z-.35)/1.5);col=dial(col,vec2((P.z-.35-k*1.5-.75)*sign(-Nw.x),P.y-2.45-.2*sin(k*4.)),.36,k+1.+step(0.,Nw.x)*5.);}
  }else if(uKind>7.5&&uKind<8.5){
    // a corridor of the Site, from memory: grey, a band, panels of cold light
    if(!flat_){col=mix(S(vec3(.38,.47,.54)),S(vec3(.80,.84,.84)),smoothstep(uDado,uDado+.01,y));col=mix(col,S(vec3(.86,.70,.22)),step(uDado-.09,y)*step(y,uDado));col=mix(col,S(vec3(.12,.14,.15)),step(y,.13));}
    else if(down<.5){col=S(vec3(.52,.56,.57))*(.9+.2*vn(P.xz*40.));vec2 g=abs(fract(P.xz)-.5);col*=1.-.3*smoothstep(.485,.497,max(g.x,g.y));spec=.4;}
    else{vec2 g=vec2(abs(P.x)-.55,abs(fract(P.z/2.4)-.5)*2.4-.42);float on=step(max(g.x,g.y),0.);col=S(vec3(.72,.75,.75));emi=vec3(.62,.74,.78)*on*(.35+.65*step(.3,h21(vec2(floor(P.z/2.4),uSeed))));}
  }
  // the rot comes from corners, from the doors, from the floor up
  float edge=0.;
  if(!flat_)edge=max(1.-smoothstep(0.,.9,y),smoothstep(uH-.8,uH,P.y)*.8);else edge=smoothstep(uW-1.4,uW,abs(P.x))+.25;
  float e=uRot*(.55+edge*.75)+(n-.5)*1.15+(f-.5)*.42+hall*.13;
  if(!flat_){float run=vn(vec2(q.x*9.,q.y*.35));e+=(run-.5)*.34;}
  float bare=smoothstep(.5,.53,e);
  float g=fbm(q*4.+3.);
  vec3 rust=mix(S(vec3(.60,.31,.12)),S(vec3(.30,.14,.07)),smoothstep(.3,.7,g));
  vec3 blk=mix(S(vec3(.12,.08,.05)),S(vec3(.045,.036,.03)),smoothstep(.8,1.1,e));
  col=mix(col,col*S(vec3(.84,.66,.4)),smoothstep(.3,.5,e));
  col=mix(col,min(col*1.6,1.),smoothstep(.465,.5,e)*(1.-bare)*.6);
  col=mix(col,mix(rust,blk,smoothstep(.66,.92,e+(g-.5)*.2)),bare);
  spec=mix(spec,smoothstep(.75,1.,e)*.42+.03,bare);
  vec3 N=normalize(Nw);
  vec3 b=vec3(fbm(q*13.)-.5,fbm(q*13.+7.)-.5,fbm(q*13.+3.)-.5)*(.22+bare*.9);
  if(uFlood>.5&&flat_&&P.y<.3){
    // still water, a little oily, with the doors standing upside down in it
    float w1=fbm(vec2(P.x*1.6+uT*.05,P.z*.9-uT*.11)),w2=fbm(vec2(P.x*4.-uT*.09,P.z*2.2+uT*.07));
    float rx=P.x+(w2-.5)*.5,m=0.;
    for(int i=0;i<3;i++)m=max(m,1.-smoothstep(.30,.52,abs(rx-uGlow[i].x)));
    col=S(vec3(.13,.17,.13))+S(vec3(.40,.47,.36))*smoothstep(.2,.95,w1)*.3;
    col=mix(col,S(vec3(.62,.70,.58)),m*(.35+.4*w2)*smoothstep(3.6,.0,P.z));
    col+=S(vec3(.8,.84,.66))*pow(1.-abs(fract(w2*5.+w1*2.)*2.-1.),9.)*.07*smoothstep(7.,1.,P.z);
    spec=.9;b=vec3(w2-.5,0.,w1-.5)*.16;}
  N=normalize(N+b*(1.-A));
  // dirt in the angles of the room
  float ao=1.;if(!flat_)ao*=.45+.55*smoothstep(0.,.7,min(P.y,uH-P.y));if(hall<.5)ao*=.5+.5*smoothstep(0.,.8,uW-abs(P.x)+step(.5,A.x)*9.);
  gl_FragColor=vec4(done(lit(col*ao,N,spec)+emi*(1.-bare)*.8),1.);
}`
const MAN_FS = `precision highp float;varying vec3 P;varying vec3 Nw;varying vec2 U;uniform sampler2D uM;uniform float uOut,uWall;
${NOISE}${LIT}
void main(){
  vec4 t=texture2D(uM,U);vec3 mn=normalize(t.rgb*vec3(2.,2.,1.)-vec3(1.,1.,0.));
  float g=fbm(P.xy*9.),n=fbm(U*vec2(5.,9.));
  float come=smoothstep(n-.12,n+.12,uOut*1.25);
  float body=smoothstep(.49,.53,t.a)*come;
  float halo=smoothstep(.06,.5,t.a+(g-.5)*.34)*uWall*come;
  vec3 col=mix(vec3(.026,.014,.007),mix(vec3(.05,.027,.014),vec3(.007,.0055,.004),smoothstep(.3,.7,g)),body);
  vec3 N=normalize(mix(vec3(0,0,1),normalize(mn+vec3(g-.5,n-.5,0.)*.2),body));
  float a=max(body,halo*.92);if(a<.01)discard;
  gl_FragColor=vec4(done(lit(col*1.8,N,body*.2)),a);
}`
// The doors: painted steel with a wired window. Rust is shape as well as colour: holes you see through,
// flakes, and what runs down from them.
const DOOR_FS = `precision highp float;varying vec3 P;varying vec3 Nw;varying vec2 U;
uniform vec3 uHo[${12}];uniform float uN,uKey,uRim;
${NOISE}${LIT}
vec3 S(vec3 c){return pow(c,vec3(2.2));}
void main(){
  vec2 p=vec2((U.x-.5)*1.2,U.y*2.24);
  bool leaf=abs(p.x)<.48&&p.y<2.12;
  if(uRim>.5==leaf)discard;
  float r=uN/12.;
  float n=fbm(p*5.+uKey),f=fbm(p*17.+uKey*2.);
  vec2 w=vec2(abs(p.x),abs(p.y-1.58));
  bool pane=leaf&&w.x<.2&&w.y<.29;
  float near_=9.,drip=0.,hole=0.;
  if(leaf)for(int i=0;i<12;i++){
    if(float(i)>=uN)break;
    vec3 h=uHo[i];vec2 q=p-h.xy;
    float d=length(q*vec2(1.,.86))+(f-.5)*h.z*.8+(n-.5)*h.z*.5;
    hole=max(hole,1.-step(h.z,d));near_=min(near_,d/h.z);
    float len=.1+h.z*5.;float wd=h.z*.75*(1.-.55*clamp(-q.y/len,0.,1.));
    float wob=(vn(vec2(p.y*7.,h.x*30.))-.5)*.03;
    drip=max(drip,smoothstep(wd,wd*.45,abs(q.x+wob))*step(q.y,0.)*smoothstep(-len,-len*.55,q.y));
  }
  if(hole>.5&&!pane)discard;
  if(pane){
    // wired glass, and it is open to the hall behind
    vec2 g=abs(fract((p+vec2(.0,.02))/.1)-.5);
    if(max(g.x,g.y)<.46&&w.x<.185&&w.y<.275)discard;
  }
  vec3 paint=S(vec3(.80,.86,.76)),dark=S(vec3(.10,.20,.15));
  vec3 col=leaf?paint:dark;
  float bev=0.;
  if(leaf){
    vec2 b=vec2(abs(p.x),abs(p.y-.60));
    float e=max(b.x-.36,b.y-.44);bev=smoothstep(.022,.0,abs(e));
    col=mix(col,col*.52,bev*.8);
    col=mix(col,dark,step(w.x,.235)*step(w.y,.325));
    col*=.55+.45*smoothstep(0.,.03,.48-abs(p.x));
    if(length((p-vec2(.40,1.04))*vec2(1.,.6))<.05)col=S(vec3(.10,.10,.09));
  }else col*=.7+.3*step(.5,fract(p.y*.0+.7));
  float edge=max(1.-smoothstep(0.,.5,p.y),smoothstep(.34,.5,abs(p.x)));
  float e=r*(.62+edge*.38)+(n-.5)*(.5+r*.55)+(f-.5)*.2*step(.04,r)+max(0.,1.55-near_)*.55*step(near_,8.);
  float bare=smoothstep(.50,.53,e)*step(.001,uN);
  vec3 rust=mix(S(vec3(.50,.25,.10)),S(vec3(.20,.10,.055)),smoothstep(.3,.7,f*.6+n*.4));
  col=mix(col,col*S(vec3(.74,.52,.30)),max(smoothstep(.36,.5,e)*step(.001,uN)*.7,drip*.35));
  col=mix(col,S(vec3(.20,.10,.05)),drip*.86);
  col=mix(col,rust,bare);
  col=mix(col,S(vec3(.05,.03,.02)),(1.-smoothstep(1.,1.28,near_)));
  vec3 N=normalize(normalize(Nw)+vec3(n-.5,f-.5,0.)*(.12+bare*.7));
  // a little more light than the walls get: the three can always be compared
  gl_FragColor=vec4(done(lit(col,N,.12*(1.-bare))+col*.42),1.);
}`
// What he leaves on the walls: one hand, dragged, still running.
const HAND_FS = `precision highp float;varying vec3 P;varying vec3 Nw;varying vec2 U;uniform sampler2D uM;uniform float uOn;
${NOISE}${LIT}
void main(){float a=texture2D(uM,U).a;float n=fbm(P.xy*13.+P.z*9.);a*=smoothstep(.1,.42,n+a*.3)*uOn;if(a<.03)discard;
  gl_FragColor=vec4(done(lit(vec3(.016,.010,.006),normalize(Nw+vec3(n-.5,.2,0.)),.5)),a);}`
// Writing cut into the paint by somebody who was here before.
const CUT_FS = `precision highp float;varying vec3 P;varying vec3 Nw;varying vec2 U;uniform sampler2D uM;uniform float uOn;
${NOISE}${LIT}
void main(){vec4 t=texture2D(uM,U);float n=fbm(P.xy*24.);float a=t.a*uOn;if(a<.02)discard;
  vec3 c=mix(vec3(.62,.55,.36),vec3(.012,.008,.005),smoothstep(.3,.6,t.r/max(t.a,.01)+(n-.5)*.3));
  gl_FragColor=vec4(done(lit(c,vec3(0,0,1),0.)+c*.35),a);}`

type Hole = [number, number, number]
/** The same door always has the same holes; more rust adds to them and widens them. */
function holes(seed: number, door: number, n: number): Hole[] {
  let k = (seed * 7919 + door * 104729 + 17) >>> 0
  const r = () => ((k = (Math.imul(k, 1664525) + 1013904223) >>> 0) >>> 8) / 16777216
  const o: Hole[] = []
  for (let i = 0; i < n; i++) {
    for (let t = 0; t < 60; t++) {
      const h: Hole = [r() * 0.8 - 0.4, 0.12 + r() * 0.98, 0.034 + r() * 0.03]
      if (h[0] > 0.24 && Math.abs(h[1] - 1.04) < 0.16) continue
      if (t < 59 && o.some((q) => Math.hypot(q[0] - h[0], q[1] - h[1]) < (q[2] + h[2]) * 1.7 + 0.03)) continue
      o.push(h)
      break
    }
  }
  return o.map(([a, b, c]) => [a, b, c * (0.9 + n * 0.05)])
}
/** Without WebGL the doors are drawn on their buttons. */
const flatDoor = (h: Hole[]) => `<svg viewBox="-50 0 100 214" aria-hidden="true"><path d="M-48 0h96v214h-96z" fill="#dfe6d2"/><path d="M-20 26h40v58h-40z" fill="#14231b"/>${h.map(([a, b, r]) => `<ellipse cx="${(a * 100).toFixed(1)}" cy="${(212 - b * 100).toFixed(1)}" rx="${(r * 100).toFixed(1)}" ry="${(r * 118).toFixed(1)}" fill="#14100b" stroke="#6b2f10" stroke-width="3"/><path d="M${(a * 100).toFixed(1)} ${(212 - b * 100 + r * 100).toFixed(1)}v${(r * 330).toFixed(1)}" stroke="#6b2f10" stroke-width="4"/>`).join('')}</svg>`

/** Capitals made of straight cuts, on the same 4 x 6 grid as the site's finger writing. */
function scratches(lines: string[]): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 256
  const g = c.getContext('2d')!
  g.lineCap = 'round'
  let k = 5
  const j = (a: number) => ((k = (k * 73 + 41) % 997) / 997 - 0.5) * a
  const wide = Math.max(...lines.map((l) => l.length))
  const step = 1000 / wide
  const u = (step * 0.68) / 4
  lines.forEach((l, row) => {
    const x0 = (1024 - l.length * step) / 2 + step * 0.16
    ;[...l].forEach((ch, i) => {
      for (const s of ch === ' ' ? [] : glyph(ch)) {
        const pts = s.map((p) => [x0 + i * step + p[0] * u + j(3), 26 + row * 118 + p[1] * 14.5 + j(5) + i * 0.4])
        for (const [style, w, off, times] of [['rgb(0 0 0 / 0.9)', 13, 1.5, 1], ['rgb(255 0 0)', 5, 0, 3]] as const) {
          g.strokeStyle = style
          for (let t = 0; t < times; t++) {
            g.lineWidth = w - t * 1.2
            g.beginPath()
            pts.forEach(([a, b], n) => g[n ? 'lineTo' : 'moveTo'](a + off + (t ? j(7) : 0), b + off + (t ? j(7) : 0)))
            g.stroke()
          }
        }
      }
    })
  })
  return c
}
function hand(): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 320
  const g = c.getContext('2d')!
  g.lineCap = 'round'
  g.filter = 'blur(1.5px)'
  g.beginPath()
  g.ellipse(62, 98, 31, 33, 0, 0, 7)
  g.fill()
  const line = (w: number, ...p: number[]) => {
    g.lineWidth = w
    g.beginPath()
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
    g.stroke()
  }
  line(17, 41, 84, 27, 48, 24, 30)
  line(18, 55, 76, 51, 32, 51, 14)
  line(18, 70, 76, 75, 32, 77, 14)
  line(16, 84, 84, 98, 50, 102, 36)
  line(19, 82, 112, 106, 100, 117, 86)
  for (const [a, y, l, w] of [[40, 118, 70, 13], [54, 125, 165, 15], [69, 125, 50, 14], [82, 112, 130, 12]]) line(w, a, y, a + 2, y + l * 0.6, a, y + l), line(w + 3, a, y + l, a, y + l + 3)
  return c
}

const H = 3.5
const DW = 0.96
const DH = 2.12
function world(cv: HTMLCanvasElement, words: string[]) {
  const gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true })
  gl.outputColorSpace = THREE.LinearSRGBColorSpace
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x020201)
  const cam = new THREE.PerspectiveCamera(56, 1, 0.05, 40)
  const u = {
    uLamp: { value: new THREE.Vector3() }, uDir: { value: new THREE.Vector3(0, 0, -1) }, uCone: { value: 0.86 }, uFade: { value: 1 }, uFlash: { value: 0 }, uShaft: { value: 0 }, uGlowI: { value: 0.5 },
    uGlow: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] }, uH: { value: H }, uW: { value: 4 }, uDado: { value: 1.3 }, uRot: { value: 0.4 }, uInv: { value: 0 }, uFlood: { value: 0 }, uSeed: { value: 0 }, uPageT: { value: 0 }, uKind: { value: 0 }, uT: { value: 0 }, uClock: { value: 1 }, uProp: { value: 0 }, uDim: { value: 1 },
  }
  const room = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: ROOM_FS, uniforms: u, side: THREE.DoubleSide })
  const props = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: ROOM_FS, uniforms: { ...u, uProp: { value: 1 } }, side: THREE.DoubleSide })
  const mt = new THREE.DataTexture(manRelief(), MAN_W, MAN_H)
  mt.flipY = true
  mt.minFilter = mt.magFilter = THREE.LinearFilter
  mt.needsUpdate = true
  // in the dark room the walls go, and he and the doors still catch the lamp: that is the choice to make
  const onDoor = { value: 1 }
  const mu = { ...u, uDim: onDoor, uM: { value: mt }, uOut: { value: 0 }, uWall: { value: 0 } }
  const him = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: MAN_FS, uniforms: mu, transparent: true, depthWrite: false }))
  him.renderOrder = 2
  him.visible = false
  scene.add(him)
  const picture = (c: HTMLCanvasElement) => new THREE.CanvasTexture(c)
  const mat = (fs: string, extra: Record<string, { value: unknown }>, transparent = true) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: { ...u, uDim: onDoor, ...extra }, transparent, depthWrite: !transparent, side: THREE.DoubleSide })
  const cut = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.25), mat(CUT_FS, { uM: { value: picture(scratches(words)) }, uOn: { value: 0 } }))
  cut.renderOrder = 3
  scene.add(cut)
  // each door: a frame that stays, and a leaf on its hinge
  const doorGeo = new THREE.PlaneGeometry(1.2, 2.24)
  const doors = [0, 1, 2].map(() => {
    const own = { uHo: { value: Array.from({ length: MOST }, () => new THREE.Vector3()) }, uN: { value: 0 }, uKey: { value: 0 } }
    const frame = new THREE.Mesh(doorGeo, mat(DOOR_FS, { ...own, uRim: { value: 1 } }, false))
    const leaf = new THREE.Mesh(doorGeo, mat(DOOR_FS, { ...own, uRim: { value: 0 } }, false))
    const hinge = new THREE.Group()
    leaf.position.set(DW / 2, 1.12, 0)
    frame.position.y = 1.12
    hinge.position.set(-DW / 2, 0, 0)
    hinge.add(leaf)
    const g = new THREE.Group()
    g.add(frame, hinge)
    g.position.z = 0.02
    scene.add(g)
    return { g, hinge, own }
  })
  const handTex = picture(hand())
  const hands = Array.from({ length: 9 }, () => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.75), mat(HAND_FS, { uM: { value: handTex }, uOn: { value: 0 } }))
    m.renderOrder = 1
    scene.add(m)
    return m
  })
  let shell = new THREE.Group()
  scene.add(shell)
  let sp = 1.2
  let W = 0
  let tall = 0
  let bend = [0, 0, 0]
  let kind = HALL
  const plane = (w: number, h: number, px: number, py: number, pz: number, rx = 0, ry = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), room)
    m.position.set(px, py, pz)
    m.rotation.set(rx, ry, 0)
    return m
  }
  const build = () => {
    scene.remove(shell)
    shell.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose())
    shell = new THREE.Group()
    const half = sp + DW / 2 + (tall ? 0.42 : 1.5)
    u.uW.value = half
    const s = new THREE.Shape()
    s.moveTo(-half, 0).lineTo(half, 0).lineTo(half, H).lineTo(-half, H).lineTo(-half, 0)
    for (const d of [-1, 0, 1]) {
      const c = d * sp
      s.holes.push(new THREE.Path().moveTo(c - DW / 2, 0.001).lineTo(c - DW / 2, DH).lineTo(c + DW / 2, DH).lineTo(c + DW / 2, 0.001).lineTo(c - DW / 2, 0.001))
    }
    shell.add(new THREE.Mesh(new THREE.ShapeGeometry(s), room))
    shell.add(plane(9, H, -half, H / 2, 4.5, 0, Math.PI / 2), plane(9, H, half, H / 2, 4.5, 0, -Math.PI / 2), plane(half * 2, 9, 0, 0, 4.5, -Math.PI / 2), plane(half * 2, 9, 0, H, 4.5, Math.PI / 2))
    for (const d of [0, 1, 2]) {
      const g = new THREE.Group()
      const L = 11
      g.add(plane(L, DH, -DW / 2, DH / 2, -L / 2, 0, Math.PI / 2), plane(L, DH, DW / 2, DH / 2, -L / 2, 0, -Math.PI / 2), plane(DW, L, 0, 0, -L / 2, -Math.PI / 2), plane(DW, L, 0, DH, -L / 2, Math.PI / 2), plane(DW, DH, 0, DH / 2, -L))
      g.position.set((d - 1) * sp, 0, 0)
      g.rotation.y = bend[d]
      shell.add(g)
    }
    // what only this kind of room has. Nothing hangs lower than the top of the doors
    const bar = (g: THREE.BufferGeometry, px: number, py: number, pz: number, rx = 0, rz = 0) => {
      const m = new THREE.Mesh(g, props)
      m.position.set(px, py, pz)
      m.rotation.set(rx, 0, rz)
      shell.add(m)
    }
    if (kind === 1) {
      for (const d of [-1, 1]) for (const [y, w] of [[2.96, 0.1], [2.66, 0.06]]) bar(new THREE.CylinderGeometry(w, w, 9, 14), d * (half - w - 0.04), y, 4.5, Math.PI / 2)
      bar(new THREE.CylinderGeometry(0.085, 0.085, half * 2, 14), 0, 3.4, 0.12, 0, Math.PI / 2)
      // three more under the ceiling, coming towards you, with their collars
      for (const [x, w] of [[-0.62, 0.11], [0.12, 0.07], [0.5, 0.13]]) {
        bar(new THREE.CylinderGeometry(w, w, 9, 16), x, H - w - 0.05, 4.6, Math.PI / 2)
        for (const z of [1.3, 3.1, 4.9]) bar(new THREE.CylinderGeometry(w + 0.03, w + 0.03, 0.09, 16), x, H - w - 0.05, z + w * 4, Math.PI / 2)
      }
    }
    if (kind === 2) shell.add(plane(half * 2, 9, 0, 0.17, 4.53, -Math.PI / 2))
    if (kind === 6) for (const z of [1.1, 2.9, 4.7]) {
      const deep = tall ? 0.1 : 0.34
      for (const d of [-1, 1]) bar(new THREE.BoxGeometry(deep, H, 0.22), d * (half - deep / 2), H / 2, z)
      bar(new THREE.BoxGeometry(half * 2, 0.24, 0.22), 0, H - 0.12, z)
    }
    if (kind === 9) for (const [z, y, a] of [[1.2, 3.2, 0.2], [2.7, 3.12, -0.26], [4.1, 3.2, 0.14]]) bar(new THREE.BoxGeometry(half * 2.3, 0.17, 0.17), 0, y, z, 0.2, tall ? a * 1.3 : a * 0.5)
    doors.forEach((d, i) => (d.g.position.x = (i - 1) * sp))
    const wide = Math.min(2 * sp + DW, 4.6)
    cut.scale.setScalar(wide)
    cut.position.set(0, tall ? DH + 0.72 : DH + 0.75, 0.03)
    scene.add(shell)
  }
  const size = (hud: number) => {
    const w = cv.clientWidth
    const h = cv.clientHeight
    gl.setPixelRatio(Math.min(1.5, devicePixelRatio || 1))
    gl.setSize(w, h, false)
    cam.aspect = w / h
    tall = w / h < 0.95 ? 1 : 0
    // the three doors always fit across the window
    cam.fov = tall ? 66 : 54
    const vis = 2 * 7 * Math.tan((cam.fov * Math.PI) / 360) * (w / h)
    const next = Math.max(1.06, Math.min(2.5, (vis - DW - 0.35) / 2))
    cam.setViewOffset(w, h, 0, hud / 2 - (tall ? 34 : 24), w, h)
    cam.updateProjectionMatrix()
    if (Math.abs(next - sp) > 0.02 || w !== W) {
      sp = next
      W = w
      build()
    }
  }
  const dir = new THREE.Vector3()
  return {
    u, mu, him, cam, size, doors, cut,
    get sp() { return sp },
    get tall() { return tall },
    set(v: number, seed: number, rot: number) {
      kind = v
      u.uKind.value = v
      u.uDim.value = v === 4 ? 0.09 : 1
      onDoor.value = v === 4 ? 0.5 : 1
      cam.rotation.z = v === 9 ? (seed % 2 ? 1 : -1) * (tall ? 0.04 : 0.065) : 0
      bend = [0, 1, 2].map((d) => (((seed * 13 + d * 7) % 9) / 8 - 0.5) * 0.13)
      u.uSeed.value = seed
      u.uDado.value = [1.3, 1.95, 1.3, 1.3, 0.9, 1.1, 1.3, 1.5, 1.15, 1.3][v]
      u.uRot.value = [0.3, 0.38, 0.42, 0.42, 0.5, 0.3, 0.25, 0.34, 0.2, 0.4][v] + rot
      u.uInv.value = v === 3 ? 1 : 0
      u.uFlood.value = v === 2 ? 1 : 0
      u.uPageT.value = v === PAGE ? 1 : 0
      u.uShaft.value = [1, 0.12, 0.1, 0.06, 0.05, 1.5, 0.3, 0.25, 0.3, 0.2][v]
      u.uGlowI.value = [0.35, 0.5, 0.4, 0.7, 0.12, 0.6, 0.6, 0.5, 0.7, 0.55][v]
      build()
      const far = [-3.2, -5.4, -2.2]
      u.uGlow.value.forEach((g, i) => g.set((i - 1) * sp, v === 3 ? 0.25 : DH - 0.2, far[(i + seed) % 3]))
    },
    rust(seed: number, eaten: number[]) {
      doors.forEach((d, i) => {
        const h = holes(seed, i, eaten[i])
        d.own.uHo.value.forEach((v, k) => v.set(...(h[k] ?? [0, 0, 0.001])))
        d.own.uN.value = eaten[i]
        d.own.uKey.value = (seed % 23) + i * 5.7
        d.hinge.rotation.y = 0
      })
    },
    /** His hands, more of them the nearer he is, on the side he is on. */
    prints(near: number, side: number, behind: number) {
      const half = u.uW.value
      const b = (behind - 1) * sp
      const spots = [
        [1, b - 0.2, 0.86, 0.035, 0, -0.3], [1, b + 0.17, 0.62, 0.035, 0, 0.35],
        [2, side * (half - (tall ? 0.16 : 0.5)), 1.75, 0.024, 0, 0.2], [2, side * (half - (tall ? 0.2 : 1.05)), 2.6, 0.024, 0, -0.5],
        [3, side * (half - 0.01), 1.9, 1.4, 1, 0.1], [3, side * (half - 0.01), 1.3, 2.4, 1, -0.4], [3, side * (half - 0.01), 2.5, 2.2, 1, 0.5],
        [4, side * (half - 0.01), 1.7, 3.3, 1, 0], [4, side * (half - 0.01), 2.4, 3.8, 1, 0.3],
      ]
      hands.forEach((m, i) => {
        const [at, x_, y, z, wall, tilt] = spots[i]
        m.position.set(x_, y, z)
        m.rotation.set(0, wall ? (-side * Math.PI) / 2 : 0, 0)
        m.rotateZ(tilt * 0.5)
        m.material.uniforms.uOn.value = near >= at ? 1 : 0
      })
    },
    /** The two on his door go with the door when it opens. */
    open: () => hands.slice(0, 2).forEach((m) => (m.material.uniforms.uOn.value = 0)),
    /** Half of what can be seen across the room, that far from the doors, from where the visitor stops. */
    span: (z: number) => (7 - z) * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect,
    render(aim: { x: number; y: number }) {
      u.uLamp.value.copy(cam.position).add(dir.set(0.2, -0.25, 0))
      dir.set(aim.x, aim.y, 0).sub(u.uLamp.value).normalize()
      u.uDir.value.copy(dir)
      gl.render(scene, cam)
    },
    end() {
      shell.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose())
      scene.traverse((o) => o instanceof THREE.Mesh && (o.material as THREE.Material).dispose())
      room.dispose()
      props.dispose()
      gl.dispose()
      gl.forceContextLoss()
    },
  }
}

const ease = (t: number) => t * t * (3 - 2 * t)
/** The visitor's radio, small, beside what it says. */
const SET = '<svg class="ob-set" viewBox="0 0 26 40" aria-hidden="true"><path d="M20 13V1" stroke="#e8a75c" stroke-width="3" stroke-linecap="round"/><rect x="2" y="11" width="22" height="28" rx="4" fill="#e8a75c"/><path d="M7 18h12M7 22h12M7 26h12" stroke="#17251d" stroke-width="2.200" stroke-linecap="round"/><circle cx="9" cy="33" r="2.600" fill="#17251d"/><circle class="ob-led" cx="18" cy="33" r="2.200" fill="#c5301f"/></svg>'
const bulb = '<svg viewBox="0 0 60 190" aria-hidden="true"><path d="M30 0v112" stroke="#0c100d" stroke-width="4"/><path d="M21 108h18v20H21z" fill="#26241d"/><path class="ob-gs" d="M22 127h16c1 10 17 15 17 33a25 25 0 0 1-50 0c0-18 16-23 17-33z"/><path class="ob-fi" d="M26 129l-5 28 5-7 4 8 4-8 5 7-5-28"/><path class="ob-sh" d="M13 164q-1-11 8-18"/></svg>'
/** Opens the place over the page. `done` says how they came back: by the button, let go, or kept a while. */
export function openBelow(ctx: PageCtx, host: HTMLElement, st: Below, on: { done: (how: How) => void }): () => void {
  const { L, reduced } = ctx
  const s = T[L]
  const el = document.createElement('div')
  el.className = 'ob'
  el.setAttribute('role', 'dialog')
  el.setAttribute('aria-modal', 'true')
  el.setAttribute('aria-label', s.label)
  el.innerHTML = `<canvas role="img" aria-label="${s.aria}"></canvas>
    <div class="ob-b">${[0, 1].map((i) => `<button type="button" data-l="${i}">${bulb}</button>`).join('')}</div>
    <div class="ob-hud"><p class="ob-l" role="status"></p>
      <div class="ob-d">${s.doors.map((d, i) => `<button type="button" data-d="${i}"><b aria-hidden="true"></b><span>${d}</span></button>`).join('')}</div>
      <button type="button" class="ob-x">${s.leave}</button></div><div class="ob-k" role="status"></div>`
  host.append(el)
  const $ = <E extends HTMLElement>(q: string) => el.querySelector<E>(q)!
  const hud = $('.ob-hud')
  const cv = $<HTMLCanvasElement>('canvas')
  const bulbs = [...el.querySelectorAll<HTMLButtonElement>('.ob-b button')]
  const black = $('.ob-k')
  let w: ReturnType<typeof world> | null = null
  try {
    w = world(cv, s.wall)
  } catch {
    el.classList.add('is-flat')
  }
  let busy = false
  let over = false
  let leaving: How = 'left'
  let cutIn = 1
  let idle = 0
  let side = 1
  let behind = 0
  let out = 0
  /** The light is on him: he is going into the wall. */
  let sink = 0
  let raf = 0
  let last = performance.now()
  let walk: { t: number; dur: number; from: THREE.Vector3; to: THREE.Vector3; fade: [number, number]; door?: number; end: () => void } | null = null
  const aim = { x: 0, y: 1.6, tx: 0, ty: 1.6, own: 0 }
  const timers: number[] = []
  const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
  const words = (i: number) => `${s.doors[i]}: ${doorWords(st.eaten[i], L)}`
  /** `doors` also reads the three doors out loud, for whoever cannot see them. */
  const say = (a: string, doors = false, alone = false) => {
    const where = alone ? '' : st.near || !a ? s.at[Math.min(4, st.near)].replace('{s}', s.side[behind]) : ''
    const hint = st.near === 2 && st.lamps.length ? s.hint : ''
    const l = $('.ob-l')
    l.textContent = [a, where, hint].filter(Boolean).join(' ')
    if (doors) {
      const more = document.createElement('span')
      more.className = 'sr-only'
      more.textContent = ` ${[0, 1, 2].map(words).join('. ')}.`
      l.append(more)
    }
  }
  // ---- what this room sounds like
  let air: Layer | null = null
  let heard = -1
  let farT = 0
  const tune = () => {
    if (heard === st.kind) return
    heard = st.kind
    air?.stop(1.6)
    const [name, vol, rate] = KINDS[st.kind].air
    air = loop(name, vol, { rate })
    farT = 3 + Math.random() * 3
  }
  /** Something of this room, a long way off. */
  const farOff = () => {
    farT = 7 + Math.random() * 6
    const f = KINDS[st.kind].far
    if (!f) return
    const pan = Math.random() * 1.6 - 0.8
    for (let i = 0; i < (f[3] ?? 1); i++) sfx(f[0], { vol: f[1], rate: f[2], at: i * 0.62, pan: pan * (1 - i * 0.3) })
  }
  // ---- the radio: it takes the line on the screen, and nothing moves while it talks
  let onAir: Line | null = null
  let airing = false
  let airT = 0
  const hangUp = () => {
    clearTimeout(airT)
    onAir?.stop()
    onAir = null
    airing = false
    el.classList.remove('is-radio')
  }
  const call = (c: Call | undefined, wait: number) => {
    if (!c || st.aired.includes(c)) return
    clearTimeout(airT)
    airT = window.setTimeout(async () => {
      if (busy || over || menuOpen()) return
      st.aired.push(c)
      airing = true
      const words = CALLS[c][L === 'en' ? 0 : 1]
      const l = $('.ob-l')
      l.innerHTML = `${SET}<span class="sr-only">${s.radio}: </span><span></span>`
      l.lastElementChild!.textContent = `“${words}”`
      el.classList.add('is-radio')
      for (const at of [0, 0.16, 0.42]) hush({ f: 2700, to: 1500, q: 0.7, dur: 0.22, vol: 0.09, at })
      cap({ en: T.en.hiss, 'pt-BR': T['pt-BR'].hiss })
      const id = airT
      const v = await voice(`106.${c}`, { through: 'radio', vol: 0.9 })
      if (airT !== id || !airing) return v.stop()
      onAir = v
      airT = window.setTimeout(() => {
        hangUp()
        hush({ f: 1900, to: 900, q: 0.8, dur: 0.16, vol: 0.07 })
        if (!busy && !over) say('', true)
      }, v.on ? v.seconds * 1000 + 900 : 2600 + words.length * 65)
    }, wait)
  }
  const lamps = () => {
    bulbs.forEach((b, i) => {
      const dead = !st.lamps.includes(i)
      b.classList.toggle('is-out', dead)
      b.toggleAttribute('aria-disabled', dead)
      b.setAttribute('aria-label', dead ? s.dead : s.lamp)
    })
    el.classList.toggle('is-near', st.near >= 2)
  }
  const place = () => {
    el.classList.toggle('is-near', st.near >= 2)
    // behind a door he has used: never the clean one
    if (behind === st.right) behind = [0, 1, 2].filter((i) => i !== st.right)[st.seed % 2]
    if (!w) return
    const h = w.him
    h.visible = st.near > 0
    const half = w.u.uW.value
    const t = w.tall
    const spot = ([[0, 0], [((behind - 1) * w.sp * 7.6) / 7, -0.6], [side * (t ? half - 0.28 : w.sp + 1.25), 0.04], [side * (half - (t ? 0.3 : 0.55)), t ? 1.1 : 1.7], [side * (t ? 1.06 : 2.05), t ? 3.6 : 4.1]] as const)[Math.min(4, st.near)]
    // whole, and never half outside the picture
    const x = st.near > 1 ? Math.sign(spot[0]) * Math.min(Math.abs(spot[0]), w.span(spot[1]) - 0.54) : spot[0]
    // where the corridor is upside down, he walks on what is the floor for him
    const over = st.kind === 3 && st.near > 1
    h.position.set(x, over ? H - 1 : 1, spot[1])
    h.scale.set(side, over ? -1 : 1, 1)
    h.rotation.y = st.near > 2 ? -side * 0.3 : 0
    w.mu.uWall.value = st.near === 2 ? 1 : 0
    w.prints(st.near, side, behind)
    // Nothing jumps: he is always there already, or arriving out of the wall over three seconds.
    out = reduced ? 1 : 0
  }
  const nearer = (why: string, doors = false) => {
    st.near++
    idle = 0
    if (st.near >= 5) return finish('kept')
    // he never stands in front of the clean door
    side = st.right === 0 ? 1 : st.right === 2 ? -1 : Math.random() < 0.5 ? -1 : 1
    place()
    say(why, doors)
    hush({ f: 180, to: 90, q: 3, dur: 1.7, vol: 0.12 + st.near * 0.05, attack: 0.5, pan: side * 0.6 })
    note({ f: 55, to: 41, dur: 2.4, vol: 0.05 + st.near * 0.02, type: 'triangle', attack: 0.7 })
    cap({ en: 'something wet moves over the wall', 'pt-BR': 'algo molhado se arrasta pela parede' }, side * 0.7)
  }
  /** Draws the corridor they are standing in. */
  const show = () => {
    const worse = Math.max(0, st.eaten.reduce((a, b) => a + b, 0) - ROOMS[st.i].reduce((a, b) => a + b, 0))
    tune()
    w?.set(st.kind, st.seed, Math.min(0.2, worse * 0.03))
    w?.rust(st.seed, st.eaten)
    if (w) w.cut.material.uniforms.uOn.value = st.read ? 1 : 0
    if (w) w.u.uClock.value = st.read ? 0 : 1
    el.querySelectorAll<HTMLElement>('[data-d]').forEach((e, i) => {
      e.setAttribute('aria-label', words(i))
      if (!w) e.querySelector('b')!.innerHTML = flatDoor(holes(st.seed, i, st.eaten[i]))
    })
    idle = 0
    lamps()
    place()
  }
  const next = () => {
    st.seed++
    st.kind = st.i ? (st.i === ROOMS.length - 1 ? PAGE : (st.bag.pop() ?? HALL)) : HALL
    const was = st.right
    // the way on is not in the same place three times running
    st.right = Math.floor(Math.random() * 3)
    if (st.right === was && st.i) st.right = (was + 1 + Math.floor(Math.random() * 2)) % 3
    const [good, mid, bad] = ROOMS[st.i]
    const flip = Math.random() < 0.5
    st.eaten = [0, 1, 2].map((i) => (i === st.right ? good : ((i - st.right + 3) % 3 === 1) === flip ? mid : bad))
  }
  /** The same corridor again: everything has had longer to rust, and the door they used most of all. */
  const again = (d: number) => {
    st.eaten = st.eaten.map((n, i) => (i === st.right ? n : Math.min(MOST, n + (i === d ? 2 : 1))))
  }
  const help = stuck(() => {
    if (st.read) return
    st.read = true
    cutIn = reduced ? 1 : 0
    if (w) w.cut.material.uniforms.uOn.value = cutIn
    // the writing needs the wall: the clock over the doors is not there any more
    if (w) w.u.uClock.value = 1 - cutIn
    for (let i = 0; i < 4; i++) hush({ f: 3400, to: 2100, q: 5, dur: 0.16, vol: 0.08, at: i * 0.24 })
    cap({ en: 'something scratches the plaster', 'pt-BR': 'algo arranha o reboco' })
    $('.ob-l').textContent = s.found
  }, { after: 12, when: () => !busy && !over && !airing && !st.read && !menuOpen() })
  const go = (d: number) => {
    if (busy || over) return
    hangUp()
    busy = true
    const ok = d === st.right
    const k = KINDS[st.kind]
    for (let i = 0; i < 4; i++) sfx(k.step[0], { vol: k.step[1] * (1 - i * 0.14), at: i * 0.36, pan: (d - 1) * 0.12 * i })
    // the more it is eaten, the lower it groans
    sfx(k.door, { vol: 0.3, rate: 1 - st.eaten[d] * 0.035, at: 0.62, pan: (d - 1) * 0.5 })
    const arrive = () => {
      if (ok) st.i++
      if (st.i >= ROOMS.length) return finish('out')
      note({ f: ok ? 196 : 73, to: ok ? 196 : 58, dur: 1.4, vol: ok ? 0.05 : 0.09, type: 'triangle', attack: 0.05 })
      if (w) w.cam.position.set(0, 1.62, 8.1)
      if (ok) {
        next()
        show()
        const k = KINDS[st.kind]
        say(k.says[L === 'en' ? 0 : 1] || s.right, true)
        cap({ en: k.hear[0], 'pt-BR': k.hear[1] })
        help.ok()
      } else {
        again(d)
        behind = d
        show()
        nearer(s.wrong, true)
      }
      if (over) return
      const free = () => {
        busy = false
        if (!ok) help.miss()
        else call(AT[st.i], 3600)
      }
      if (reduced || !w) return free()
      walk = { t: 0, dur: 0.9, from: w.cam.position.clone(), to: new THREE.Vector3(0, 1.62, 7), fade: [0, 1], end: free }
    }
    if (reduced || !w) return arrive()
    if (d === behind) w.open()
    aim.own = 0
    aim.tx = (d - 1) * w.sp
    walk = { t: 0, dur: 1.6, from: w.cam.position.clone(), to: new THREE.Vector3((d - 1) * w.sp, 1.62, 0.5), fade: [1, 0], door: d, end: arrive }
  }
  const light = (i = st.lamps[0]) => {
    if (busy || over) return
    if (!st.lamps.length) return say(s.none)
    if (!st.lamps.includes(i)) return
    const b = bulbs[i]
    st.lamps = st.lamps.filter((l) => l !== i)
    const had = st.near
    hangUp()
    sink = had && !reduced ? 1 : 0
    st.near = Math.max(0, st.near - 2)
    idle = 0
    b.classList.add('is-lit')
    sfx('botao', { vol: 0.3 })
    note({ f: 120, dur: 1.6, vol: 0.04, type: 'sawtooth' })
    cap({ en: 'a bulb buzzes and burns out', 'pt-BR': 'uma lâmpada zune e queima' })
    // calm mode: the same light, without the burst
    if (w) w.u.uFlash.value = reduced ? 0.35 : 1.1
    if (had) hush({ f: 260, to: 90, q: 3, dur: 0.9, vol: 0.16, attack: 0.05, pan: side * 0.6 })
    later(700, () => {
      b.classList.remove('is-lit')
      lamps()
      // into one wall, out of another
      sink = 0
      if (st.right === 1) side = -side
      if (st.near === 1) behind = [0, 1, 2].filter((i) => i !== st.right && i !== behind)[0]
      place()
      if (busy || over) return
      say(had ? (st.near === 2 ? s.back : s.gone) : '', false, st.near === 2)
      if (had) call('bait', 3200)
    })
  }
  /** Nobody finds the way out of here. Either way it is his hand that opens. */
  const finish = (how: 'out' | 'kept') => {
    if (over) return
    hangUp()
    over = busy = true
    leaving = how
    help.stop()
    hud.inert = $('.ob-b').inert = true
    rust()
    if (how === 'out') record('scp-106', Math.max(1, Math.round(st.secs)), 'best', 'low')
    note(how === 'out' ? { f: 98, to: 92, dur: 4, vol: 0.07, type: 'triangle', attack: 1 } : { f: 48, to: 36, dur: 4, vol: 0.12, type: 'triangle', attack: 0.8 })
    const tell = () => {
      el.classList.add('is-dark')
      const lines = s[how]
      lines.forEach((t, i) => later(300 + i * 2300, () => {
        const p = document.createElement('p')
        p.textContent = t
        black.append(p)
        if (how === 'kept' || i) hush({ f: 140, to: 70, q: 2, dur: 1.4, vol: 0.12, attack: 0.4 })
      }))
      later(300 + lines.length * 2300 + 500, () => close(how))
    }
    if (w && !reduced && how === 'kept') walk = { t: 0, dur: 1.8, from: w.cam.position.clone(), to: w.cam.position.clone(), fade: [1, 0], end: tell }
    else tell()
  }

  const menuOpen = () => !!document.querySelector('.mn-b[aria-expanded="true"]')
  const fit = () => {
    w?.size(innerWidth > 900 ? hud.offsetHeight * 0.7 : hud.offsetHeight)
    if (w) place()
  }
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (!over && !document.hidden && !menuOpen()) {
      st.secs += dt
      if (!busy && !airing) idle += dt
      if ((farT -= dt) < 0) farOff()
      if (w && !reduced) w.u.uT.value += dt
      // in calm mode nothing hurries you: he moves only when you do
      if (idle > 22 && !reduced && !busy) nearer(s.idle)
    }
    if (!w || (document.hidden && !walk) || el.classList.contains('is-dark')) return
    if (walk) {
      const k = walk
      k.t = Math.min(1, k.t + dt / k.dur)
      w.cam.position.lerpVectors(k.from, k.to, ease(k.t))
      w.cam.position.y = 1.62 + Math.abs(Math.sin(k.t * k.dur * 8.5)) * 0.035
      if (k.door !== undefined) w.doors[k.door].hinge.rotation.y = ease(Math.max(0, Math.min(1, (k.t - 0.3) / 0.6))) * 1.5
      w.u.uFade.value = k.fade[0] > k.fade[1] ? 1 - Math.max(0, (k.t - 0.6) / 0.4) : k.t
      if (k.t >= 1) {
        walk = null
        k.end()
      }
    }
    if (st.read && cutIn < 1) {
      cutIn = Math.min(1, cutIn + dt / 1.6)
      w.cut.material.uniforms.uOn.value = cutIn
      w.u.uClock.value = 1 - cutIn
    }
    w.u.uFlash.value *= Math.pow(0.12, dt)
    if (w.u.uFlash.value < 0.01) w.u.uFlash.value = 0
    out = sink ? Math.max(0, out - dt / 0.55) : Math.min(1, out + dt / 3)
    w.mu.uOut.value = st.near === 2 ? out * 0.86 : out
    // left alone, the lamp looks from door to door by itself
    if (!aim.own && !walk && !reduced) aim.tx = Math.sin(now / 1500) * w.sp * 1.1
    aim.own = Math.max(0, aim.own - dt)
    aim.x += (aim.tx - aim.x) * Math.min(1, dt * 6)
    aim.y += ((aim.own ? aim.ty : 1.5) - aim.y) * Math.min(1, dt * 6)
    w.u.uCone.value = reduced ? 0.55 : 0.88
    w.render(aim)
  }
  const spot = (e: { clientX: number; clientY: number }) => {
    const v = new THREE.Vector3((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, 0.5).unproject(w!.cam).sub(w!.cam.position)
    const k = -w!.cam.position.z / v.z
    return { x: w!.cam.position.x + v.x * k, y: w!.cam.position.y + v.y * k }
  }
  const hit = (e: MouseEvent) => {
    if (!w || busy) return -1
    const p = spot(e)
    const d = Math.round(p.x / w.sp) + 1
    return d >= 0 && d < 3 && Math.abs(p.x - (d - 1) * w.sp) < 0.62 && p.y > -0.2 && p.y < 2.35 ? d : -1
  }
  const move = (e: PointerEvent) => {
    if (!w) return
    const p = spot(e)
    aim.tx = Math.max(-5, Math.min(5, p.x))
    aim.ty = Math.max(0, Math.min(3.4, p.y))
    aim.own = e.pointerType === 'mouse' ? 4 : 2
    cv.style.cursor = hit(e) >= 0 ? 'pointer' : ''
  }
  const close = (how: How) => {
    end()
    on.done(how)
  }
  const key = (e: KeyboardEvent) => {
    // the menu above is still in reach: its keys are its own
    if (e.defaultPrevented || menuOpen() || document.querySelector('dialog[open]') || (e.target as HTMLElement | null)?.closest?.('input, textarea, select')) return
    if (e.key === 'Escape') return close(leaving)
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if ('123'.includes(e.key)) go(Number(e.key) - 1)
    if (e.key.toLowerCase() === 'l') light()
  }
  el.addEventListener('pointermove', move)
  cv.addEventListener('click', (e) => {
    const d = hit(e)
    if (d >= 0) go(d)
  })
  el.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('button')
    if (t?.dataset.d) go(Number(t.dataset.d))
    if (t?.dataset.l) light(Number(t.dataset.l))
    if (t?.classList.contains('ob-x')) close('left')
  })
  window.addEventListener('keydown', key)
  window.addEventListener('resize', fit)
  const quiet = bed((c, o) => {
    // under every room, the same low chord, slightly out. What each room adds is in KINDS
    const nodes: AudioScheduledSourceNode[] = []
    for (const [f, v] of [[41.2, 0.06], [61.9, 0.024], [87.6, 0.01]]) {
      const a = c.createOscillator()
      const g = c.createGain()
      a.type = 'triangle'
      a.frequency.value = f
      g.gain.value = v
      a.connect(g).connect(o)
      a.start()
      nodes.push(a)
    }
    return { nodes }
  })
  let ended = false
  const end = () => {
    if (ended) return
    ended = true
    hangUp()
    cancelAnimationFrame(raf)
    timers.forEach(clearTimeout)
    help.stop()
    window.removeEventListener('keydown', key)
    window.removeEventListener('resize', fit)
    quiet()
    air?.stop(0.8)
    w?.end()
    el.remove()
  }
  const first = !st.eaten.length
  if (first) next()
  fit()
  if (w) w.cam.position.set(0, 1.62, 7)
  show()
  say(first ? s.start : '', true)
  raf = requestAnimationFrame(frame)
  $('[data-d="1"]').focus({ preventScroll: true })
  if (import.meta.env.DEV) (window as unknown as { __106: unknown }).__106 = { st, near: (n: number) => ((st.near = n), place(), say('')), idle: () => (idle = 99), call: (c: Call) => call(c, 0), kind: (k: number) => ((st.kind = k), show(), say(KINDS[k].says[L === 'en' ? 0 : 1] || s.right)) }
  return end
}
