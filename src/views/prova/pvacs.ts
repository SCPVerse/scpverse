// On trial at #/prova/acs: the class icons on the pages, for the owner to choose. Nothing here is linked from the site.
// The bars come from src/ui/acs-bar.ts; the values are the ones in each file on the wiki.
import './pvacs.css'
import { room, tr } from '../../ui/room'
import { esc, type Text } from '../../ui/scp-page'
import { acsBar, bindAcs, type AcsSpec } from '../../ui/acs-bar'
import { acsOf } from '../../ui/acs-of'
import { icons } from '../../ui/icons'
import type { Lang } from '../../i18n'

const A: Record<string, AcsSpec> = {
  4999: { id: '4999', clear: 3, contain: 'keter', disrupt: 'ekhi', risk: 'notice', origin: 'file' },
  3355: { id: '3355', clear: 2, contain: 'safe', disrupt: 'keneq', risk: 'notice', origin: 'file' },
  173: { id: '173', contain: 'euclid', origin: 'file' },
  '173b': acsOf('173')!,
  3000: { id: '3000', contain: 'thaumiel', origin: 'file' },
  1762: { id: '1762', struck: 'safe', contain: 'neutralized', origin: 'file' },
  1025: { id: '1025', struck: 'keter', contain: 'safe', origin: 'file' },
}

const T = {
  title: tr('The class icons', 'Os ícones de classe'),
  h1: tr('Read the class of a file at a glance', 'A classe de uma ficha, lida num olhar'),
  lead: tr('A trial. The icons are the wiki’s; the drawing around them is ours. Touch any part of a bar and it says what it measures.', 'Página em prova. Os ícones são da wiki, o desenho em volta é nosso. Toque em qualquer parte de uma barra e ela diz o que mede.'),
  full: tr('Files with all the classes', 'Fichas com todas as classes'),
  fullP: tr('Of our pages, these are the two whose file on the wiki has the four. The round seal sums them up: the shape changes from file to file.', 'Das nossas páginas, são estas duas que trazem as quatro na wiki. O selo redondo resume tudo, e a forma muda de ficha para ficha.'),
  one: tr('Files with an object class only', 'Fichas só com a classe do objeto'),
  oneP: tr('Every other page of ours. One large icon, and what it means.', 'Todas as outras páginas nossas. Um ícone grande e o que ele quer dizer.'),
  pick: tr('SCP-173: which one?', 'SCP-173: qual das duas?'),
  pickP: tr('The file only says Euclid. In 2, SCPVerse gives Disruption and Risk too, dashed and signed.', 'A ficha só diz Euclid. Na 2, o SCPVerse dá também Perturbação e Risco, em tracejado e com a legenda.'),
  a: tr('1. What the file says', '1. O que a ficha diz'),
  b: tr('2. SCPVerse’s reading', '2. Leitura do SCPVerse'),
  where: tr('Where it would go', 'Onde entraria'),
  inFile: tr('In “The file, in short”', 'Em “A ficha, em resumo”'),
  open: tr('In the opening of a page', 'Na abertura de uma página'),
  short: tr('The file, in short', 'A ficha, em resumo'),
  about: tr('What it is', 'O que é'),
  how: tr('How it is contained', 'Como é contido'),
  back: tr('Back to the monitor', 'Voltar ao monitor'),
  credit: tr('Icons by Woedenaz, from the SCP Wiki, CC BY-SA 3.0, recoloured by SCPVerse.', 'Ícones de Woedenaz, da SCP Wiki, CC BY-SA 3.0, recoloridos pelo SCPVerse.'),
  credits: tr('All credits', 'Todos os créditos'),
}
const NIGHT = '--pg:#0f1a23;--pi:#e9eee9;--pi2:#a9bcc4;--pa:#ffd8a0;--pl:rgb(190 214 222 / 0.28)'
const PAPER = '--pg:#f1f4f6;--pi:#20233a;--pi2:#4d5270;--pa:#c22a1c;--pl:rgb(32 35 58 / 0.26)'
const ICE = '--pg:#d3dcdf;--pi:#17264d;--pi2:#3f4f70;--pa:#1f4a9c;--pl:rgb(23 38 77 / 0.3)'

