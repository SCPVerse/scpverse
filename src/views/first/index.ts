// Everything in one minute (/first; M3, asked for by the owner on 28/12/2026): one walk along the building, one sentence at each stop, for whoever
// has never heard of any of this. Nothing here can be answered wrong. At the end, three doors by what one wants to feel.
// What the files say: SCP-504, 999, 426 and 173. The drawings (art.ts) are ours.
import './first.css'
import { goPage } from '../../address'
import { sfx } from '../../audio/samples'
import { note } from '../../audio/sound'
import { TRAILS } from '../../data/trails'
import type { Lang } from '../../i18n'
import type { View } from '../../router'
import { getMine, getNote, setNote } from '../../store'
import { classIcon } from '../../ui/acs-bar'
import { DOORS } from '../../ui/doors'
import { icons } from '../../ui/icons'
import { logoSvg } from '../../ui/insignia'
import type { Plate } from '../../ui/place-signs'
import { room, tr as x } from '../../ui/room'
import type { Thing } from '../../ui/things'
import type { Text } from '../../ui/scp-page'
import { cellArt, deskArt, doorArt, streetArt, workArt } from './art'

const T = {
  title: x('In one minute', 'Em um minuto'),
  h: [x('Some things should not exist.', 'Existem coisas que não deveriam existir.'), x('A secret organisation finds them, keeps them and studies them.', 'Uma organização secreta acha, guarda e estuda essas coisas.'), x('Each one gets a number and a file.', 'Cada uma ganha um número e uma ficha.'), x('Thousands of people made all of it up.', 'Milhares de pessoas inventaram tudo isso.')],
  p: [x('Here are three of them. Touch one.', 'Aqui estão três delas. Toque em uma.'), x('It is called the SCP Foundation. It destroys nothing if it can help it: it locks the door and writes everything down.', 'O nome dela é Fundação SCP. Quando dá, ela não destrói nada: tranca a porta e anota tudo.'), x('The file says what it is and how to keep it. This one moves whenever nobody is looking.', 'A ficha diz o que ela é e como guardar. Esta aqui anda quando ninguém está olhando.'), x('There is no official story and no right order. You can start with any of them.', 'Não existe história oficial nem ordem certa. Você pode começar por qualquer uma.')],
  doors: x('What do you want to feel?', 'O que você quer sentir?'), doorsP: x('Behind each door there are five files, in a good order to start.', 'Atrás de cada porta tem cinco fichas, numa ordem que ajuda.'),
  or: x('Or go another way', 'Ou vá por outro caminho'),
  one: x('Meet SCP-173, the first of them all', 'Conhecer o SCP-173, o primeiro de todos'), what: x('Read a little more about the Foundation', 'Ler um pouco mais sobre a Fundação'), globe: x('Just look at the globe', 'Só olhar o globo'),
  file: { c: x('Class: Euclid', 'Classe: Euclid'), k: x('How to keep it', 'Como guardar'), w: x('What it is', 'O que é') },
  by: x('SCP-173 (by Moto42), SCP-426 (by Flah), SCP-504 (by BlastYoBoots) and SCP-999 (by ProfSnider) come from the SCP Wiki, CC BY-SA 3.0. So do the emblem, by Dr_Grom and anqxyr, and the class icons, by Woedenaz. The other drawings are ours.', 'SCP-173 (de Moto42), SCP-426 (de Flah), SCP-504 (de BlastYoBoots) e SCP-999 (de ProfSnider) vêm da SCP Wiki, CC BY-SA 3.0. O emblema, de Dr_Grom e anqxyr, e os ícones das classes, de Woedenaz, também. Os outros desenhos são nossos.'),
}
const THINGS: Record<Thing, { cls: Plate; name: Text; say: Text }> = {
  '504': { cls: 'safe', name: x('A tomato', 'Um tomate'), say: x('This tomato hates bad jokes. Tell it one and it flies at you.', 'Este tomate odeia piada ruim. Se você contar uma, ele voa em você.') },
  '999': { cls: 'safe', name: x('An orange blob', 'Uma gosma laranja'), say: x('This blob loves people. Whoever touches it feels happy.', 'Esta gosma adora gente. Quem encosta nela fica feliz.') },
  '426': { cls: 'euclid', name: x('A toaster', 'Uma torradeira'), say: x('I am a toaster. Nobody can talk about me without saying “I”.', 'Eu sou uma torradeira. Ninguém consegue falar de mim sem dizer “eu”.') },
}
const cells = (L: Lang) => (['504', '999', '426'] as Thing[]).map((k) => `<li><button type="button" class="mnt-t mnt-t${k}" data-th="${k}" aria-pressed="false" aria-label="SCP-${k}. ${THINGS[k].name[L]}">${cellArt(k, THINGS[k].cls)}</button></li>`).join('')
const sheet = (L: Lang) => `<div class="mnt-f" aria-hidden="true"><p class="mnt-o">${logoSvg()}<b>SCP-173</b></p><p class="mnt-c">${classIcon('euclid')}${T.file.c[L]}</p><p><b>${T.file.k[L]}</b><i style="--w:92%"></i><i style="--w:74%"></i></p><p><b>${T.file.w[L]}</b><i style="--w:96%"></i><i class="is-k" style="--w:48%"></i><i style="--w:66%"></i></p></div>`

