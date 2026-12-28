// SCP-2030 to read: the host of the show is only ever seen from the neck down, so whoever has to find out who he is has nothing to
// go by but his suit. They copy it, piece by piece, in yellow pattern paper, and write on each piece what they know. The notes
// begin as a report and end fond of him, as everybody on the show was. Nobody says why, and nobody says what happens next.
// Left out: the five scenes of the addendum, the people in them, and any real person. Never said: that the show kills.
import './r2030.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { paper, shears, shoes, suit, type Piece } from './r2030-cut'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: [x('From the neck', 'Do pescoço'), x('down', 'para baixo')],
  warn: x('This page talks about deaths and missing people.', 'Esta página fala de mortes e de pessoas desaparecidas.'),
  no: x('Pattern no. SCP-2030', 'Molde nº SCP-2030'),
  lead: x('Who makes this man’s suits? He hosts hidden-camera pranks on a show that turns up by itself among other programmes. Everyone who fell for one of them died or disappeared that same year.', 'Quem costura para este homem? Ele apresenta pegadinhas de câmera escondida num programa que surge sozinho no meio dos outros. Quem caiu numa delas morreu ou sumiu naquele mesmo ano.'),
  up: x('from here up, there is no footage', 'daqui para cima não há imagem'),
  end: x('I do not need the footage any more', 'Já não preciso das imagens'),
  orig: x('The original is strong reading: it has torture, mutilation and a childbirth scene.', 'O original é pesado: tem tortura, mutilação e uma cena de parto.'),
  last: [
    x('At the end of an episode he says goodbye to the audience. He thanks everybody and asks them back for another laugh. Then the sentences start to come apart, and the audience says them with him. It is nearly always the same people who were in the episode. The last thing we hear is a request: let us in.', 'No fim de um episódio ele se despede da plateia. Agradece e convida todo mundo a rir de novo. Aí as frases vão se desmanchando, e a plateia repete junto. Quase sempre é a mesma gente do episódio. A última coisa que se ouve é um pedido: deixem a gente entrar.'),
    x('The suit is finished. I left the collar for last, and did not have to check the size. I have known that neck all my life.', 'O terno está pronto. Deixei a gola por último e nem precisei conferir a medida. Conheço aquele pescoço desde sempre.'),
  ],
  love: x('He is going to love it. Blue was always his colour.', 'Ele vai adorar. Azul sempre foi a cor dele.'),
}
const P: Record<Exclude<Piece, 'lining'>, { n: Text; t: Text[] }> = {
  left: { n: x('Jacket, left', 'Paletó, esquerda'), t: [
    x('Who is behind the show is unknown.', 'Quem está por trás do programa, ninguém sabe.'),
    x('A robot looks for the episodes day and night and deletes them.', 'Um robô procura os episódios dia e noite e apaga.')] },
  right: { n: x('Jacket, right', 'Paletó, direita'), t: [
    x('My job is to find out who the host of these pranks is.', 'A minha tarefa é descobrir quem é o apresentador.'),
    x('The camera only shows him from the neck down. With no face to look for, I am copying the clothes: a royal blue three-piece suit, always the same one. On each piece of the pattern I write what I know.', 'A câmera só o mostra do pescoço para baixo. Sem rosto para procurar, estou copiando a roupa: terno azul royal de três peças, sempre o mesmo. Em cada parte do molde escrevo o que sei.')] },
  sleeve: { n: x('Sleeve', 'Manga'), t: [
    x('Ordinary people find themselves in something impossible, and panic.', 'Gente comum se vê no meio de uma coisa impossível e entra em pânico.'),
    x('Then he walks in and shows that it was all for television. The terror stops at once. Even somebody who is hurt calms down.', 'Aí ele entra em cena e mostra que era tudo para a televisão. O pavor acaba na hora. Até quem está ferido se acalma.'),
    x('Most of them seem to know him. Some say they are fans.', 'Quase todos parecem conhecê-lo. Alguns dizem que são fãs.')] },
  vest: { n: x('Waistcoat', 'Colete'), t: [
    x('Each episode lasts 10 to 12 minutes and has a theme: the beach, pets, sweets. Other themes are cruel.', 'Cada episódio dura de 10 a 12 minutos e tem um tema: praia, bichos, doces. Outros temas são cruéis.'),
    x('He opens it on a bright yellow stage, among giant geometric shapes. Nobody has found out where that studio is.', 'Ele abre o episódio num palco amarelo vivo, entre formas geométricas gigantes. Ainda não descobrimos onde fica esse estúdio.'),
    x('I have watched them all again, only to get the buttons right.', 'Vi todos de novo, só para acertar os botões.')] },
  pocket: { n: x('Pocket', 'Bolso'), t: [
    x('The show has no cover of its own. It wears that of another series, and people open it by mistake.', 'O programa não tem capa própria. Usa a de outra série, e a pessoa abre por engano.'),
    x('It used to be a tape, then a DVD. In 2014 it was turning up in film rental machines and on video sites.', 'Já foi fita, depois DVD. Em 2014, aparecia em máquinas de alugar filme e em sites de vídeo.')] },
  legA: { n: x('Trousers, left', 'Calça, esquerda'), t: [
    x('We looked for the people who had been on the show. According to the records, every one of them died or went missing in the year of the recording.', 'Procuramos quem tinha aparecido no programa. Pelos registros, todos morreram ou sumiram no ano da gravação.'),
    x('The accounts of the deaths contradict each other. We opened the graves, and the bodies are not there.', 'Os relatos das mortes se contradizem. Abrimos os túmulos, e os corpos não estão lá.'),
    x('Apart from the show itself, nothing proves that it had a hand in it.', 'Fora o próprio programa, nada prova que ele tenha a ver com isso.')] },
  legB: { n: x('Trousers, right', 'Calça, direita'), t: [
    x('There are 38 seasons, enough to go back to 1976. But we have no proof that anybody saw an episode before 1993.', 'São 38 temporadas, o bastante para chegar a 1976. Mas não temos prova de que alguém tenha visto um episódio antes de 1993.'),
    x('In all that time he has never changed his suit. I like that about him.', 'Nesse tempo todo ele nunca trocou de terno. Gosto disso nele.')] },
}
const SHOES = { n: x('Shoes', 'Sapatos'), t: [
  x('Black and white, with punched toes. Only he could wear a pair like that.', 'Pretos e brancos, com furinhos no bico. Só ele mesmo para usar um par desses.'),
  x('Twice a week somebody checks that the robot still works. Without it the episodes would stay up, and more people would get to know the host.', 'Duas vezes por semana uma pessoa confere se o robô ainda funciona. Sem ele, os episódios ficariam no ar, e mais gente conheceria o apresentador.'),
  x('It would not be so bad.', 'Não seria tão ruim.')] }