export const view = () =>
  room('pv pv-acs', T.title, (main, L: Lang, end) => {
    const t = (k: Text) => esc(k[L])
    const bar = (k: string) => acsBar(A[k], L)
    // the frame of scp-page.ts, with the bar where the line "SCP-n · Class" is today
    const clip = (look: string, k: string, about: Text, how: Text) => `<div class="px-clip sp" style="${look}"><section class="sp-file"><header><h2>${t(T.short)}</h2><p class="spf-c">SCP-${A[k].id}</p>${bar(k)}</header>
      <div class="spf-b"><div><h3>${t(T.about)}</h3><p>${t(about)}</p></div><div><h3>${t(T.how)}</h3><p>${t(how)}</p></div></div></section></div>`
    const open = (look: string, k: string, line: Text) => `<div class="px-clip sp" style="${look}"><div class="px-open"><span class="px-bk">${icons.back}${t(T.back)}</span><h3>SCP-${A[k].id}</h3><p class="px-h">${t(line)}</p>${bar(k)}</div></div>`
    const four = `<div class="px-b px-2">${bar('173')}${bar('3000')}${bar('1762')}${bar('1025')}</div>`
    const two = `<div class="px-b px-2"><div><h3>${t(T.a)}</h3>${bar('173')}</div><div><h3>${t(T.b)}</h3>${bar('173b')}</div></div>`
    main.innerHTML = `
      <section class="px is-top"><h1>${t(T.h1)}</h1><p>${t(T.lead)}</p></section>
      <section class="px is-paper" data-p="full"><h2>${t(T.full)}</h2><p class="px-p">${t(T.fullP)}</p><div class="px-b"><h3>SCP-4999</h3>${bar('4999')}</div><div class="px-b"><h3>SCP-3355</h3>${bar('3355')}</div></section>
      <section class="px is-night" data-p="full2"><div><h3>SCP-4999</h3>${bar('4999')}</div><div class="px-b"><h3>SCP-3355</h3>${bar('3355')}</div></section>
      <section class="px is-ice" data-p="one"><h2>${t(T.one)}</h2><p class="px-p">${t(T.oneP)}</p>${four}</section>
      <section class="px is-night" data-p="one2">${four}</section>
      <section class="px is-paper" data-p="pick"><h2>${t(T.pick)}</h2><p class="px-p">${t(T.pickP)}</p>${two}</section>
      <section class="px is-night" data-p="pick2">${two}</section>
      <section class="px is-paper" data-p="where"><h2>${t(T.where)}</h2>
        <div class="px-b"><h3>${t(T.inFile)}</h3>${clip(NIGHT, '4999', tr('A silent man in dark formal clothes, who appears beside people who are about to die and have nobody.', 'Um homem calado, de roupa escura e formal, que surge ao lado de quem está para morrer e não tem ninguém.'), tr('Nobody can. He comes to one person at a time, and only the cameras are left to tell.', 'Ninguém consegue. Ele vem para uma pessoa por vez, e só as câmeras ficam para contar.'))}</div>
        <div class="px-b">${clip(PAPER, '1762', tr('A cardboard box, sprayed silver inside and out. Now and then it opened by itself and let out dragons folded from paper.', 'Uma caixa de papelão, pintada de prata por dentro e por fora. De vez em quando ela se abria sozinha e soltava dragões dobrados em papel.'), tr('It was held in a standard unit, with cameras on during every opening.', 'Ficava numa unidade comum, com câmeras ligadas em cada abertura.'))}</div>
        <div class="px-b"><h3>${t(T.open)}</h3>${open(ICE, '3355', tr('An army computer, forgotten since 1987, that looks after a city.', 'Um computador do exército, esquecido desde 1987, que cuida de uma cidade.'))}</div>
        <div class="px-b">${open(NIGHT, '3000', tr('A sleeping eel, hundreds of kilometres long, that makes you forget.', 'Uma enguia adormecida, de centenas de quilômetros, que faz esquecer.'))}</div>
        <p class="px-b px-cr"><span>${t(T.credit)}</span> <a href="#/credits">${t(T.credits)}</a></p></section>`
    end(bindAcs(main))
  })
