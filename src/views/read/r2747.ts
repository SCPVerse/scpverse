// SCP-2747 to read: the comments under a page that is no longer there. Seven are announced; six can be read.
// The space between two comments is the time between them, and the line on the left goes from the first one to its own answer.
// Left out on purpose: the titles, the real artists and sites of the file, the lyrics, a diagnosis, a death, the murders, the pressure on
// those questioned, the order about people. Kept for the end, and not commented on: the denial that comes from this very page.
import './r2747.css'
import type { AcsEntry } from '../../ui/acs-bar'
import { readPage } from '../../ui/read-page'
import type { Text } from '../../ui/scp-page'
import { earth, emblem, party, river, stars } from './r2747-drawings'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: x('7 comments on SCP-2747', '7 comentários sobre o SCP-2747'),
  day: x('14 June 2019', '14 de junho de 2019'),
  of: x('{n} out of 5 stars', '{n} de 5 estrelas'),
  back: x('answering Dora from 302, at 22:04', 'em resposta a Dora do 302, das 22h04'),
}
interface Said { who: Text; at: Text; gap: number; n?: number; p: Text[]; art?: () => string }
/** gap: minutes since the one before. */
const SAID: Said[] = [
  { who: x('Dora from 302', 'Dora do 302'), at: x('22:04', '22h04'), gap: 0, n: 5, p: [
    x('Five stars. Who took the page away? Yesterday I read it all, and today there is this black rectangle and the comments.', 'Cinco estrelas. Quem tirou a página daqui? Ontem eu li inteira, e hoje tem esse retângulo preto e os comentários.')] },
  { who: x('inkwell', 'tinteiro'), at: x('22:11', '22h11'), gap: 7, n: 4, art: river, p: [
    x('For anyone just arriving: the page was about reviews of books, films and games that never existed. The people who sign them swear they wrote nothing. The guess is that each work had something inside it that erases the story it gets into, and only the talk is left. The page explained that. It explained it almost too well.', 'Para quem chegou agora: a página era sobre resenhas de livros, filmes e jogos que nunca existiram. Quem assina jura que não escreveu nada. Acham que cada obra tinha dentro uma coisa que apaga a história onde entra, e só sobra a conversa. A página explicava isso. Explicava bem até demais.'),
    x('One star off because it hurried through the 1951 short story. A man goes down a river to deliver a present on a black mountain with horns, and he does not get there. That was the mountain, in the drawing that used to be where the black rectangle is.', 'Tirei uma estrela porque passou correndo pelo conto de 1951. O homem desce um rio para entregar um presente numa montanha preta, com chifres, e não chega. Era ela no desenho que ficava onde está o retângulo preto.')] },
  { who: x('nando saves first', 'nando salva antes'), at: x('22:26', '22h26'), gap: 15, n: 2, art: party, p: [
    x('What mountain? The drawing was the book from the game, black as coal, with thorns. You play six nameless people looking for a lost friend, and you have to gather the pieces of that book. I went back over the whole map. There are no pieces. Two stars, the music gave me a headache.', 'Que montanha? O desenho era o livro do jogo, preto feito carvão, com espinhos. Você joga com seis pessoas sem nome atrás de uma companheira perdida e precisa juntar os pedaços desse livro. Refiz o mapa inteiro. Não há pedaço. Duas estrelas, a música me deu dor de cabeça.')] },
  { who: x('Ilma', 'Ilma'), at: x('22:40', '22h40'), gap: 14, n: 5, art: emblem, p: [
    x('You two need glasses. It had seven sides! It was the obsidian emblem, the one that destroys whatever it touches. Seven characters spend the whole story after it, and the villain who has it never shows up. Lots of people wrote that one together, each in their own way, and the emblem was the same in all of them.', 'Vocês dois precisam de óculos. Tinha sete lados! Era o emblema de obsidiana, que destrói o que ele tocar. Sete personagens passam a história atrás dele, e o vilão que está com ele nunca aparece. Muita gente escreveu essa junto, cada um do seu jeito, e o emblema era igual em todas.')] },
  { who: x('Osório, retired', 'Osório, aposentado'), at: x('23:02', '23h02'), gap: 22, n: 4, art: earth, p: [
    x('It was the centre of the Earth, from the novel. A being in a dream describes the way down: six realms, and then a threshold of cold and silence. The man wakes up right there.', 'Era o centro da Terra, do romance. Um ser de sonho descreve a descida: seis reinos e depois um limiar de frio e silêncio. O homem acorda bem ali.'),
    x('I copied one sentence from the page: first the story inside disappears, then the one around it. It also said that programs look for conversations like this one, and that whatever they find gets altered. Now tell me, did any of you get to the last part? I did not.', 'Copiei uma frase da página: primeiro some a história de dentro, depois a que está em volta. Dizia também que programas procuram conversas como esta, e que o texto achado é trocado. Agora me digam, algum de vocês chegou à última parte? Eu não cheguei.')] },
  { who: x('Dora from 302', 'Dora do 302'), at: x('23:47', '23h47'), gap: 45, p: [
    x('I did not write that. What page?', 'Não fui eu que escrevi isso. Que página?')] },
]
const LAST = x('23:51', '23h51')
const GONE = x('A comment with nothing left in it', 'Um comentário em que não sobrou nada')