export const view = () => readPage({
  id: '2030',
  name: x('Laugh is Fun', 'Rir é Divertido'),
  hook: x('A prank show whose host is only seen from the neck down. This page is the pattern of his suit, with notes by whoever is trying to find out who he is.', 'Um programa de pegadinhas cujo apresentador só aparece do pescoço para baixo. Esta página é o molde do terno dele, com as anotações de quem tenta descobrir quem ele é.'),
  author: 'PeppersGhost',
  acs: {
    contain: 'keter', origin: 'ours',
    why: {
      disrupt: x('Any video service will do. As soon as people change the way they watch things, it changes too.', 'Qualquer serviço de vídeo serve. Quando as pessoas mudam o jeito de assistir, ele muda junto.'),
      risk: x('Watching has no known harm. Those who take part come to a bad end, but nobody has proved that the show is to blame.', 'Assistir não tem dano conhecido. Quem participa tem um fim ruim, mas não se provou que a culpa é do programa.'),
    },
  },
  ours: x('Whoever makes the suit, the pattern, the notes and the growing fondness for the host are SCPVerse creations. In the file, they only study whether the show picks its victims from among those who watch it. The scenes of the pranks are violent, and we left them out.', 'Quem faz o terno, o molde, as anotações e o carinho cada vez maior pelo apresentador são criação do SCPVerse. Na ficha, só estudam se o programa escolhe as vítimas entre quem assiste. As cenas das pegadinhas são violentas, e nós deixamos de fora.'),
  next: { id: '096', name: x('The “Shy Guy”', 'O “Cara Tímido”'), why: x('This one does have a face. Nobody may see it.', 'Este tem rosto. Só que não se pode ver.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const ps = (a: Text[]) => a.map((q) => `<p>${t(q)}</p>`).join('')
    let n = 0
    const tag = (k: Text) => `<h2><b aria-hidden="true">${++n}</b>${t(k)}</h2>`
    const piece = (k: keyof typeof P) => `<section class="u-c is-${k}">${paper(k)}<div class="u-t"><i class="u-gap" aria-hidden="true"></i>${tag(P[k].n)}${ps(P[k].t)}</div><i class="u-pin" aria-hidden="true"></i><i class="u-pin is-2" aria-hidden="true"></i></section>`
    return `
    <header class="u-top"><p class="u-warn">${t(T.warn)}</p><h1>${T.h.map((w) => `<span>${t(w)}</span>`).join(' ')}</h1><p class="u-no">${t(T.no)}</p><p class="u-lead">${t(T.lead)}</p></header>
    <div class="u-table">
      <div class="u-row is-jacket"><p class="u-up">${t(T.up)}</p>${piece('left')}${piece('right')}</div>
      <div class="u-row is-mid">${piece('sleeve')}${piece('vest')}<div>${piece('pocket')}${shears()}</div></div>
      <div class="u-row is-legs">${piece('legA')}${piece('legB')}<section class="u-c is-lining">${paper('lining')}<div class="u-t">${tag(x('Lining: the class', 'Forro: a classe'))}${p.bar}</div><i class="u-pin" aria-hidden="true"></i></section></div>
      <div class="u-row is-feet">${shoes()}<section class="u-c is-shoes"><div class="u-t">${tag(SHOES.n)}${ps(SHOES.t)}</div></section></div>
    </div>
    <section class="u-end"><div class="u-chalk"><h2>${t(T.end)}</h2>${ps(T.last)}<p class="u-love">${t(T.love)}</p></div>${suit()}</section>
    <footer class="u-foot"><div class="u-label">${p.next}</div><div class="u-small"><p>${p.credit}</p><p>${p.ours}</p><p class="u-warn">${t(T.orig)}</p><p class="u-li">${p.source}${p.licence}</p></div></footer>`
  },
})
