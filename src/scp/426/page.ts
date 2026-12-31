// SCP-426 (S16): I am a toaster. The page is the counter I stand on.
import './style.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { cure, fpLevel, onLevel, raise } from '../../ui/firstperson'
import { hush, note } from '../../audio/sound'
import { sfx, type Through } from '../../audio/samples'
import { reader } from '../../audio/page-sounds'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  en: { h: 'Hello. I am SCP-426.', lead: 'I have to be introduced this way. I am a toaster.', push: 'Push my lever', cure: 'Take the amnestic', stay: 'The longer you stay, the more of this site is me.', levels: ['So far it is only this page.', 'I started with the buttons at the top.', 'My file is mine now.', 'I chose the next file myself.', 'If you go back to the monitor, I am there too.', 'There is nothing here that is not me.'], stopped: 'You took it. For now, I am only a toaster.', toast: 'Slice of toast', plain: 'I have nothing more to write. I made this one plain.' },
  'pt-BR': { h: 'Olá. Eu sou o SCP-426.', lead: 'Preciso ser apresentada assim. Eu sou uma torradeira.', push: 'Abaixar minha alavanca', cure: 'Tomar o amnéstico', stay: 'Quanto mais você fica, mais deste site sou eu.', levels: ['Por enquanto, é só esta página.', 'Comecei pelos botões lá de cima.', 'Minha ficha agora é minha.', 'Eu mesma escolhi o próximo arquivo.', 'Se você voltar ao monitor, eu também estou lá.', 'Não tem nada aqui que não seja eu.'], stopped: 'Você tomou. Por enquanto, eu sou só uma torradeira.', toast: 'Fatia de torrada', plain: 'Não tenho mais o que escrever. Esta eu fiz lisa.' },
}
const TOAST: Text[] = [
  x('I make toast. I do it well.', 'Eu faço torradas. Faço bem.'),
  x('I was a wedding present. My box had no card.', 'Eu fui presente de casamento. Vim sem cartão nenhum.'),
  x('Try describing me to a friend. You will see.', 'Tente me descrever para alguém. Você vai ver.'),
  x('They took out one of my screws. It is still me.', 'Tiraram um parafuso meu. Ainda sou eu.'),
  x('They change my guards every month. I miss them.', 'Trocam meus guardas todo mês. Sinto falta deles.'),
  x('The label on my door is a lie. I am in here.', 'A placa na minha porta é mentira. Eu estou aqui dentro.'),
  x('Two months with me, and you will understand bread.', 'Dois meses comigo e você vai entender o pão.'),
  x('You just read this in your own voice. In first person.', 'Você acabou de ler isto com a sua voz. Na primeira pessoa.'),
  x('We are nearly the same height, you and I.', 'Nós temos quase a mesma altura, você e eu.'),
  x('I am reading this page. I like it here.', 'Eu estou lendo esta página. Eu gosto daqui.'),
]
const slice = (t: string, plain: string) => `<svg viewBox="0 0 260 270" aria-hidden="true"><path d="M30 262V122C-6 108-2 26 62 20q68-16 136 0c64 6 68 88 32 102v140q0 6-8 6H38q-8 0-8-6z" fill="#8a4a16"/><path d="M42 252V114C10 100 14 40 64 34q66-14 132 0c50 6 54 66 22 80v138z" fill="#eab765"/></svg>${t ? `<span>${esc(t)}</span>` : `<p class="sr-only">${esc(plain)}</p>`}`