export const minuteView = (): View => room('mnt', T.title, (main, L, end) => {
  // whoever has never been here meets the globe with one signal and one button
  if (!getNote<{ wait?: number } | null>('trail.now', null) && getNote('first.step', 0) < 4 && !Object.keys(getMine().seen).length) setNote('trail.now', { wait: 1 })
  const wall = (i: number, art: string) => `<section class="mnt-w mnt-${i + 1}"><div class="mnt-s"><${i ? 'h2' : 'h1'}>${T.h[i][L]}</${i ? 'h2' : 'h1'}><p${i ? '' : ' class="mnt-say" role="status"'}>${T.p[i][L]}</p></div><div class="mnt-a">${art}</div></section>`
  main.innerHTML = `${wall(0, `<ul>${cells(L)}</ul>`)}${wall(1, workArt())}${wall(2, deskArt() + sheet(L))}${wall(3, streetArt())}
    <section class="mnt-d"><div><h2>${T.doors[L]}</h2><p>${T.doorsP[L]}</p></div><ul>${DOORS.map((d, i) => `<li><a href="/trails/${d.id}" data-door="${d.id}" aria-label="${d.sign[L]}">${doorArt(i, L)}</a></li>`).join('')}</ul></section>
    <section class="mnt-e"><h2>${T.or[L]}</h2><ul>${[['/scp/173', T.one], ['/foundation', T.what], ['/', T.globe]].map(([to, t]) => `<li><a href="${to}"><b>${(t as Text)[L]}</b>${icons.arrow}</a></li>`).join('')}</ul><p>${T.by[L]}</p></section>`
  const say = main.querySelector<HTMLElement>('.mnt-say')!
  main.querySelectorAll<HTMLButtonElement>('.mnt-t').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.th as Thing
    main.querySelectorAll('.mnt-t').forEach((o) => o.setAttribute('aria-pressed', String(o === b)))
    say.textContent = THINGS[k].say[L]
    if (k === '426') sfx('torradeira', { vol: 0.35 })
    else if (k === '999') [523, 659, 784].forEach((f, i) => note({ f, to: f * 1.12, dur: 0.16, vol: 0.05, at: i * 0.09, type: 'sine' }))
    else note({ f: 196, to: 150, dur: 0.3, vol: 0.08, type: 'triangle' })
  }))
  const read = () => { if (getNote('first.step', 0) < 4) setNote('first.step', 4) }
  main.querySelectorAll<HTMLAnchorElement>('[data-door]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.dataset.door!
    const stops = TRAILS.find((t) => t.id === id)!.steps.map((s) => s.id)
    read()
    // the globe and the foot of each page know which one comes next
    setNote('trail.now', { id, to: stops[0], stops, day: 1 })
    sfx('porta-madeira', { vol: 0.4 })
    if (e.ctrlKey || e.metaKey || e.shiftKey) return
    e.preventDefault()
    goPage(`/trails/${id}`)
  }))
  // the walls have been read: that is the whole orientation
  const io = new IntersectionObserver((es) => { if (es.some((k) => k.isIntersecting)) { io.disconnect(); read() } }, { threshold: 0.3 })
  io.observe(main.querySelector('.mnt-d')!)
  end(() => io.disconnect())
})
