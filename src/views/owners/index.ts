// S26. One object, ten owners (/owners). The umbrella and every text are SCPVerse creations; what each
// group wants and how it talks comes from the Groups of Interest page of the wiki, read on 24/12/2026.
import './owners.css'
import { gsap } from 'gsap'
import type { View } from '../../router'
import { room, tr } from '../../ui/room'
import { esc, newTab, type Text } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { icons } from '../../ui/icons'
import { hush, note } from '../../audio/sound'

interface Owner { id: string; tab: string; kind: Text; name: Text; tag: Text; what: Text; how: Text; end: Text }
const o = (id: string, tab: string, kind: Text, name: Text, tag: Text, what: Text, how: Text, end: Text): Owner => ({ id, tab, kind, name, tag, what, how, end })
const OWNERS: Owner[] = [
  o('scp', 'SCP Foundation', tr('Containment file', 'Ficha de contenção'), tr('Umbrella, red', 'Guarda-chuva vermelho'), tr('Object class: Safe', 'Classe: Safe'),
    tr('When open, it rains underneath it. The water is salty and comes from nowhere. Closed, it is an umbrella.', 'Aberto, chove embaixo dele. A água é salgada e não vem de lugar nenhum. Fechado, é um guarda-chuva.'),
    tr('Keep closed, in a dry cupboard. Whoever opens it must say why, in writing, and bring a bucket.', 'Fica fechado, num armário seco. Quem abrir precisa dizer por quê, por escrito, e levar um balde.'),
    tr('Collected so far: 11,204 litres.', 'Recolhidos até hoje: 11.204 litros.')),
  o('goc', 'Global Occult Coalition', tr('Threat report', 'Relatório de ameaça'), tr('Local flood', 'Inundação portátil'), tr('Order: destroy', 'Ordem: destruir'),
    tr('A device that ignores the weather. It harms nobody today. That is what they always say.', 'Um artefato que ignora o clima. Não faz mal a ninguém hoje. É o que sempre dizem.'),
    tr('Incinerate at 1,200 degrees. Do not store. Do not study. Do not lend to the Foundation, which would store and study it.', 'Incinerar a 1.200 graus. Não guardar. Não estudar. Não emprestar para a Fundação, que guardaria e estudaria.'),
    tr('Destroyed at 4 p.m. It is still raining on the ashes.', 'Destruído às 16h. Continua chovendo na cinza.')),
  o('mcd', 'Marshall, Carter & Dark', tr('Lot 114', 'Lote 114'), tr('Private Rain', 'Chuva Particular'), tr('Opening bid: £240,000', 'Lance inicial: £ 240.000'),
    tr('For those who already have the island. An intimate shower with a hint of sea, in red silk, single owner.', 'Para quem já tem a ilha. Um aguaceiro íntimo, com notas de mar, em seda vermelha, único dono.'),
    tr('Not recommended indoors. The previous owner knew this. His apartment was very well sealed.', 'Não recomendado em ambientes fechados. O dono anterior sabia. O apartamento dele era muito bem vedado.'),
    tr('Sold twice this year.', 'Vendido duas vezes este ano.')),
  o('cog', 'Church of the Broken God', tr('Inventory of the Body', 'Inventário do Corpo'), tr('Sixteen ribs and a spring', 'Dezesseis varetas e uma mola'), tr('Recognised as: fragment', 'Reconhecido como: fragmento'),
    tr('The spring moves without a hand. That is no spring, that is a tendon of God.', 'A mola se move sem mão nenhuma. Isso não é mola, é um tendão de Deus.'),
    tr('Remove the cloth, which is weak like flesh. Polish the ribs. The rain is only rust asking to be let in: do not listen.', 'Retirem o pano, que é fraco como a carne. Lustrem as varetas. A chuva é só a ferrugem pedindo para entrar: não escutem.'),
    tr('One piece fewer to go.', 'Agora falta uma peça a menos.')),
  o('ser', 'The Serpent’s Hand', tr('Note left in a book', 'Bilhete deixado num livro'), tr('She is crying', 'Ela está chorando'), tr('Status: free', 'Situação: livre'),
    tr('You counted the litres and never asked why. It is not an object, it is someone. The water is salty because they are tears.', 'Vocês contaram os litros e nunca perguntaram por quê. Não é um objeto, é alguém. A água é salgada porque é lágrima.'),
    tr('Leave her open, near a window, with someone to talk to. She likes sea stories. She stops, if you wait.', 'Deixem aberta, perto de uma janela, com alguém para conversar. Ela gosta de histórias de mar. Ela para, se você esperar.'),
    tr('We took her last night. The bucket is still there.', 'Levamos ontem à noite. O balde ficou.')),
  o('won', 'Dr. Wondertainment', tr('New!', 'Novidade!'), tr('Puddle Pal™', 'Poça Amiga™'), tr('Ages 3 to 103', 'De 3 a 103 anos'),
    tr('Rainy day ruined by sunshine? Never again! Open your Puddle Pal™ and jump! Now with REAL sea flavour!', 'O sol estragou o seu dia de chuva? Nunca mais! Abra sua Poça Amiga™ e pule! Agora com sabor de mar DE VERDADE!'),
    tr('Little boat sold separately. Do not open in bed. Do not open in Grandpa’s car. Do not ask it to stop, it gets sad.', 'Barquinho vendido separadamente. Não abra na cama. Não abra no carro do vovô. Não peça para ela parar, ela fica triste.'),
    tr('Collect all 9 weathers!', 'Colecione os 9 climas!')),
  o('awc', 'Are We Cool Yet?', tr('Proposal for the exhibition', 'Proposta para a exposição'), tr('Take a coat, she said', 'Leva um casaco, ela disse'), tr('Materials: umbrella, sea, guilt', 'Materiais: guarda-chuva, mar, culpa'),
    tr('My mother told me to take an umbrella. I did not. This is about that.', 'Minha mãe mandou eu levar o guarda-chuva. Eu não levei. É sobre isso.'),
    tr('Hang it open over the entrance. Everybody comes in dry and leaves soaked. Nobody is warned. The wet floor is part of it.', 'Pendurar aberto na entrada. Todo mundo chega seco e sai encharcado. Ninguém é avisado. O chão molhado faz parte.'),
    tr('The Critic: “Pretty. But who is it going to hurt?”', 'O Crítico: “Bonito. Mas vai machucar quem?”')),
  o('cha', 'Chaos Insurgency', tr('Order, burn after reading', 'Ordem, queime depois de ler'), tr('The leak', 'O vazamento'), tr('Origin: taken from them', 'Origem: tirado deles'),
    tr('They have been keeping a weapon in a cupboard and writing down how many litres it makes.', 'Eles guardam uma arma num armário e anotam quantos litros ela faz.'),
    tr('Open it in their server room. Jam the spring. Leave by the stairs, the lift will not work.', 'Abrir na sala de servidores deles. Travar a mola. Sair pela escada, o elevador não vai funcionar.'),
    tr('One small fire more for the brigade. This one is made of water.', 'Mais um incêndio para os bombeiros. Este é de água.')),
  o('cir', 'Herman Fuller’s Circus', tr('Tonight only!', 'Só esta noite!'), tr('The woman who rains', 'A mulher que chove'), tr('Third act, after the clowns', 'Terceiro número, depois dos palhaços'),
    tr('One lady! One umbrella! And no sky at all! See her walk the tightrope over the storm that she carries herself!', 'Uma dama! Um guarda-chuva! E céu nenhum! Vejam-na atravessar a corda bamba sobre a tempestade que ela mesma carrega!'),
    tr('Front rows: bring a raincoat. Second rows: too. The management does not give back shoes.', 'Primeira fila: traga capa. Segunda fila: também. A direção não devolve sapatos.'),
    tr('It is the umbrella that rains. She only knows how to walk. Do not tell anyone.', 'Quem chove é o guarda-chuva. Ela só sabe andar. Não conta para ninguém.')),
  o('wil', 'Wilson’s Wildlife Solutions', tr('Critter profile', 'Perfil do bichinho'), tr('Meet Drizzle!', 'Conheça a Garoa!'), tr('Species: we are not sure', 'Espécie: não temos certeza'),
    tr('We think it is an animal. It folds its wings when it is scared and it hangs upside down to sleep. So, a bat? A wet one.', 'Achamos que é um bicho. Fecha as asas quando está com medo e dorme de cabeça para baixo. Então, um morcego? Um molhado.'),
    tr('One bath a day (she handles that herself). Salt lick on Sundays. No windy days, she had a bad experience.', 'Um banho por dia (ela mesma resolve). Sal para lamber aos domingos. Nada de vento, ela teve uma experiência ruim.'),
    tr('Volunteers with boots are welcome!', 'Precisamos de voluntários com botas!')),
]
const rain = Array.from({ length: 26 }, (_, i) => `<path d="M${64 + ((i * 53) % 272)} ${200 + ((i * 37) % 60)}v${15 + (i % 4) * 6}" style="--d:${((i * 0.37) % 1.1).toFixed(2)}s;--y:${120 + ((i * 29) % 70)}px;--c:${(i * 67) % 150}px"/>`).join('')
const umbrella = `<svg class="umb" viewBox="0 0 400 470" aria-hidden="true">
  <ellipse class="u-p" cx="200" cy="438" rx="168" ry="20"/><ellipse class="u-p2" cx="200" cy="436" rx="112" ry="11"/>
  <g class="u-r">${rain}</g>
  <path class="u-s" d="M200 60V396Q200 426 226 426T252 398"/>
  <path class="u-c" d="M20 208Q24 40 200 34Q376 40 380 208Q352 178 320 206Q292 178 260 206Q230 178 200 206Q170 178 140 206Q108 178 80 206Q48 178 20 208Z"/>
  <path class="u-c2" d="M200 34Q112 70 80 206Q48 178 20 208Q24 40 200 34ZM200 34Q196 90 200 206Q230 178 260 206Q250 80 200 34Z"/>
  <path class="u-l" d="M200 34Q112 70 80 206M200 34Q150 80 140 206M200 34V206M200 34Q250 80 260 206M200 34Q288 70 320 206"/>
  <path class="u-t" d="M200 34V12"/></svg>`
