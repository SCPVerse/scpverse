// Behind five of the doors: an auction house, a toy box, a nave, something alive and a gallery.
import { gsap } from 'gsap'
import { esc } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { cap } from '../../ui/captions'
import { tr } from '../../ui/room'
import { hush, note } from '../../audio/sound'
import { galleryUrl, insignias } from '../../data/insignias'
import { card, credit, el, els, href, lab, loop, part, rnd, type World } from './kit'

const S = (d: string, w = 3, f = 'none') => `<path d="${d}" fill="${f}" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`

/* ------------------------------------------------------------------ Marshall, Carter & Dark */
const PLATES: Record<string, string> = {
  1660: S('M60 104H120M72 104Q76 88 88 84M110 104Q104 88 92 84') + S('M92 84Q40 78 46 44Q54 8 96 12Q134 18 130 54Q124 84 94 82Q70 78 72 56Q76 36 96 38Q112 42 108 56Q102 66 94 58') + S('M50 38L76 48M66 20L82 42M98 12L98 38M124 28L106 44M130 56L108 56M114 74L102 62', 2) + S('M20 30L34 36M16 56L34 56M150 22L138 32M160 52L142 54', 2),
  374: S('M52 112V8H128V112M40 112H140M52 16H128') + S('M60 28H120V46L60 64Z', 3, '#e9d9bd') + S('M52 84H128V100H52Z') + S('M90 84A9 9 0 0 1 90 100A9 9 0 0 1 90 84') + S('M90 28V16M68 34L74 34M68 42L76 42', 2),
  753: S('M112 62A22 18 0 1 1 112 61Z', 3, '#e9d9bd') + S('M70 54L44 34L30 54M70 66L40 66L26 86M76 76L54 92L46 110M110 54L136 34L150 54M110 66L140 66L154 86M104 76L126 92L134 110') + S('M82 56H84M96 56H98', 6) + S('M22 100Q60 88 88 104T158 98', 5),
  3934: S('M22 88Q30 60 60 62Q92 60 100 74Q110 66 108 40Q106 16 128 14Q148 16 146 28Q134 34 126 32Q130 58 122 80Q116 98 92 98H44Q28 98 22 88Z', 3, '#e9d9bd') + S('M132 22H134', 5) + S('M8 104Q24 96 40 104T72 104T104 104T136 104T168 104', 2.5) + S('M58 98L50 112M94 98L104 112'),
  1156: S('M54 112Q48 78 70 58Q74 36 88 28L92 12L102 26Q120 34 128 54L146 76Q148 88 136 88L118 82Q106 82 110 96L118 112Z', 3, '#e9d9bd') + S('M110 48H112', 6) + S('M70 58Q56 60 52 74M80 40Q62 42 60 54M88 28Q74 28 72 38', 2.5) + S('M70 20L118 30M80 22L83 6L111 12L108 28M136 80L138 80', 3),
}
export const mcd: World = (box, g, l, end) => {
  const pt = l === 'pt-BR'
  const calm = reducedMotion()
  const LOTS: [string, string, number, string, string][] = pt
    ? [['Um milhão de libras', 'moeda', 1, 'O senhor é muito generoso. O papel quase não pesa.', '#c9973a'], ['A casa da sua avó', 'casa', 2, 'Com os móveis? Então pesa um pouco mais.', '#8c5a3a'], ['O cheiro de chuva', 'gota', 3, 'Vai continuar chovendo, claro. Só que sem ele.', '#4d7c8a'], ['Seu sobrenome', 'nome', 3, 'Muito bem conservado. Temos um cliente que não tem nenhum.', '#f2e6cc'], ['Um ano da sua vida', 'tempo', 4, 'Podemos escolher qual?', '#7d2f45'], ['Uma lembrança feliz', 'balao', 5, 'Ah. Sim. Isso pesa.', '#d3622f']]
    : [['A million pounds', 'moeda', 1, 'Very generous. Paper weighs almost nothing here.', '#c9973a'], ['Your grandmother’s house', 'casa', 2, 'With the furniture? Then it weighs a little more.', '#8c5a3a'], ['The smell of rain', 'gota', 3, 'It will go on raining, of course. Without that.', '#4d7c8a'], ['Your surname', 'nome', 3, 'Very well kept. We have a client who has none.', '#f2e6cc'], ['A year of your life', 'tempo', 4, 'May we choose which one?', '#7d2f45'], ['A happy memory', 'balao', 5, 'Ah. Yes. That has weight.', '#d3622f']]
  const ICON: Record<string, string> = { moeda: '<path d="M-20 0V-24H20V0Z"/><path d="M-20 -8H20M-20 -16H20" stroke="#5a3a08" stroke-width="2"/>', casa: '<path d="M-22 0V-22L0 -40L22 -22V0Z"/><path d="M-6 0V-14H6V0Z" fill="#2a0d18"/>', gota: '<path d="M0 -44Q20 -18 16 -10Q10 0 0 0T-16 -10Q-20 -18 0 -44Z"/>', nome: '<path d="M-28 0V-22H28V0Z"/><path d="M-18 -11Q-12 -20 -8 -11T2 -11T12 -11T20 -12" stroke="#2a0d18" stroke-width="2.500" fill="none"/>', tempo: '<path d="M-16 0H16V-6L3 -20L16 -34V-40H-16V-34L-3 -20L-16 -6Z"/>', balao: '<path d="M0 -14Q-24 -22 -20 -42Q-12 -60 0 -60T20 -42Q24 -22 0 -14ZM-4 -8L0 -14L4 -8Z"/><path d="M0 -8Q6 -4 0 0" stroke="#f2e6cc" stroke-width="2" fill="none"/>' }
  const need = 9
  box.innerHTML = `<div class="mc"><header><p class="mc-e">${pt ? 'Catálogo da estação' : 'This season’s catalogue'}</p><h1>Marshall, Carter <span>&amp;</span> Dark</h1><p class="mc-l">${pt ? 'Londres. Só com hora marcada.' : 'London. By appointment only.'}</p></header>
    <div class="mc-b"><div class="mc-p">${part(g, 'want', l, 'mc-w')}${part(g, 'found', l)}${part(g, 'spot', l)}<section class="mc-g"><h2>${pt ? 'Condições de venda' : 'Conditions of sale'}</h2><ul>${(pt ? ['Não aceitamos devolução.', 'Não aceitamos perguntas.', 'Aceitamos a escritura.', 'O comprador garante que nunca nos viu.'] : ['No returns.', 'No questions.', 'Deeds are accepted.', 'The buyer has never met us.']).map((x) => `<li>${x}</li>`).join('')}</ul></section></div>
      <div class="mc-p mc-q"><h2>${lab(l).start}</h2><ul>${g.files.map((f) => card(f, l, `<svg viewBox="0 -10 180 126" aria-hidden="true">${PLATES[f.id]}</svg>`)).join('')}</ul></div></div>
    <section class="mc-s"><div class="mc-t"><h2>${pt ? 'Compre a caixa' : 'Buy the box'}</h2><p>${pt ? 'Ninguém diz o que há dentro. Ponha coisas na balança até o prato descer.' : 'Nobody will say what is in it. Put things on the scale until your side goes down.'}</p>
        <div class="mc-o" role="group">${LOTS.map((x, i) => `<button type="button" aria-pressed="false" data-i="${i}">${x[0]}</button>`).join('')}</div><p class="mc-a" role="status">${pt ? 'O atendente espera.' : 'The clerk waits.'}</p></div>
      <svg class="mc-v" viewBox="0 0 600 420" role="img" aria-label="${pt ? 'Balança de latão com uma caixa fechada no prato da esquerda' : 'Brass scale with a closed box on the left pan'}"><ellipse cx="300" cy="396" rx="250" ry="18" fill="#1d0710"/><path d="M288 396V70H312V396ZM210 396Q300 340 390 396Z" fill="#c9973a"/><path d="M288 396V70H295V396Z" fill="#f0cf86"/><circle cx="300" cy="64" r="20" fill="#f0cf86"/>
        <g class="mc-beam"><path d="M70 80Q180 48 300 66Q420 48 530 80L530 90Q420 64 300 84Q180 64 70 90Z" fill="#e6b657"/><circle cx="74" cy="84" r="9" fill="#f0cf86"/><circle cx="526" cy="84" r="9" fill="#f0cf86"/></g>
        <g class="mc-pan mc-pl"><path d="M0 0L-62 170M0 0L62 170" stroke="#e6b657" stroke-width="3"/><g class="mc-box"><path d="M-40 168V112H40V168Z" fill="#5b1a35"/><path d="M-40 134H40" stroke="#e6b657" stroke-width="5"/><path class="mc-lid" d="M-46 112V96H46V112Z" fill="#7d2f45" stroke="#e6b657" stroke-width="3"/><circle cx="0" cy="134" r="8" fill="#e6b657"/></g><path d="M-78 168H78Q60 200 0 200T-78 168Z" fill="#c9973a"/><path d="M-78 168H78L74 176H-74Z" fill="#f0cf86"/></g>
        <g class="mc-pan mc-pr"><path d="M0 0L-62 170M0 0L62 170" stroke="#e6b657" stroke-width="3"/><g class="mc-it"></g><path d="M-78 168H78Q60 200 0 200T-78 168Z" fill="#c9973a"/><path d="M-78 168H78L74 176H-74Z" fill="#f0cf86"/></g></svg></section></div>`
  const on = new Set<number>()
  const beam = el<SVGGElement>(box, '.mc-beam')
  const [pl, pr] = els<SVGGElement>(box, '.mc-pan')
  const say = el(box, '.mc-a')
  const st = { a: -15 }
  const draw = () => {
    const r = (st.a * Math.PI) / 180
    beam.setAttribute('transform', `rotate(${st.a} 300 74)`)
    const at = (dx: number) => [300 + dx * Math.cos(r) - 10 * Math.sin(r), 74 + dx * Math.sin(r) + 10 * Math.cos(r)]
    pl.setAttribute('transform', `translate(${at(-226).join(' ')})`)
    pr.setAttribute('transform', `translate(${at(226).join(' ')})`)
  }
  draw()
  let sold = false
  els<HTMLButtonElement>(box, '.mc-o button').forEach((b, i) => b.addEventListener('click', () => {
    if (sold) return
    const add = !on.has(i)
    add ? on.add(i) : on.delete(i)
    b.setAttribute('aria-pressed', String(add))
    const sum = [...on].reduce((a, k) => a + LOTS[k][2], 0)
    const spots = [[-44, 168], [6, 168], [50, 168], [-22, 122], [28, 122], [2, 78]]
    el(box, '.mc-it').innerHTML = [...on].map((k, n) => `<g transform="translate(${spots[n].join(' ')}) scale(0.86)" fill="${LOTS[k][4]}">${ICON[LOTS[k][1]]}</g>`).join('')
    say.textContent = add ? LOTS[i][3] : pt ? 'Como quiser. Devolvido, quase igual.' : 'As you wish. Returned, almost the same.'
    note({ f: add ? 1500 : 1100, to: 900, type: 'triangle', dur: 0.4, vol: 0.05, pan: 0.4 })
    const won = sum >= need
    gsap.to(st, { a: Math.max(-15, Math.min(13, (sum - need) * 1.7 + (won ? 5 : 0))), duration: calm ? 0 : 1.5, ease: 'elastic.out(1, 0.35)', onUpdate: draw, overwrite: true, onComplete: () => {
      if (!won || sold) return
      sold = true
      els<HTMLButtonElement>(box, '.mc-o button').forEach((x) => (x.disabled = true))
      gsap.to(el(box, '.mc-lid'), { rotation: -38, y: -18, transformOrigin: '0% 100%', duration: calm ? 0 : 0.6, ease: 'back.out(2)' })
      ;[523, 659, 784, 1046].forEach((f, k) => note({ f, dur: 0.9, vol: 0.05, at: k * 0.08 }))
      say.innerHTML = pt ? '<b>Negócio fechado.</b> Dentro da caixa está a lembrança feliz do cliente anterior. É de um aniversário. Não é o seu.' : '<b>Sold.</b> In the box there is the previous customer’s happy memory. It is a birthday. It is not yours.'
    } })
  }))
  end(() => gsap.killTweensOf(st))
}