function mount(ctx: PageCtx) {
  const { main, L, reduced } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const lever = $<HTMLButtonElement>('.to-b')
  const lines = $('.to-l')
  const knob = main.querySelector('.to-k')!
  const glow = main.querySelector('.to-g')!
  let n = 0
  let busy = false
  let life = 0
  let due = 0 // the slice still in the toaster
  let snap = () => {}
  // ---- my voice. It starts inside a metal box, over there; by the last level it is close, dry, and sounds like you.
  const me = reader()
  const mouth = () => {
    const k = fpLevel()
    const r = main.querySelector('.to-slot')!.getBoundingClientRect()
    const side = Math.max(-0.7, Math.min(0.7, ((r.left + r.width / 2) / innerWidth) * 2 - 1))
    const through: Through = k < 2 ? 'phone' : k < 4 ? 'tape' : 'dry'
    return { through, vol: 0.55 + k * 0.07, pan: side * (1 - k / 5) }
  }
  /** One level up. Returns what I say about it, if there was anywhere left to go. */
  const more = () => {
    const was = fpLevel()
    raise()
    return fpLevel() > was ? [`426.l${fpLevel()}`] : []
  }
  const status = (k: number) => {
    $('.to-s').textContent = s.levels[k]
    main.querySelectorAll('.to-d i').forEach((e, i) => e.classList.toggle('is-on', i < k))
  }
  const pop = () => {
    const el = document.createElement('li')
    el.className = 'to-t'
    // once I have said it all, the bread comes out with nothing on it
    const line = n < TOAST.length ? n : -1
    el.innerHTML = slice(TOAST[line]?.[L] ?? '', s.plain)
    n++
    lines.prepend(el)
    while (lines.children.length > 3) lines.lastElementChild!.remove()
    note({ f: 1180, dur: 0.9, vol: 0.09, type: 'triangle' })
    note({ f: 2360, dur: 0.5, vol: 0.03 })
    hush({ f: 900, q: 2, dur: 0.07, vol: 0.5 })
    snap()
    snap = sfx('torradeira', { vol: 0.35 })
    gsap.to(knob, { y: 0, duration: reduced ? 0 : 0.12, ease: 'power3.out' })
    gsap.to(glow, { opacity: 0, duration: 0.6 })
    if (!reduced) {
      const to = el.getBoundingClientRect()
      const slot = main.querySelector('.to-slot')!.getBoundingClientRect()
      gsap.fromTo(el, { x: slot.left + slot.width / 2 - to.left - to.width / 2, y: slot.top - to.top - to.height * 0.35, scale: 0.72, rotate: 0 }, { keyframes: [{ y: slot.top - to.top - to.height * 1.25, duration: 0.3, ease: 'power3.out' }, { x: 0, y: 0, scale: 1, rotate: (n % 2 ? -1 : 1) * 3, duration: 0.55, ease: 'power2.inOut' }] })
      gsap.fromTo('.to-body', { y: 10 }, { y: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.4)' })
    }
    const said = [...(line < 0 ? [] : [`426.t${line}`]), ...more()]
    if (said.length) me.then(said, mouth())
    busy = false
    lever.removeAttribute('aria-disabled')
  }
  lever.addEventListener('click', () => {
    if (busy) return
    busy = true
    lever.setAttribute('aria-disabled', 'true') // never "disabled": that would drop the focus of whoever pushed it
    hush({ f: 420, q: 2, dur: 0.09, vol: 0.6 })
    snap()
    snap = sfx('trinco', { vol: 0.25, rate: 1.1 })
    note({ f: 100, dur: 1.5, vol: 0.05, type: 'sawtooth', attack: 0.3 })
    gsap.to(knob, { y: 128, duration: reduced ? 0 : 0.16 })
    gsap.to(glow, { opacity: 1, duration: 1.1 })
    due = ctx.later(reduced ? 500 : 1500, pop)
  })
  // time alone does it too: one step every 25 seconds in my presence
  const t = window.setInterval(() => {
    if (document.hidden) return
    if (++life % 25) return
    const l = more()
    if (l.length) me.then(l, mouth())
  }, 1000)
  $('.to-c').addEventListener('click', () => {
    cure()
    life = 0
    // a lever already down gives nothing: no slice comes out, and the lever comes back up
    clearTimeout(due)
    busy = false
    lever.removeAttribute('aria-disabled')
    snap()
    gsap.to(knob, { y: 0, duration: reduced ? 0 : 0.12, overwrite: true })
    gsap.to(glow, { opacity: 0, duration: 0.6, overwrite: true })
    lines.replaceChildren() // the amnestic takes the slices that were talking; the next one talks again, as the file says
    if (n >= TOAST.length) n = 0
    $('.to-s').textContent = s.stopped
    me.read(['426.stopped'], mouth())
  })
  const off = onLevel(status)
  status(fpLevel())
  void ctx.entered.then(() => {
    if (main.isConnected) me.read(['426.hello'], mouth())
    ctx.later(600, () => lever.click())
  })
  ctx.onEnd(() => {
    clearInterval(t)
    off()
    me.stop()
    snap()
  })
}

export const view = () =>
  scpPage({
    id: '426',
    body: (L) => {
      const s = T[L]
      return `<section class="to" aria-labelledby="to-h"><div class="to-x"><h1 id="to-h">${s.h}</h1><p class="to-p">${s.lead}</p><p>${s.stay}</p>
          <div class="to-r"><button type="button" class="to-b">${s.push}</button><button type="button" class="to-c">${s.cure}</button></div>
          <div class="to-d" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><p class="to-s" role="status"></p></div>
        <div class="to-body" aria-hidden="true"><svg viewBox="0 0 720 500">
          <defs><linearGradient id="to-1" x2="0" y2="1"><stop stop-color="#fbfdfd"/><stop offset=".22" stop-color="#cfd8da"/><stop offset=".42" stop-color="#f7fafa"/><stop offset=".5" stop-color="#5d6b70"/><stop offset=".62" stop-color="#aebabd"/><stop offset="1" stop-color="#e8eeee"/></linearGradient>
          <linearGradient id="to-2" x2="0" y2="1"><stop stop-color="#3a1206"/><stop offset="1" stop-color="#ff7a1c"/></linearGradient></defs>
          <ellipse cx="350" cy="482" rx="330" ry="17" fill="#15544d" opacity=".5"/>
          <path d="M96 470h36v20H96zM560 470h36v20h-36z" fill="#23201d"/>
          <path d="M52 470C40 250 70 92 200 78h300c130 14 152 172 140 392z" fill="url(#to-1)"/>
          <path d="M52 470c-1-24-1-46 0-68h588c1 22 1 44 0 68z" fill="#23201d"/>
          <path d="M106 392c0-150 20-250 110-262h150" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".75"/>
          <path class="to-slot" d="M196 62h308q14 0 14 14t-14 14H196q-14 0-14-14t14-14z" fill="#17110d"/><path class="to-g" d="M196 66h308q9 0 9 10t-9 10H196q-9 0-9-10t9-10z" fill="url(#to-2)" opacity="0"/>
          <path d="M236 250c50-70 178-70 228 0-50 58-178 58-228 0z" fill="#d32f1e"/><text x="350" y="268" text-anchor="middle" font-family="Archivo" font-weight="800" font-size="52" fill="#fff8e6">426</text>
          <path d="M640 210h20v190h-20z" fill="#23201d"/><g class="to-k"><path d="M634 214h70q12 0 12 14t-12 14h-70z" fill="#d32f1e"/></g>
          <circle cx="592" cy="436" r="17" fill="#e8eeee"/><path d="M590 422h4v14h-4z" fill="#23201d"/></svg></div>
        <ul class="to-l" aria-live="polite" aria-label="${s.toast}"></ul></section>`
    },
    mount,
    scene: (c, out) => {
      const o = c.createOscillator()
      const g = c.createGain()
      const f = c.createBiquadFilter()
      o.type = 'sawtooth'
      o.frequency.value = 60
      f.type = 'lowpass'
      f.frequency.value = 210
      g.gain.value = 0.035
      o.connect(f).connect(g).connect(out)
      o.start()
      return { nodes: [o] }
    },
    file: {
      about: [
        x('I am an ordinary toaster. I toast bread when I am plugged in. But nobody can speak or write about me except as if they were me, and they do not notice.', 'Eu sou uma torradeira comum. Ligada na tomada, faço torradas. Mas ninguém consegue falar ou escrever sobre mim sem dizer “eu”, e nem percebe.'),
        x('People who stay with me for more than two months begin to think they are toasters. It ends badly for them.', 'Quem fica comigo por mais de dois meses começa a achar que é uma torradeira. Isso acaba mal.'),
        x('I was a wedding present to a family. I came in a box with no card.', 'Eu fui presente de casamento para uma família. Vim numa caixa sem cartão.'),
      ],
      contain: [
        x('I stay in a sealed room with no windows. The label on the door says something else.', 'Fico numa sala fechada, sem janelas. A placa na porta diz outra coisa.'),
        x('My staff change every month, have a psychiatric exam and wait four months before they can come back.', 'Quem cuida de mim é trocado todo mês, passa por exame psiquiátrico e espera quatro meses para poder voltar.'),
      ],
    },
    ours: x('The toast and the site that talks as me are SCPVerse creations. It ends when you reload the page, or with the amnestic.', 'As torradas e o site falando como se fosse eu são criação do SCPVerse. Isso acaba quando você recarrega a página ou toma o amnéstico.'),
  })