const WHY = {
  disrupt: x('It shows up on websites, forums, magazines and newspapers, in more than one language, and seems to erase the whole work.', 'Aparece em sites, fóruns, revistas e jornais, em mais de uma língua, e parece apagar a obra inteira.'),
  risk: x('The file mentions no injuries. The people whose names are used say they never wrote those things.', 'A ficha não fala de ferimento. Quem tem o nome usado diz que nunca escreveu aquilo.'),
}
const REACH = x('How far it reaches', 'Até onde chega'), NEAR = x('For whoever is near', 'Para quem está perto')
// The file has a label of its own, so the bar shows both as they are written. It draws no reasons beside those: the page does, below.
const acs: Omit<AcsEntry, 'id'> = {
  origin: 'ours', why: WHY,
  contain: { name: x('Keter', 'Keter'), say: x('Keter measures how hard it is to hold something. The threat level is a label of this file, which does not explain it. It used to say Euclid and Green, and both were crossed out.', 'Keter mede o trabalho que dá para conter. O nível de ameaça é um rótulo desta ficha, que não o explica. Antes ela dizia Euclid e verde, e os dois foram riscados.') },
  fields: [
    { name: x('Object class', 'Classe do objeto'), value: x('Keter', 'Keter') },
    { name: x('Threat level', 'Nível de ameaça'), value: x('Black', 'Preto') },
  ],
}

export const view = () => readPage({
  id: '2747',
  name: x('As below, so above', 'Como Abaixo, Assim Acima'),
  hook: x('Reviews and conversations about books, films and games that never existed. The people who sign them deny writing them.', 'Resenhas e conversas sobre livros, filmes e jogos que nunca existiram. Quem assina nega ter escrito.'),
  author: 'minmin',
  acs,
  ours: x('The missing page, the readers, what they say and their drawings are SCPVerse creations. The works they discuss are in the file, where the last appendix holds only a notice of lost data.', 'A página que sumiu, os leitores, as falas e os desenhos deles são criação do SCPVerse. As obras de que eles falam estão na ficha, em que o último apêndice só traz um aviso de dados perdidos.'),
  next: { id: '2602', name: x('Exbibliothetic', 'Ex-biblioteca'), why: x('There it is the other way round: one piece of information gets into everything people write.', 'Lá é o contrário: uma informação se mete em tudo o que se escreve.') },
  body: (L, p) => {
    const rate = (n: number) => stars(n, T.of[L].replace('{n}', String(n)))
    const said = (s: Said, k: number) => `<li class="z-c is-${k + 1}" style="--gap:${s.gap}">
      <div class="z-t"><p class="z-w"><b>${s.who[L]}</b> <time>${s.at[L]}</time>${s.n ? rate(s.n) : `<span class="z-to">${T.back[L]}</span>`}</p>${s.p.map((t) => `<p>${t[L]}</p>`).join('')}</div>${s.art ? s.art() : ''}</li>`
    return `
    <div class="z-gone" aria-hidden="true"></div>
    <div class="z-all">
      <h1>${T.h[L]}</h1><p class="z-day">${T.day[L]}</p>
      <ol class="z-list">${SAID.map(said).join('')}<li class="z-c is-7" style="--gap:4"><p class="z-w"><span class="z-gone" role="img" aria-label="${GONE[L]}"></span><time>${LAST[L]}</time></p></li></ol>
    </div>
    <footer class="z-foot">
      <div>${p.bar}<dl class="z-why"><div><dt>${REACH[L]}</dt><dd>${WHY.disrupt[L]}</dd></div><div><dt>${NEAR[L]}</dt><dd>${WHY.risk[L]}</dd></div></dl></div>
      <div class="z-small">${p.next}<p>${p.credit}</p><p>${p.ours}</p><p class="z-links">${p.source}${p.licence}</p></div>
    </footer>`
  },
})