const T = {
  en: { t: 'One object, ten owners', lead: 'The same umbrella. Change who keeps it and read the file again.', ours: 'Umbrella and texts: SCPVerse creation. The groups are from the', link: 'Groups of Interest page of the SCP Wiki', pick: 'Who has it now?', back: 'Back to the corridor' },
  'pt-BR': { t: 'Um objeto, dez donos', lead: 'O mesmo guarda-chuva. Troque quem está com ele e leia a ficha de novo.', ours: 'Guarda-chuva e textos: criação do SCPVerse. Os grupos são da', link: 'página de Grupos de Interesse da SCP Wiki', pick: 'Com quem está agora?', back: 'Voltar ao corredor' },
}

export function ownersView(): View {
  /** Whose page is open: it survives a change of language. */
  let cur = 0
  return room('ow', tr('One object, ten owners', 'Um objeto, dez donos'), (main, L, end) => {
    const t = T[L]
    const calm = reducedMotion()
    const page = (x: Owner) => `<article class="pg pg-${x.id}"><p class="ow-k">${esc(x.kind[L])}</p><h2>${esc(x.name[L])}</h2><p class="ow-g">${esc(x.tag[L])}</p><div class="u-box">${umbrella}</div><p class="ow-a">${esc(x.what[L])}</p><p class="ow-c">${esc(x.how[L])}</p><p class="ow-e">${esc(x.end[L])}</p></article>`
    main.innerHTML = `<header class="ow-h"><a class="ow-bk" href="/factions">${icons.arrow}${t.back}</a><h1>${t.t}</h1><p>${t.lead}</p></header>
      <div class="ow-s" aria-live="polite">${page(OWNERS[cur])}</div>
      <nav class="ow-n" aria-label="${t.pick}">${OWNERS.map((x, i) => `<button type="button" class="nb-${x.id}" aria-pressed="${i === cur}">${x.tab}</button>`).join('')}</nav>
      <p class="ow-f">${t.ours} <a href="https://scp-wiki.wikidot.com/groups-of-interest" target="_blank" rel="noopener noreferrer">${t.link}${newTab()}</a>.</p>`
    const stage = main.querySelector<HTMLElement>('.ow-s')!
    const btns = [...main.querySelectorAll<HTMLButtonElement>('.ow-n button')]
    let tl: gsap.core.Timeline | null = null
    const go = (i: number) => {
      if (i === cur) return
      cur = i
      btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)))
      const nav = btns[i].parentElement!
      nav.scrollTo({ left: btns[i].offsetLeft - nav.clientWidth / 2 + btns[i].offsetWidth / 2, behavior: calm ? 'instant' : 'smooth' })
      tl?.progress(1)
      const old = stage.firstElementChild as HTMLElement
      stage.insertAdjacentHTML('beforeend', page(OWNERS[i]))
      const now = stage.lastElementChild as HTMLElement
      hush({ f: 500, to: 2400, dur: 0.5, vol: 0.07 })
      note({ f: 196 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i] / 12), type: 'triangle', dur: 0.35, vol: 0.08, at: 0.12 })
      if (calm) return old.remove()
      const b = now.querySelector('.u-box')!.getBoundingClientRect()
      const s = stage.getBoundingClientRect()
      const at = `${b.left - s.left + b.width / 2}px ${b.top - s.top + b.height * 0.32}px`
      const far = Math.hypot(s.width, s.height)
      tl = gsap.timeline({ onComplete: () => { old.remove(); gsap.set(now, { clearProps: 'clipPath' }) } })
        .fromTo(now, { clipPath: `circle(0px at ${at})` }, { clipPath: `circle(${far}px at ${at})`, duration: 0.95, ease: 'power2.inOut' })
        .fromTo(now.querySelector('.u-box'), { rotation: -7, transformOrigin: '50% 90%' }, { rotation: 0, duration: 1.1, ease: 'elastic.out(1, 0.5)' }, 0.1)
    }
    btns.forEach((b, i) => b.addEventListener('click', () => go(i)))
    main.querySelector('.ow-n')!.addEventListener('keydown', (e) => {
      const k = (e as KeyboardEvent).key
      const d = k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0
      if (!d) return
      e.preventDefault()
      const n = (cur + d + OWNERS.length) % OWNERS.length
      go(n)
      btns[n].focus({ preventScroll: true })
    })
    const q = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get('own')) : 0
    if (q) go(q)
    end(() => tl?.kill())
  })
}
