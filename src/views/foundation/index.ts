// P6: what the Foundation is, on one short page with an address of its own, to send to somebody or to read before anything
// else. The facts come from the SCP Wiki: the three words, the classes and the box, and that there is no single true story.
import './foundation.css'
import { WORKS } from '../../data/coverage'
import type { Lang } from '../../i18n'
import type { View } from '../../router'
import { acsBar, bindAcs, classIcon } from '../../ui/acs-bar'
import { acsOf } from '../../ui/acs-of'
import { icons } from '../../ui/icons'
import { logoSvg } from '../../ui/insignia'
import type { Plate } from '../../ui/place-signs'
import { room, tr as x } from '../../ui/room'
import { start } from '../../ui/sides'
import { classArt, outArt, roomArt, versionsArt } from './art'

const T = {
  title: x('What the Foundation is', 'O que é a Fundação'),
  org: x('SCP Foundation', 'Fundação SCP'), motto: x('Secure. Contain. Protect.', 'Assegurar. Conter. Proteger.'),
  h: x('What the SCP Foundation is', 'O que é a Fundação SCP'),
  p: x('An invented organisation that finds things that should not exist, keeps them in secret and studies them. The letters stand for the three words on its emblem.', 'Uma organização inventada, que acha coisas que não deveriam existir, guarda em segredo e estuda. As letras são das três palavras do lema, em inglês: secure, contain, protect.'),
  p2: x('It does not try to destroy them, and it does not worship them. It keeps them, and writes everything down.', 'Ela não tenta destruir essas coisas, nem adora nenhuma delas. Guarda, e anota tudo.'),
  f: x('What a file is', 'O que é uma ficha'),
  fp: x('Each thing gets a number, like SCP-173, and a file, written as if it were a real report. The fun is reading something impossible in the driest words there are.', 'Cada coisa ganha um número, como SCP-173, e uma ficha, escrita como se fosse um relatório de verdade. A graça é ler uma coisa impossível no texto mais seco que existe.'),
  parts: [
    [x('How to keep it', 'Como guardar'), x('It comes first, because it is what keeps people alive.', 'Vem primeiro, porque é o que mantém as pessoas vivas.')],
    [x('What it is', 'O que é'), x('What it looks like, what it does, how it was found.', 'Como ela é, o que faz, como foi achada.')],
    [x('The black bar', 'A tarja preta'), x('Somebody decided you should not know. You are free to guess.', 'Alguém decidiu que você não deve saber. Imaginar está liberado.')],
  ],
  c: x('What the class says', 'O que a classe diz'),
  cp: x('How much work it is to keep the thing. A Safe one can still kill. Think of a locked box.', 'O trabalho que dá guardar a coisa. Uma Safe também pode matar. Pense numa caixa trancada.'),
  cls: [
    ['Safe', x('You lock it, go home, and nothing happens. The danger is in somebody using it.', 'Você tranca, vai para casa e nada acontece. O perigo é alguém usar.')],
    ['Euclid', x('You lock it, and you are not sure what is going on in there.', 'Você tranca e não tem certeza do que está acontecendo lá dentro.')],
    ['Keter', x('You lock it, and it gets out.', 'Você tranca, e ela sai.')],
  ],
  co: x('There are others, much rarer. When one shows up, its page explains.', 'Existem outras, bem mais raras. Quando uma aparece, a página dela explica.'),
  bar: x('Newer files say more', 'Fichas mais novas dizem mais'),
  barP: x('Besides the class, some of them bring signs for who may read it, how far it reaches, and what it does to whoever is near. This is the one of SCP-4999: a Keter that hurts nobody.', 'Além da classe, algumas trazem sinais para quem pode ler, até onde ela alcança e o que faz com quem está perto. Esta é a do SCP-4999: um Keter que não machuca ninguém.'),
  w: x('Why the stories contradict each other', 'Por que as histórias se contradizem'),
  wp: x('Because nobody owns the truth here. Each author tells their own version, and none of them is the official one. SCP-001 alone has more than {n} files, all of them different.', 'Porque aqui ninguém é dono da verdade. Cada autor conta a sua versão, e nenhuma é a oficial. Só o SCP-001 tem mais de {n} fichas, todas diferentes.'),
  wq: x('If two pages disagree, keep the one you like best.', 'Se duas páginas discordarem, fique com a de que você gostar mais.'),
  a: x('Who writes all this', 'Quem escreve tudo isso'),
  ap: x('Thousands of people, on the SCP Wiki, since 2008. The first file, SCP-173, came out one year before that, on a forum. Anyone can write, and readers vote on what stays.', 'Milhares de pessoas, na SCP Wiki, desde 2008. A primeira ficha, a do SCP-173, saiu um ano antes, num fórum. Qualquer pessoa pode escrever, e os leitores votam no que fica.'),
  aq: x('SCPVerse is a fan site. We take those files and build places you can walk into. Every page says who wrote the original and links to it.', 'O SCPVerse é um site de fã. A gente pega essas fichas e monta lugares onde dá para entrar. Toda página diz quem escreveu a original e leva até ela.'),
  wiki: x('Open the SCP Wiki', 'Abrir a SCP Wiki'), wikiU: x('https://scp-wiki.wikidot.com/', 'https://scp-pt-br.wikidot.com/'), tab: x(' (opens in a new tab)', ' (abre em outra aba)'),
  wd: x('More words: amnestic, O5, canon and the others', 'Mais palavras: amnéstico, O5, cânone e as outras'),
  kn: x('Do you know it from a game, a video or a film? Start here', 'Já conhece de um jogo, de um vídeo ou de um filme? Comece por aqui'),
  go: x('Now you can go in.', 'Agora pode entrar.'),
  day: x('Everything in one minute', 'Tudo em um minuto'), dayP: x('Four sentences and three doors.', 'Quatro frases e três portas.'),
  tr: x('Choose a trail', 'Escolher uma trilha'), trP: x('A few files in a good order, by feeling or by story.', 'Algumas fichas numa boa ordem, pelo que você quer sentir ou por história.'),
  gl: x('Watch the globe', 'Olhar o globo'), glP: x('Wait a moment and a signal arrives.', 'Espere um pouco e chega um sinal.'),
  by: x('The three words, the classes, SCP-173 (by Moto42), SCP-426 (by Flah), SCP-504 (by BlastYoBoots), SCP-999 (by ProfSnider) and SCP-4999 (by CadaverCommander) come from the SCP Wiki, CC BY-SA 3.0. The emblem is by Dr_Grom and anqxyr, and the class icons are by Woedenaz, from the same wiki. The other drawings and the intern are ours.', 'As três palavras, as classes, o SCP-173 (de Moto42), o SCP-426 (de Flah), o SCP-504 (de BlastYoBoots), o SCP-999 (de ProfSnider) e o SCP-4999 (de CadaverCommander) vêm da SCP Wiki, CC BY-SA 3.0. O emblema é de Dr_Grom e anqxyr, e os ícones das classes são de Woedenaz, da mesma wiki. Os outros desenhos e o Estagiário são nossos.'),
}
const page = (L: Lang, out = outArt(L)) => `<section class="fnd-1">${roomArt()}${start(L, 'foundation')}<div><p class="fnd-o">${logoSvg()}<span><b>${T.org[L]}</b>${T.motto[L]}</span></p><h1>${T.h[L]}</h1><p>${T.p[L]}</p><p>${T.p2[L]}</p></div></section>
  <section class="fnd-2"><div><h2>${T.f[L]}</h2><p>${T.fp[L]}</p></div><ol class="fnd-f"><li class="fnd-h">${logoSvg()}<span>${T.org[L]}</span></li><li class="fnd-n"><b>SCP-173</b><span>${classIcon('euclid')}${L === 'en' ? 'Class: Euclid' : 'Classe: Euclid'}</span></li>${T.parts.map(([a, b], i) => `<li><b>${a[L]}${i === 2 ? ' <i aria-hidden="true"></i>' : ''}</b><span>${b[L]}</span></li>`).join('')}</ol></section>
  <section class="fnd-3"><h2>${T.c[L]}</h2><p>${T.cp[L]}</p><ul>${T.cls.map(([n, d], i) => `<li>${classArt[i]}<h3>${classIcon((n as string).toLowerCase() as Plate)}${n}</h3><p>${(d as typeof T.h)[L]}</p></li>`).join('')}</ul><p>${T.co[L]}</p><p><a class="fnd-wd" href="/words">${T.wd[L]}${icons.arrow}</a></p><div class="fnd-b"><h3>${T.bar[L]}</h3><p>${T.barP[L]}</p>${acsBar(acsOf('4999')!, L)}</div></section>
  <section class="fnd-4" id="stories">${versionsArt()}<div><h2>${T.w[L]}</h2><p>${T.wp[L].replace('{n}', String(Math.floor(WORKS.proposals / 10) * 10))}</p><p>${T.wq[L]}</p></div></section>
  <section class="fnd-5"><h2>${T.a[L]}</h2><div><p>${T.ap[L]}</p><p>${T.aq[L]} <a href="${T.wikiU[L]}" target="_blank" rel="noopener noreferrer">${T.wiki[L]}<span class="sr-only">${T.tab[L]}</span>${icons.external}</a></p></div></section>
  <section class="fnd-6"><h2>${T.go[L]}</h2><ul><li><a href="/first">${out[0]}<b>${T.day[L]}</b><span>${T.dayP[L]}</span></a></li><li><a href="/trails">${out[1]}<b>${T.tr[L]}</b><span>${T.trP[L]}</span></a></li><li><a href="/">${out[2]}<b>${T.gl[L]}</b><span>${T.glP[L]}</span></a></li></ul><p><a class="fnd-wd" href="/known">${T.kn[L]}${icons.arrow}</a></p><p class="fnd-by">${T.by[L]}</p></section>`
export const foundationView = (): View => room('fnd-p', T.title, (main, L, end) => {
  main.innerHTML = page(L)
  end(bindAcs(main))
})