/* ------------------------------------------------------------------ Dr. Wondertainment */
const HEADS = [
  '<rect x="58" y="22" width="104" height="92" rx="18" fill="#ff5d5d"/><path d="M110 22V4" stroke="#1c2b4a" stroke-width="7"/><circle cx="110" cy="6" r="9" fill="#ffd23f"/><circle cx="88" cy="62" r="17" fill="#fff"/><circle cx="132" cy="62" r="17" fill="#fff"/><circle cx="91" cy="63" r="7" fill="#1c2b4a"/><circle cx="129" cy="63" r="7" fill="#1c2b4a"/><path d="M80 94H140" stroke="#fff" stroke-width="10" stroke-dasharray="9 5"/>',
  '<path d="M50 70Q78 14 128 26Q166 36 172 72Q160 116 108 118Q70 114 50 70Z" fill="#ff9a2e"/><path d="M54 70L18 36Q30 72 16 104Z" fill="#ff7a1a"/><circle cx="132" cy="58" r="16" fill="#fff"/><circle cx="136" cy="59" r="7" fill="#1c2b4a"/><path d="M150 92Q134 98 126 88" stroke="#1c2b4a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M92 46Q82 72 94 98" stroke="#fff" stroke-width="7" fill="none"/>',
  '<circle cx="108" cy="66" r="50" fill="#ffd23f"/><path d="M146 58L204 66L148 88Z" fill="#ff7a1a"/><circle cx="122" cy="48" r="9" fill="#1c2b4a"/><path d="M92 18Q88 -4 110 2M104 16Q110 -8 126 4" stroke="#ffb000" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="118" cy="80" r="8" fill="#ff9a2e"/>',
  '<path d="M56 116V26L82 46H138L164 26V116Z" fill="#7a4fd0" stroke="#7a4fd0" stroke-width="8" stroke-linejoin="round"/><path d="M76 72Q86 60 96 72M124 72Q134 60 144 72" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M104 84H116L110 92Z" fill="#ffd23f"/><path d="M68 90H40M70 100L44 108M152 90H180M150 100L176 108" stroke="#1c2b4a" stroke-width="4"/>',
]
const BODIES = [
  '<path d="M60 8H160M60 30H160M60 52H160M60 74H160M60 96H160" stroke="#1d8fe0" stroke-width="13" stroke-linecap="round"/><path d="M160 8L60 30M160 30L60 52M160 52L60 74M160 74L60 96" stroke="#0f69ae" stroke-width="7"/>',
  '<rect x="44" y="8" width="132" height="88" fill="#f4364c"/><path d="M44 8L66 96L88 8L110 96L132 8L154 96L176 8" stroke="#fff" stroke-width="5" fill="none"/><rect x="38" y="0" width="144" height="16" rx="8" fill="#ffd23f"/><rect x="38" y="88" width="144" height="16" rx="8" fill="#ffd23f"/>',
  '<ellipse cx="110" cy="52" rx="74" ry="52" fill="#3fbf5a"/><ellipse cx="110" cy="60" rx="42" ry="36" fill="#c8f08a"/><path d="M40 40L10 22M180 40L210 22" stroke="#3fbf5a" stroke-width="16" stroke-linecap="round"/><circle cx="8" cy="20" r="11" fill="#ffd23f"/><circle cx="212" cy="20" r="11" fill="#ffd23f"/>',
  '<rect x="50" y="6" width="120" height="96" rx="8" fill="#ffffff"/><rect x="98" y="6" width="24" height="96" fill="#ff5da8"/><rect x="50" y="42" width="120" height="22" fill="#ff5da8"/><circle cx="110" cy="53" r="17" fill="#ffd23f"/><path d="M104 46Q110 40 116 46T110 56V60" stroke="#1c2b4a" stroke-width="5" fill="none"/>',
]
const FEET = [
  '<rect x="44" y="2" width="132" height="22" rx="8" fill="#1c2b4a"/><circle cx="66" cy="40" r="27" fill="#ffd23f"/><circle cx="154" cy="40" r="27" fill="#ffd23f"/><path d="M66 20V60M46 40H86M154 20V60M134 40H174" stroke="#ff5d5d" stroke-width="7"/><circle cx="66" cy="40" r="8" fill="#1c2b4a"/><circle cx="154" cy="40" r="8" fill="#1c2b4a"/>',
  '<path d="M84 0V46M136 0V46" stroke="#ff7a1a" stroke-width="11"/><path d="M54 66L84 44L88 66M84 44L110 62M108 66L136 44L140 66M136 44L164 62" stroke="#ff7a1a" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  '<path d="M50 0Q46 40 22 38M74 0Q74 52 52 62M98 0Q100 54 88 68M122 0Q120 54 132 68M146 0Q146 52 168 62M170 0Q174 40 198 38" stroke="#7a4fd0" stroke-width="15" fill="none" stroke-linecap="round"/>',
  '<path d="M52 0H98V34L108 46H42L52 34ZM122 0H168V34L178 46H112L122 34Z" fill="#8f9fb3"/><path class="wo-fl" d="M52 48H98L75 78ZM122 48H168L145 78Z" fill="#ff7a1a"/><path class="wo-fl" d="M62 48H88L75 64ZM132 48H158L145 64Z" fill="#ffe27a"/>',
]
const TOYS: Record<string, string> = {
  111: '<path d="M18 92Q14 74 40 74H112Q134 74 130 50Q128 26 152 26Q178 30 174 58Q170 92 136 94Z" fill="#38b36a"/><path d="M40 74Q50 48 62 70Q74 42 86 68Q98 46 108 72Z" fill="#ffd23f"/><circle cx="154" cy="48" r="8" fill="#fff"/><circle cx="156" cy="48" r="4" fill="#1c2b4a"/><path d="M146 26L140 8M162 27L168 10" stroke="#38b36a" stroke-width="6" stroke-linecap="round"/><path d="M176 62Q200 52 194 70Q210 70 192 82Q180 84 172 72Z" fill="#ff7a1a"/>',
  527: '<path d="M60 112Q60 78 96 76H112Q148 78 148 112Z" fill="#33415f"/><path d="M96 76L104 100L112 76Z" fill="#fff"/><path d="M104 80L98 86L104 106L110 86Z" fill="#f4364c"/><path d="M58 44Q84 4 124 18Q150 28 156 48Q146 74 112 78Q78 74 58 44Z" fill="#ff9a2e"/><path d="M62 44L34 22Q42 46 32 66Z" fill="#ff7a1a"/><circle cx="128" cy="38" r="9" fill="#fff"/><circle cx="130" cy="39" r="4" fill="#1c2b4a"/><path d="M148 58Q138 62 132 56" stroke="#1c2b4a" stroke-width="4" fill="none"/>',
  846: '<rect x="74" y="8" width="58" height="42" rx="8" fill="#2aa8e0"/><rect x="82" y="22" width="42" height="12" rx="6" fill="#ff5d5d"/><rect x="62" y="54" width="82" height="46" rx="8" fill="#f4364c"/><path d="M62 60L28 44V60L62 78ZM144 60L178 44V60L144 78Z" fill="#8f9fb3"/><path d="M28 44L14 52L28 60ZM178 44L192 52L178 60Z" fill="#ffd23f"/><rect x="72" y="100" width="24" height="18" fill="#33415f"/><rect x="110" y="100" width="24" height="18" fill="#33415f"/><circle cx="103" cy="77" r="12" fill="#ffd23f"/>',
  445: '<path d="M104 92L20 20L92 52Z" fill="#fff"/><path d="M104 92L188 14L112 52Z" fill="#cfe8f4"/><path d="M92 52L104 92L112 52L102 38Z" fill="#a9d3e6"/><path d="M104 92L70 116L92 74ZM104 92L150 104L116 74Z" fill="#fff"/><path d="M102 38L78 8L96 14Z" fill="#fff"/>',
}
export const won: World = (box, g, l, end) => {
  const pt = l === 'pt-BR'
  const calm = reducedMotion()
  const N = pt
    ? [['Robô', 'Peixe', 'Pato', 'Gato'], ['Mola', 'Tambor', 'Bolota', 'Surpresa'], ['de Rodinha', 'Pé de Galinha', 'de Seis Pernas', 'a\u00a0Jato']]
    : [['Robot', 'Fish', 'Duck', 'Cat'], ['Springy', 'Drummy', 'Roly', 'Surprise'], ['on Wheels', 'with Chicken Feet', 'on Six Legs', 'with Rockets']]
  const WARN = pt
    ? [['Pode discordar de você.', 'Troque a água todo dia.', 'Não ensine palavras novas depois das oito.', 'Finge que está sem corda.'], ['Não solte em lugar com teto baixo.', 'Toca sozinho às três da manhã.', 'Não é bola. Já avisamos.', 'O conteúdo muda. Não sacuda.'], ['Sabe o caminho da rua.', 'Bota um ovo por semana. Não abra.', 'Vem com cinco sapatos.', 'Só use fora de casa. Bem fora.']]
    : [['May disagree with you.', 'Change the water daily.', 'Do not teach it new words after eight.', 'Pretends to be wound down.'], ['Do not release under low ceilings.', 'Plays by itself at three in the morning.', 'It is not a ball. You were told.', 'Contents may change. Do not shake.'], ['Knows the way to the street.', 'Lays one egg a week. Do not open.', 'Comes with five shoes.', 'Outdoor use only. Far outdoors.']]
  const rows = pt ? ['Cabeça', 'Corpo', 'Pés'] : ['Head', 'Body', 'Feet']
  const at = [1, 0, 3]
  const cols = ['#ff5d5d', '#ffd23f', '#ffffff', '#ffd23f', '#ff5d5d', '#ffffff']
  box.innerHTML = `<div class="wo"><header><h1 aria-label="Dr. Wondertainment"><span aria-hidden="true">${[...'Dr. '].map((c) => (c === ' ' ? ' ' : `<i style="color:#fff">${c}</i>`)).join('')}</span><span aria-hidden="true">${[...'Wondertainment'].map((c, i) => `<i style="color:${cols[i % 6]};--r:${((i * 37) % 13) - 6}deg">${c}</i>`).join('')}</span></h1></header>
    <section class="wo-t"><div class="wo-c"><h2>${pt ? 'Monte um brinquedo' : 'Build a toy'}</h2>${rows.map((r, i) => `<div class="wo-g" role="group" aria-label="${r}"><button type="button" data-r="${i}" data-d="-1" aria-label="${pt ? 'Anterior' : 'Previous'}: ${r}">‹</button><span>${r}</span><button type="button" data-r="${i}" data-d="1" aria-label="${pt ? 'Seguinte' : 'Next'}: ${r}">›</button></div>`).join('')}<button type="button" class="wo-k"><svg viewBox="0 0 60 40" aria-hidden="true"><path d="M30 38V20" stroke="currentColor" stroke-width="8"/><circle cx="18" cy="13" r="9" fill="none" stroke="currentColor" stroke-width="7"/><circle cx="42" cy="13" r="9" fill="none" stroke="currentColor" stroke-width="7"/></svg>${pt ? 'Dar corda' : 'Wind it up'}</button></div>
      <div class="wo-p"><svg viewBox="0 -10 220 320" aria-hidden="true"><g class="wo-toy"><g class="p0"></g><g class="p1"></g><g class="p2"></g></g></svg></div>
      <div class="wo-w" role="status"><b></b><p></p></div></section>
    <div class="wo-i">${part(g, 'want', l, 'b1')}${part(g, 'found', l, 'b2')}${part(g, 'spot', l, 'b3')}</div>
    <section class="wo-f"><h2>${pt ? 'Já nas lojas (e já apreendidos)' : 'In shops now (and already seized)'}</h2><ul>${g.files.map((f) => card(f, l, `<span class="bl"><svg viewBox="0 0 210 124" aria-hidden="true">${TOYS[f.id]}</svg></span>`)).join('')}</ul></section></div>`
  const show = (r = -1, d = 0) => {
    ;[HEADS, BODIES, FEET].forEach((set, i) => {
      const n = el<SVGGElement>(box, `.p${i}`)
      n.innerHTML = `<g transform="translate(0 ${[4, 116, 216][i]})"><g class="pi">${set[at[i]]}</g></g>`
      if (i === r && !calm) gsap.fromTo(n.querySelector('.pi'), { x: d * 180, rotation: d * 20, transformOrigin: '50% 50%' }, { x: 0, rotation: 0, duration: 0.45, ease: 'back.out(1.8)' })
    })
    const [h, b, f] = at
    el(box, '.wo-w b').textContent = pt ? `${N[0][h]} ${N[1][b]} ${N[2][f]}` : `${N[1][b]} ${N[0][h]} ${N[2][f]}`
    el(box, '.wo-w p').textContent = `${pt ? 'Atenção:' : 'Warning:'} ${WARN[r < 0 ? 0 : r][at[r < 0 ? 0 : r]]}`
  }
  show()
  els<HTMLButtonElement>(box, '.wo-g button').forEach((b) => b.addEventListener('click', () => {
    const r = +b.dataset.r!
    const d = +b.dataset.d!
    at[r] = (at[r] + d + 4) % 4
    note({ f: 330 + r * 110 + at[r] * 40, to: 500 + r * 120, type: 'triangle', dur: 0.12, vol: 0.1 })
    show(r, d)
  }))
  const toy = el<SVGGElement>(box, '.wo-toy')
  let tl: gsap.core.Timeline | null = null
  el(box, '.wo-k').addEventListener('click', () => {
    for (let i = 0; i < 7; i++) note({ f: 700 + i * 60, type: 'square', dur: 0.03, vol: 0.03, at: i * 0.07 })
    ;[523, 587, 659, 523, 784, 659, 523].forEach((f, i) => note({ f, type: 'triangle', dur: 0.16, vol: 0.07, at: 0.6 + i * 0.17 }))
    cap(tr('[music box, a little out of tune]', '[caixinha de música meio desafinada]'))
    if (calm) return
    tl?.kill()
    gsap.set(toy, { clearProps: 'all' })
    const o = '110px 290px'
    tl = gsap.timeline()
    if (at[2] === 3) tl.to(toy, { y: 8, scaleY: 0.94, svgOrigin: '110 290', duration: 0.5 }).to(toy, { y: -420, scaleY: 1, duration: 0.7, ease: 'power3.in' }).set(toy, { y: -420 }).to(toy, { y: 0, duration: 0.9, ease: 'bounce.out', delay: 0.7 })
    else if (at[2] === 0) tl.to(toy, { x: 230, duration: 0.8, ease: 'power2.in' }).set(toy, { x: -230 }).to(toy, { x: 0, duration: 1.1, ease: 'power3.out' })
    else tl.to(toy, { rotation: 8, svgOrigin: '110 290', y: -14, duration: 0.17, repeat: 9, yoyo: true, ease: 'sine.inOut' }).to(toy, { rotation: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' })
    if (at[1] === 0) tl.fromTo(el(box, '.p1'), { scaleY: 0.7, svgOrigin: '110 216' }, { scaleY: 1, duration: 1, ease: 'elastic.out(1, 0.25)' }, '-=0.4')
    void o
  })
  end(() => tl?.kill())
}

/* ------------------------------------------------------------------ Church of the Broken God */
const GL = ['#d23b2f', '#e8862e', '#f3c33c', '#4fae5b', '#2aa6a8', '#2f77cf', '#6a4fc4', '#b8449a']
const sector = (r0: number, r1: number, i: number, f: string, n = 8) => {
  const a = (k: number) => ((k / n) * 360 - 90 - 180 / n) * (Math.PI / 180)
  const q = (r: number, k: number) => `${(Math.cos(a(k)) * r).toFixed(1)} ${(Math.sin(a(k)) * r).toFixed(1)}`
  return `<path d="M${q(r0, i)}L${q(r1, i)}A${r1} ${r1} 0 0 1 ${q(r1, i + 1)}L${q(r0, i + 1)}A${r0} ${r0} 0 0 0 ${q(r0, i)}Z" fill="${f}"/>`
}
const LANCET: Record<string, string> = {
  882: `<path fill="#23307a" d="M0 0H160V260H0Z"/><path fill="#2f77cf" d="M0 0H160V90L80 130L0 90Z"/><path fill="#6a4fc4" d="M0 260V170L80 130L160 170V260Z"/>${[[80, 176, 44, '#e8862e'], [44, 214, 32, '#f3c33c'], [120, 216, 34, '#d23b2f'], [104, 126, 26, '#f3c33c'], [54, 138, 22, '#c8b48a']].map(([x, y, r, f]) => `<g transform="translate(${x} ${y})"><path fill="${f}" d="${Array.from({ length: 16 }, (_, i) => { const k = (i / 16) * 6.283; const R = +r * (i % 2 ? 1 : 0.78); return `${i ? 'L' : 'M'}${(Math.cos(k) * R).toFixed(1)} ${(Math.sin(k) * R).toFixed(1)}` }).join('')}Z"/><circle r="${+r * 0.36}" fill="#23307a"/></g>`).join('')}`,
  217: '<path fill="#0f6d63" d="M0 0H160V260H0Z"/><path fill="#2aa6a8" d="M0 0H160L80 120Z"/><path fill="#4fae5b" d="M0 260L80 150L160 260Z"/><path fill="#f3c9a0" d="M56 250V150L36 96L52 90L66 122V64L80 60L82 118L92 62L106 66L104 128L124 104L134 114L112 164V250Z"/><path fill="#e8862e" d="M56 250V176H112V250Z"/><circle cx="84" cy="196" r="22" fill="#f3c33c"/><circle cx="84" cy="196" r="9" fill="#0f6d63"/><path fill="#c8b48a" d="M66 122V64L80 60L82 118ZM60 226H108V250H60Z"/>',
  2406: '<path fill="#e8862e" d="M0 0H160V200H0Z"/><circle cx="80" cy="86" r="62" fill="#f3c33c"/><path fill="#4b5a8a" d="M14 230L26 172L62 152H98L134 172L146 230Z"/><path fill="#6f80b5" d="M54 156V88Q56 58 80 56T106 88V156Q80 170 54 156Z"/><path fill="#f3c33c" d="M60 100H76V110H60ZM84 100H100V110H84Z"/><path fill="#23307a" d="M66 134H94V144H66Z"/><path fill="#6f80b5" d="M4 214V150H14V138H24V146H34V214Z"/><path fill="#b98a4b" d="M0 206Q46 188 88 208T160 200V260H0Z"/>',
  2217: '<path fill="#2b2170" d="M0 0H160V160H0Z"/><path fill="#6a4fc4" d="M0 0H70L0 90ZM160 0V110L104 0Z"/><path fill="#f3c33c" d="M92 0L52 92H80L62 176L124 74H94L118 0Z"/><path fill="#2f77cf" d="M0 160H160V190H0Z"/><path fill="#e6c98a" d="M0 190Q80 172 160 190V260H0Z"/><circle cx="66" cy="206" r="20" fill="#c8b48a"/><circle cx="66" cy="206" r="8" fill="#2b2170"/><path fill="#d23b2f" d="M96 216H140V238H96Z"/>',
}
export const cog: World = (box, g, l, end) => {
  const pt = l === 'pt-BR'
  const calm = reducedMotion()
  const R = [[34, 88], [96, 156], [164, 232]]
  const ring = (k: number) => `<g class="cg-r" data-k="${k}">${GL.map((f, i) => sector(R[k][0], R[k][1], i, f)).join('')}<path d="M0 ${-R[k][0] - 4}V${-R[k][1] + 4}" stroke="#fff6d8" stroke-width="9" stroke-linecap="round"/><circle cy="${-(R[k][0] + R[k][1]) / 2}" r="9" fill="#fff6d8"/></g>`
  const names = pt ? ['de dentro', 'do meio', 'de fora'] : ['inner', 'middle', 'outer']
  box.innerHTML = `<div class="cg"><div class="cg-n"><div class="cg-l" aria-hidden="true"></div><header><h1>${esc(g.name[l])}</h1>${part(g, 'want', l)}</header>
    <section class="cg-w"><svg viewBox="-262 -262 524 524" role="img" aria-label="${pt ? 'Vitral redondo com três anéis fora do lugar' : 'Round window with three rings out of place'}"><g fill="#8a6a3a">${Array.from({ length: 24 }, (_, i) => `<rect x="-14" y="-260" width="28" height="40" transform="rotate(${i * 15})"/>`).join('')}</g><circle r="244" fill="#8a6a3a"/><circle r="236" fill="#0b0924"/>${[2, 1, 0].map(ring).join('')}<circle r="28" fill="#f3c33c" stroke="#0b0924" stroke-width="7"/><path class="cg-h" d="M0 -15L12 8H-12Z" fill="#0b0924"/></svg>
      <div class="cg-t"><h2>${pt ? 'Conserte o vitral' : 'Mend the window'}</h2><p>${pt ? 'Gire os anéis até cada cor virar um raio inteiro.' : 'Turn the rings until every colour makes one whole ray.'}</p><div class="cg-b">${[2, 1, 0].map((k) => `<button type="button" data-k="${k}">${pt ? 'Girar o anel' : 'Turn the'} ${names[k]}${pt ? '' : ' ring'}</button>`).join('')}</div><p class="cg-s" role="status"></p></div></section></div>
    <div class="cg-i">${part(g, 'found', l)}${part(g, 'spot', l)}</div>
    <section class="cg-f"><h2>${lab(l).start}</h2><ul>${g.files.map((f) => card(f, l, `<svg viewBox="0 0 160 260" aria-hidden="true"><defs><clipPath id="lc-${f.id}"><path d="M0 260V92Q8 30 80 0Q152 30 160 92V260Z"/></clipPath></defs><g clip-path="url(#lc-${f.id})" stroke="#0b0924" stroke-width="5" stroke-linejoin="round">${LANCET[f.id]}</g><path d="M3 260V92Q11 32 80 3Q149 32 157 92V260Z" fill="none" stroke="#c8b48a" stroke-width="7"/></svg>`)).join('')}</ul></section></div>`
  const turn = [3, 6, 2]
  const deg = turn.map((t) => t * 45)
  const rings = els<SVGGElement>(box, '.cg-r')
  const by = (k: number) => rings.find((r) => +r.dataset.k! === k)!
  const say = el(box, '.cg-s')
  deg.forEach((d, k) => gsap.set(by(k), { rotation: d, svgOrigin: '0 0' }))
  let whole = false
  const status = () => {
    const ok = turn.filter((t) => t === turn[2]).length === 3 && turn[0] === 0
    const n = turn.filter((t) => t === 0).length
    say.textContent = pt ? `${n} de 3 anéis no lugar. A seta clara aponta para cima quando o anel está certo.` : `${n} of 3 rings in place. The pale hand points up when a ring is right.`
    return ok
  }
  status()
  const spin = (k: number) => {
    if (whole) return
    turn[k] = (turn[k] + 1) % 8
    deg[k] += 45
    gsap.to(by(k), { rotation: deg[k], svgOrigin: '0 0', duration: calm ? 0 : 0.7, ease: 'back.out(1.4)' })
    for (let i = 0; i < 4; i++) note({ f: 1100 - k * 200, type: 'square', dur: 0.025, vol: 0.03, at: i * 0.08 })
    note({ f: 90 - k * 12, type: 'triangle', dur: 0.3, vol: 0.12, at: 0.34 })
    if (!status()) return
    whole = true
    el(box, '.cg').classList.add('is-lit')
    say.textContent = pt ? 'Inteiro. Por um instante, alguma coisa muito grande respira aliviada.' : 'Whole. For a moment, something very large breathes out in relief.'
    ;[65, 98, 131, 165, 196, 262, 330].forEach((f, i) => note({ f, type: i % 2 ? 'sawtooth' : 'triangle', dur: 4.5, vol: 0.03, at: 0.4 + i * 0.09, attack: 0.5 }))
    cap(tr('[organ, one enormous chord]', '[órgão, um acorde enorme]'))
    els<HTMLButtonElement>(box, '.cg-b button').forEach((b) => (b.disabled = true))
  }
  els<HTMLButtonElement>(box, '.cg-b button').forEach((b) => b.addEventListener('click', () => spin(+b.dataset.k!)))
  rings.forEach((r) => r.addEventListener('click', () => spin(+r.dataset.k!)))
  end(() => gsap.killTweensOf(rings))
}

/* ------------------------------------------------------------------ Sarkic cults */
export const sar: World = (box, g, l, end) => {
  const pt = l === 'pt-BR'
  const calm = reducedMotion()
  const veins = Array.from({ length: 9 }, (_, i) => `<path d="M${i * 180 - 60} -20C${i * 180 + 90} 200 ${i * 180 - 120} 420 ${i * 180 + 40} 640S${i * 180 - 90} 1000 ${i * 180 + 60} 1420" />`).join('')
  box.innerHTML = `<div class="sk"><svg class="sk-v" viewBox="0 0 1440 1400" preserveAspectRatio="none" aria-hidden="true">${veins}</svg><div class="sk-e" aria-hidden="true"></div>
    <header><h1>${esc(g.name[l])}</h1><div class="sk-t"><p>${pt ? 'A parede é morna. Encoste nela.' : 'The wall is warm. Touch it.'}</p><button type="button">${pt ? 'Encostar na parede' : 'Touch the wall'}</button><p class="sk-s" role="status"></p></div></header>
    <div class="sk-i">${part(g, 'want', l, 's1')}${part(g, 'found', l, 's2')}${part(g, 'spot', l, 's3')}</div>
    <section class="sk-f"><h2>${lab(l).start}</h2><ul>${g.files.map((f) => card(f, l)).join('')}</ul></section></div>`
  const wall = el(box, '.sk')
  const eyes = el(box, '.sk-e')
  const say = el(box, '.sk-s')
  const IRIS = ['#7a9a2e', '#2f7f8c', '#8a4a1c', '#c9902a', '#5a4a8a']
  let n = 0
  let tries = 0
  let more = () => {}
  const grow = (x: number, y: number) => {
    const s = rnd(54, wall.clientWidth > 720 ? 118 : 84)
    if (els(eyes, '.ey').some((o) => Math.hypot(parseFloat(o.style.left) - x, parseFloat(o.style.top) - y) < 92) && tries-- > 0) return more()
    tries = 14
    const d = document.createElement('div')
    d.className = 'ey'
    d.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s * 0.72}px;rotate:${rnd(-24, 24)}deg`
    d.innerHTML = `<i style="--c:${IRIS[n % 5]}"></i>`
    eyes.append(d)
    if (eyes.childElementCount > 26) eyes.firstElementChild!.remove()
    n++
    hush({ f: 420, to: 130, q: 4, dur: 0.3, vol: 0.2 })
    note({ f: 130, to: 62, dur: 0.35, vol: 0.14 })
    say.textContent = n === 1 ? (pt ? 'Nasceu um olho. Ele gostou de você.' : 'An eye grew. It likes you.') : n === 6 ? (pt ? 'Seis. Eles conversam entre si, piscando.' : 'Six. They talk to each other by blinking.') : n === 12 ? (pt ? 'Doze. A parede agora sabe o seu rosto.' : 'Twelve. The wall knows your face now.') : pt ? `${n} olhos.` : `${n} eyes.`
    if (!calm) gsap.fromTo(d, { scaleY: 0.03, scaleX: 0.4 }, { scaleY: 1, scaleX: 1, duration: 0.6, ease: 'back.out(2)' })
  }
  const look = (cx: number, cy: number) => els(eyes, '.ey').forEach((d) => {
    const r = d.getBoundingClientRect()
    const a = Math.atan2(cy - r.top - r.height / 2, cx - r.left - r.width / 2)
    const m = Math.min(1, Math.hypot(cx - r.left - r.width / 2, cy - r.top - r.height / 2) / 160)
    const turn = (parseFloat(d.style.rotate) * Math.PI) / 180
    ;(d.firstElementChild as HTMLElement).style.translate = `${Math.cos(a - turn) * m * 24}% ${Math.sin(a - turn) * m * 18}%`
  })
  wall.addEventListener('pointermove', (e) => look(e.clientX, e.clientY))
  wall.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('a, button, section, .sk-t')) return
    const r = wall.getBoundingClientRect()
    grow(e.clientX - r.left, e.clientY - r.top)
    look(e.clientX, e.clientY)
  })
  more = () => {
    const r = wall.getBoundingClientRect()
    const h = el(box, 'header').getBoundingClientRect()
    const low = el(box, '.sk-t').getBoundingClientRect().bottom - r.top + 46
    // only where there is no text: the free side of the header, or its lower edge on a phone
    grow(r.width > 720 ? rnd(r.width * 0.6, r.width - 80) : rnd(50, r.width - 50), r.width > 720 ? rnd(60, h.height - 40) : rnd(low, h.bottom - r.top - 30))
  }
  el(box, '.sk-t button').addEventListener('click', () => { tries = 14; more() })
  let wait = 2
  loop(wall, end, (dt) => {
    if (calm || (wait -= dt) > 0) return
    wait = rnd(0.7, 2.2)
    const all = els(eyes, '.ey')
    const d = all[Math.floor(Math.random() * all.length)]
    if (d) gsap.to(d, { scaleY: 0.05, duration: 0.09, repeat: 1, yoyo: true })
  })
}

/* ------------------------------------------------------------------ Are We Cool Yet? */
const WORKS: Record<string, string> = {
  1057: '<rect width="300" height="190" fill="#1791b8"/><path d="M0 30Q40 18 80 30T160 30T240 30T320 30V0H0Z" fill="#7fd0e4"/><path d="M34 108Q90 62 160 74L182 40L198 78Q236 84 254 98L284 74L278 104L286 134L254 114Q214 134 170 132L148 160L144 130Q84 134 34 108Z" fill="#fff"/><g fill="#7fd0e4"><circle cx="40" cy="140" r="6"/><circle cx="52" cy="156" r="4"/><circle cx="224" cy="52" r="5"/></g>',
  1802: '<rect width="190" height="230" fill="#ffd400"/><path d="M58 40H132V104H58Z" fill="#b9c3c9"/><path d="M58 40H132V52H58ZM58 92H132V104H58Z" fill="#8b979e"/><circle cx="78" cy="72" r="15" fill="#fff" stroke="#111" stroke-width="5"/><circle cx="112" cy="72" r="15" fill="#fff" stroke="#111" stroke-width="5"/><circle cx="80" cy="73" r="5" fill="#111"/><circle cx="110" cy="73" r="5" fill="#111"/><path d="M64 110H126L140 184H50Z" fill="#fff"/><path d="M95 110V184M50 130L26 158M140 130L164 150M76 184V214M114 184V214" stroke="#111" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="166" cy="146" r="10" fill="#ff2f7e"/>',
  1074: '<rect width="230" height="230" fill="#111"/>' + Array.from({ length: 11 }, (_, i) => `<circle cx="${115 + Math.sin(i * 1.3) * i * 2.4}" cy="${115 + Math.cos(i * 1.7) * i * 2.4}" r="${150 - i * 14}" fill="${['#ff2f7e', '#ffd400', '#1791b8', '#fff', '#111'][i % 5]}"/>`).join(''),
  3435: '<rect width="300" height="200" fill="#ff7a00"/><path d="M0 200L60 130L110 170L190 110L300 180V200Z" fill="#7a1a00"/><path d="M34 196Q40 130 78 122L70 96Q76 76 108 80L134 90L128 102L104 106L132 112L126 120L100 122Q112 150 96 196L82 196L78 172L60 196Z" fill="#1f6b2c"/><path d="M288 60Q250 60 238 92L196 40L200 88L160 78L190 110Q168 112 150 98L142 88L132 98Q146 128 184 134Q232 146 262 116L274 172L282 112Q296 86 288 60Z" fill="#5a1fa0"/><path d="M134 98L112 90L118 104Z" fill="#ffd400"/><circle cx="96" cy="92" r="4" fill="#fff"/><circle cx="146" cy="96" r="4" fill="#fff"/><path d="M60 20L70 44L58 42L68 70M222 14L212 34L224 34L214 58" stroke="#fff" stroke-width="5" fill="none"/>',
}
export const awc: World = (box, g, l, end) => {
  const pt = l === 'pt-BR'
  const calm = reducedMotion()
  const logo = insignias.find((i) => i.id === 'are_we_cool_yet_logo_animatedsvg')
  const INK = ['#ff2f7e', '#111111', '#1791b8', '#ffd400']
  box.innerHTML = `<div class="aw"><header><h1>Are We Cool Yet?</h1><p>${pt ? 'Em português: “Já somos legais?” Ninguém respondeu até hoje.' : 'Nobody has answered so far.'}</p></header>
    <section class="aw-c"><div class="aw-w"><canvas width="960" height="560" aria-label="${pt ? 'Tela em branco para desenhar' : 'Blank canvas to draw on'}"></canvas></div>
      <div class="aw-t"><h2 class="aw-ti">${pt ? 'Sem título, sem autor' : 'Untitled, no author'}</h2><p>${pt ? 'Tinta sobre tela. Desenhe com o dedo ou o mouse. A tinta não vai ficar no lugar.' : 'Paint on canvas. Draw with a finger or the mouse. The paint will not stay put.'}</p><div class="aw-k" role="group" aria-label="${pt ? 'Cor' : 'Colour'}">${INK.map((c, i) => `<button type="button" aria-pressed="${!i}" data-c="${c}" style="background:${c}" aria-label="${(pt ? ['Rosa', 'Preto', 'Azul', 'Amarelo'] : ['Pink', 'Black', 'Blue', 'Yellow'])[i]}"></button>`).join('')}</div><div class="aw-b"><button type="button" data-a="draw">${pt ? 'Deixar a tinta decidir' : 'Let the paint decide'}</button><button type="button" data-a="wipe">${pt ? 'Pintar de branco' : 'Paint it white'}</button></div><p class="aw-s" role="status"></p></div></section>
    <div class="aw-f">${g.files.map((f, i) => `<figure class="f${i}"><a href="${href(f)}"><svg viewBox="0 0 ${[300, 190, 230, 300][i]} ${[190, 230, 230, 200][i]}" aria-hidden="true">${WORKS[f.id]}</svg><b>${esc(f.title[l])}</b></a><figcaption><span class="no">SCP-${f.id}</span> <span>${esc(f.what[l])}</span>${credit(f, l)}</figcaption></figure>`).join('')}</div>
    <div class="aw-i">${part(g, 'want', l)}${part(g, 'found', l)}${part(g, 'spot', l)}${logo ? `<figure class="aw-g"><img src="${galleryUrl(logo, calm)}" alt="${pt ? 'Marca do grupo' : 'The group’s mark'}"><figcaption>${pt ? 'A marca do grupo, por' : 'The group’s mark, by'} ukwhatn, ${pt ? 'a partir de' : 'after'} djkaktus. CC BY-SA 3.0. <a href="${logo.page}" target="_blank" rel="noopener noreferrer">SCP Wiki</a></figcaption></figure>` : ''}</div></div>`
  const cv = el<HTMLCanvasElement>(box, 'canvas')
  const c = cv.getContext('2d')!
  const say = el(box, '.aw-s')
  const TITLES = pt ? ['O Almoço que Me Olhou', 'Retrato de um Alarme', 'Minha Tia, Vista por Dentro', 'Quinta-feira, Interditada', 'Isto Aqui Não Estava Assim'] : ['The Lunch That Looked Back', 'Portrait of an Alarm', 'My Aunt, Seen from Inside', 'Thursday, Closed to the Public', 'This Was Not Here Before']
  let ink = INK[0]
  let strokes = 0
  const drips: { x: number; y: number; to: number; w: number; c: string }[] = []
  const wipe = () => { c.fillStyle = '#fff'; c.fillRect(0, 0, 960, 560); drips.length = 0 }
  wipe()
  const dot = (x0: number, y0: number, x1: number, y1: number, w: number) => {
    c.strokeStyle = ink
    c.lineCap = 'round'
    c.lineWidth = w
    c.beginPath()
    c.moveTo(x0, y0)
    c.lineTo(x1, y1)
    c.stroke()
    if (Math.random() < 0.16 && drips.length < 90) {
      const w2 = rnd(5, 12)
      const to = y1 + rnd(60, 330)
      if (calm) { c.lineWidth = w2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1, to); c.stroke() } else drips.push({ x: x1, y: y1, to, w: w2, c: ink })
    }
  }
  const signed = () => {
    strokes++
    el(box, '.aw-ti').textContent = TITLES[(strokes - 1) % TITLES.length]
    say.textContent = strokes < 4 ? (pt ? 'O título apareceu sozinho.' : 'The title appeared by itself.') : pt ? 'A tinta já passou da moldura. Agora é instalação.' : 'The paint is past the frame. It is an installation now.'
    box.querySelector('.aw-w')!.classList.toggle('is-out', strokes > 3)
  }
  const pos = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 960, ((e.clientY - r.top) / r.height) * 560] }
  let pen: number[] | null = null
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); pen = pos(e); dot(pen[0], pen[1], pen[0] + 0.1, pen[1], 26); hush({ f: 1800, q: 1, dur: 0.12, vol: 0.05 }) })
  cv.addEventListener('pointermove', (e) => { if (!pen) return; const q = pos(e); dot(pen[0], pen[1], q[0], q[1], 26); pen = q })
  const up = () => { if (pen) signed(); pen = null }
  cv.addEventListener('pointerup', up)
  cv.addEventListener('pointercancel', () => (pen = null))
  els<HTMLButtonElement>(box, '.aw-k button').forEach((b, _, all) => b.addEventListener('click', () => { ink = b.dataset.c!; all.forEach((o) => o.setAttribute('aria-pressed', String(o === b))) }))
  el(box, '[data-a="wipe"]').addEventListener('click', () => { wipe(); strokes = 0; box.querySelector('.aw-w')!.classList.remove('is-out'); el(box, '.aw-ti').textContent = pt ? 'Sem título, sem autor' : 'Untitled, no author'; say.textContent = pt ? 'Branco de novo. Alguém vai dizer que é a melhor da mostra.' : 'White again. Somebody will call it the best in the show.' })
  let auto: { x: number; y: number; a: number; n: number } | null = null
  const step = () => {
    if (!auto) return
    auto.a += rnd(-0.55, 0.55)
    const x = auto.x + Math.cos(auto.a) * 22
    const y = auto.y + Math.sin(auto.a) * 22
    if (x < 40 || x > 920 || y < 40 || y > 520) auto.a += 1.9
    const nx = Math.max(30, Math.min(930, x))
    const ny = Math.max(30, Math.min(530, y))
    dot(auto.x, auto.y, nx, ny, 26)
    auto.x = nx
    auto.y = ny
    if (!--auto.n) { auto = null; signed() }
  }
  el(box, '[data-a="draw"]').addEventListener('click', () => {
    ink = INK[Math.floor(Math.random() * 4)]
    auto = { x: rnd(120, 840), y: rnd(90, 300), a: rnd(0, 6), n: 46 }
    hush({ f: 1400, to: 2200, q: 1, dur: 0.9, vol: 0.06 })
    if (calm) while (auto) step()
  })
  loop(cv, end, (dt) => {
    step()
    for (let i = drips.length; i--; ) {
      const d = drips[i]
      const y = Math.min(d.to, d.y + dt * (40 + (d.to - d.y) * 0.9))
      c.strokeStyle = d.c
      c.lineCap = 'round'
      c.lineWidth = d.w
      c.beginPath()
      c.moveTo(d.x, d.y)
      c.lineTo(d.x, y)
      c.stroke()
      d.y = y
      if (y >= d.to - 1 || y > 570) drips.splice(i, 1)
    }
  })
}
