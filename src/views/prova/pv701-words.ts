// SCP-701: every word of the chapter. The play inside the play is ours, in verse, in both languages; nothing here is
// taken from the article. A verse is a line of the book; `pen` is what stands under it in pencil, once somebody wrote it.
import type { Lang } from '../../i18n'
export type Text = Record<Lang, string>
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export type Who = 'z' | 'b' | 'h' | 'm' | 'n' | 'd' | 'f'
export interface Row { id: string; k: 'act' | 'dir' | 'who' | 'v' | 'cast'; t: Text; who?: 'z' | 'b'; /** First word she cannot find, when she cannot find it. */ gap?: number; pen?: Text; /** Words that get replaced: first, last. */ sub?: { from: Record<Lang, number>; t: Text } }
export type PageId = 'cast' | 'p1' | 'p2' | 'p3' | 'p4' | 'end'
const G = (n: string): Row => ({ id: n, k: 'who', t: x('GONZALO', 'GONZALO') })
const A = (n: string, more = false): Row => ({ id: n, k: 'who', t: more ? x('ANTONIO, hidden', 'ANTONIO, escondido') : x('ANTONIO', 'ANTONIO') })

export const PAGES: Record<PageId, Row[]> = {
  cast: [
    { id: 'c0', k: 'act', t: x('The Hanged King’s Tragedy', 'A Tragédia do Rei Enforcado') },
    { id: 'c1', k: 'dir', t: x('In five acts. The author is unknown.', 'Em cinco atos. Autor desconhecido.') },
    { id: 'c2', k: 'cast', t: x('Gonzalo, the king', 'Gonzalo, o rei'), pen: x('Zulmira', 'Zulmira') },
    { id: 'c3', k: 'cast', t: x('Antonio, a young lord', 'Antonio, um fidalgo'), pen: x('Breno', 'Breno') },
    { id: 'c4', k: 'cast', t: x('Isabella, the queen', 'Isabella, a rainha'), pen: x('Dalva', 'Dalva') },
    { id: 'c5', k: 'cast', t: x('Lodovico, a servant', 'Lodovico, um criado'), pen: x('Nestor', 'Nestor') },
  ],
  p1: [
    { id: 'a0', k: 'act', t: x('ACT I · Scene 1', 'ATO I · Cena 1') },
    { id: 'a1', k: 'dir', t: x('A hall. A table, a throne. The cook brings in the soup. A dog barks, offstage.', 'Uma sala. Uma mesa, um trono. Entra o cozinheiro com a sopa. Um cachorro late, fora de cena.') },
    G('a2'),
    { id: 'a3', k: 'v', who: 'z', t: x('My brother sleeps. The earth has made his bed.', 'Meu irmão dorme. A terra o tem por hóspede.') },
    { id: 'a4', k: 'v', who: 'z', t: x('He leaves to me the house, the cold, the throne.', 'Deixou-me a casa, o frio e este trono.'), sub: { from: { en: 8, 'pt-BR': 6 }, t: x('the chair', 'a cadeira') } },
    { id: 'a5', k: 'v', who: 'z', t: x('Let trumpets sound. Let thirty doves go free.', 'Toquem trombetas. Soltem trinta pombas.') },
    { id: 'a6', k: 'v', who: 'z', t: x('Let no one leave this table with a thirst.', 'Ninguém se erga desta mesa com sede.') },
    { id: 'a7', k: 'v', who: 'z', gap: 6, t: x('I raise my cup. A toast: to peace at home.', 'Eu ergo a taça. Um brinde: à paz da casa.') },
    A('a8'),
    { id: 'a9', k: 'v', who: 'b', t: x('The king is smiling. Look: he does not drink.', 'O rei sorri. Repare: não bebeu.') },
  ],
  p2: [
    { id: 'b0', k: 'act', t: x('ACT II · Scene 1', 'ATO II · Cena 1') },
    { id: 'b1', k: 'dir', t: x('The same hall, at night. The king and his servant.', 'A mesma sala, à noite. O rei e o criado.') },
    G('b2'),
    { id: 'b3', k: 'v', who: 'z', t: x('The queen has told her wine too many things.', 'A rainha falou demais ao vinho.') },
    { id: 'b4', k: 'v', who: 'z', t: x('A convent, then. And let them call her mad.', 'Mandem-na ao claustro. Digam que está louca.') },
    { id: 'b5', k: 'v', who: 'z', t: x('The envoy waits from Alagadda’s shore.', 'O embaixador de Alagadda me espera.') },
    A('b6', true),
    { id: 'b7', k: 'v', who: 'b', t: x('He orders much. To whom is he in debt?', 'Quem manda tanto, a quem será que deve?'), pen: x('One chair is short. The king will pay for it.', 'Falta uma cadeira. O rei a paga.') },
    G('b8'),
    { id: 'b9', k: 'v', who: 'z', gap: 0, t: x('I will not keep a traveller at the gate.', 'Não faço esperar quem veio de longe.'), pen: x('Then keep for him the chair where no one sits.', 'Guardem-lhe a cadeira que está vazia.') },
  ],
  p3: [
    { id: 'd0', k: 'act', t: x('ACT IV · Scene 1', 'ATO IV · Cena 1') },
    { id: 'd1', k: 'dir', t: x('The king, alone.', 'O rei, sozinho.') },
    G('d2'),
    { id: 'd3', k: 'v', who: 'z', gap: 0, t: x('I cannot now remember what came first.', 'Já não me lembro do que fiz primeiro.'), pen: x('The table’s long. The guests are all arrived.', 'A mesa é longa. Todos já chegaram.') },
    { id: 'd4', k: 'v', who: 'z', gap: 0, t: x('I know that it was night. I had a brother.', 'Sei que era noite, e que eu tinha um irmão.'), pen: x('Who owes will pay, and who has paid may sit.', 'Quem deve paga, e quem pagou se senta.') },
    { id: 'd5', k: 'v', who: 'z', gap: 0, t: x('If there is pardon, let it find me soon.', 'Se há perdão, que me venha sem demora.'), pen: x('Pray that my tribute will content the guest.', 'Que o meu tributo baste ao convidado.') },
    { id: 'd6', k: 'v', who: 'z', gap: 0, t: x('Open the door. I leave the way I came.', 'Abre-me a porta. Eu saio como entrei.'), pen: x('Now close the door. The king will not go out.', 'Fechem a porta. O rei não vai sair.') },
  ],
  p4: [
    { id: 'e0', k: 'act', t: x('ACT V · Scene 1', 'ATO V · Cena 1') },
    { id: 'e1', k: 'dir', t: x('The supper. Antonio holds a signed letter.', 'O jantar. Antonio traz uma carta assinada.') },
    A('e2'),
    { id: 'e3', k: 'v', who: 'b', t: x('It’s signed. My father’s blood is on the king.', 'Está assinado. O rei matou meu pai.') },
    G('e4'),
    { id: 'e5', k: 'v', who: 'z', gap: 0, t: x('I did. I ask no life of you. A door.', 'Fui eu. Não peço a vida. Peço a porta.') },
    A('e6'),
    { id: 'e7', k: 'v', who: 'b', t: x('The door is yours, then. Go, and go in peace.', 'Então a porta é sua. Vá em paz.') },
    G('e8'),
    { id: 'e9', k: 'v', who: 'z', t: x('Good night to everyone. And thank you all.', 'A todos, boa noite. E obrigado.') },
    { id: 'e10', k: 'dir', t: x('Music. They all dance.', 'Música. Todos dançam.') },
  ],
  end: [],
}
export const LEAVES: PageId[] = ['cast', 'p1', 'p2', 'p3', 'p4', 'end']
export const ROW = new Map(Object.values(PAGES).flat().map((r) => [r.id, r]))
export const pageOf = (id: string) => LEAVES.find((p) => PAGES[p].some((r) => r.id === id))!
/** What she says on her own if nobody gives her any nonsense. */
export const SOUP = x('soup', 'sopa')

// ---- people talking. `s` is how to say it, for the recording.
export interface Say { w: 'z' | 'b' | 'h' | 'm'; t: Text; s: string; low?: boolean; far?: boolean }
const s = (w: Say['w'], en: string, pt: string, how: string, o: Partial<Say> = {}): Say => ({ w, t: x(en, pt), s: how, ...o })
export const SAY = {
  // the dress rehearsal
  h1: s('h', 'Prompter, are you down there? Good. Book, pencil, torch. We have two cuts.', 'Ponto, está aí embaixo? Ótimo. Livro, lápis, lanterna. Temos dois cortes.', 'apressado, andando de um lado para o outro'),
  h2: s('h', 'First: the trumpets and the doves. We have no trumpet and we have no dove. Cross out the whole line.', 'Primeiro: as trombetas e as pombas. Não temos trombeta e não temos pomba. Risca a linha inteira.', 'prático, um pouco envergonhado do orçamento'),
  h3: s('h', 'Second: we have no throne. We have a chair. Cross out the throne.', 'Segundo: não temos trono. Temos uma cadeira. Risca o trono.', 'prático, conformado'),
  h3b: s('h', 'And write the chair underneath.', 'E escreve a cadeira embaixo.', 'ditando'),
  h4: s('h', 'If I cut it, it’s cut. The pencil wins.', 'Se eu cortei, está cortado. O lápis manda.', 'firme, frase que ele repete a vida toda'),
  h5: s('h', 'And that bell beside you brings the curtain down. Two rings. Only if there’s a fire, for the love of God.', 'E essa campainha do seu lado desce o pano. Dois toques. Só se pegar fogo, pelo amor de Deus.', 'nervoso, já imaginando o incêndio'),
  z1: s('z', 'Psst. Up here. I’m Zulmira.', 'Psiu. Aqui em cima. Sou a Zulmira.', 'sussurro alegre, agachada', { low: true }),
  z2: s('z', 'I’ll tell you something Heitor doesn’t know. I forget. It all goes dark, just like that.', 'Vou contar uma coisa que o Heitor não sabe. Eu esqueço. De repente apaga tudo.', 'sussurro, sem pena de si mesma', { low: true }),
  z3: s('z', 'Put your finger on the word and hold it there. I say whatever you whisper. So whisper it right.', 'Você põe o dedo na palavra e segura. Eu digo o que você soprar. Então sopra direito.', 'sussurro, meio ordem, meio brincadeira', { low: true }),
  h6: s('h', 'From the top! Nestor, not in tennis shoes. All right, in tennis shoes. Go!', 'Do começo! Nestor, de tênis não. Está bem, de tênis. Vai!', 'gritando do fundo da sala, desiste no meio'),
  zq: s('z', 'A toast to what?', 'Um brinde a quê?', 'entre os dentes, sem mexer a boca', { low: true }),
  zq2: s('z', 'The word. Your finger on the word.', 'A palavra. O dedo na palavra.', 'entre os dentes, aflita', { low: true }),
  h7: s('h', 'Prompter! She’s waiting!', 'Ponto! Ela está esperando!', 'do fundo da sala, impaciente'),
  h8: s('h', 'Yes! What a lovely silence.', 'Isso! Que silêncio bonito.', 'encantado, não percebeu nada'),
  h9: s('h', 'Zulmira! A toast to what?', 'Zulmira! Um brinde a quê?', 'espantado'),
  z4: s('z', 'I said what I was given!', 'Eu disse o que me deram!', 'alto, segurando o riso'),
  h10: s('h', 'Again, from the toast.', 'De novo, do brinde.', 'cansado, rindo um pouco'),
  z5: s('z', 'See? Nobody noticed.', 'Viu? Ninguém percebeu.', 'sussurro cúmplice', { low: true }),
  z6: s('z', 'Now give me some nonsense. Any word on that page. I want to see Heitor’s shoes jump.', 'Agora me sopra uma bobagem. Qualquer palavra dessa página. Quero ver o sapato do Heitor pular.', 'sussurro travesso', { low: true }),
  z7: s('z', 'That’s the right one. Nonsense, I said.', 'Essa é a certa. Bobagem, eu disse.', 'sussurro, rindo', { low: true }),
  b1: s('b', 'And do I drink to that as well?', 'E eu bebo a isso também?', 'seco, segurando o personagem para não rir'),
  h11: s('h', 'I give up. Five minutes, everybody.', 'Eu desisto. Cinco minutos para todo mundo.', 'derrotado, rindo'),
  z8: s('z', 'Write my nonsense down, under the toast. I want to laugh at it on Saturday.', 'Anota a minha bobagem aí, embaixo do brinde. Quero rir dela no sábado.', 'sussurro feliz', { low: true }),
  h12: s('h', 'Prompter, before you go: write in whatever changed today. That book is our memory.', 'Ponto, antes de ir: passa a limpo o que mudou hoje. Esse livro é a nossa memória.', 'de saída, apagando luzes', { far: true }),
  h13: s('h', 'And the speech about the chair, the ambassador’s chair. It was wonderful today.', 'E a fala da cadeira, a do embaixador. Ficou ótima hoje.', 'natural, como quem lembra de uma coisa qualquer', { far: true }),
  // Thursday, before the doors open
  z9: s('z', 'May I ask you something silly?', 'Posso perguntar uma coisa boba?', 'baixo, sentada na beira do palco', { low: true }),
  z10: s('z', 'The speech about the ambassador’s chair. Is it new? I don’t remember it from the beginning. Look for it, would you?', 'A fala da cadeira do embaixador. É nova? Eu não me lembro dela no começo. Procura para mim?', 'baixo, com medo da resposta', { low: true }),
  z11: s('z', 'There it is. And it was always there?', 'Está aí mesmo. E sempre esteve?', 'baixo, quase aliviada', { low: true }),
  z12: s('z', 'If it’s in the book, it’s in the book. It’s my head, then.', 'Se está no livro, está no livro. Então é a minha cabeça.', 'baixo, tentando brincar', { low: true }),
  z13: s('z', 'Twenty-two years ago I walked off a stage in the middle of the last scene. I chose this play because it ends in a pardon.', 'Há vinte e dois anos eu saí de um palco no meio da última cena. Escolhi esta peça porque ela acaba em perdão.', 'baixo, simples, sem drama', { low: true }),
  z14: s('z', 'I want to hear “go in peace” with people in the seats.', 'Quero ouvir “vá em paz” com gente na plateia.', 'baixo, como quem confessa um desejo pequeno', { low: true }),
  h14: s('h', 'Who put another chair at the table? Fine, leave it. There was always one more.', 'Quem pôs mais uma cadeira na mesa? Está bem, deixa. Sempre teve uma a mais.', 'irritado e, no meio da frase, perfeitamente tranquilo'),
  h17: s('h', 'And tonight we go by the pencil, all right? That’s how the cast has learned it.', 'E hoje vale o que está a lápis, ouviu, ponto? O elenco decorou assim.', 'já saindo, por cima do ombro, como quem lembra uma regra velha'),
  zr1: s('z', 'It fitted.', 'Encaixou.', 'sussurro contente', { low: true }),
  zr2: s('z', 'Was that it? They looked at me strangely.', 'Era isso? Eles me olharam torto.', 'sussurro inseguro', { low: true }),
  zr4: s('z', 'They looked at me strangely. They were waiting for the one in pencil.', 'Eles me olharam torto. Esperavam a que está a lápis.', 'sussurro inseguro, sem culpar o ponto', { low: true }),
  zr3: s('z', 'You are terrible.', 'Você não presta.', 'sussurro, segurando o riso', { low: true }),
  zl: s('z', 'It’s gone. Whisper.', 'Apagou. Sopra.', 'sussurro rápido', { low: true }),
  zl2: s('z', 'Please. Any line.', 'Por favor. Qualquer uma.', 'sussurro aflito', { low: true }),
  z15: s('z', 'He let the music in too soon. There were two lines left.', 'Ele soltou a música antes. Faltavam duas falas.', 'baixo, sem fôlego, sorrindo por educação', { low: true }),
  z16: s('z', 'I’ll get there on Saturday.', 'Sábado eu chego lá.', 'baixo, decidida', { low: true }),
  h15: s('h', 'Prompter, write in the king’s speech, the one where he is alone. It went beautifully. Just like the book.', 'Ponto, passa a limpo a fala do rei, aquela em que ele fica sozinho. Saiu linda hoje. Igualzinha ao livro.', 'feliz, de saída', { far: true }),
  // Saturday
  z17: s('z', 'It’s full. There are people standing. Stay with me, all right?', 'Está cheio. Tem gente em pé. Fica comigo, está bem?', 'baixo, animada e com medo', { low: true }),
  zs1: s('z', 'Nobody laughed.', 'Ninguém riu.', 'sussurro, confusa', { low: true }),
  zs2: s('z', 'I said it right. Didn’t I?', 'Eu disse certo. Não disse?', 'sussurro, confusa', { low: true }),
  zs3: s('z', 'Is somebody walking with me?', 'Tem alguém andando comigo?', 'sussurro, sem querer olhar', { low: true }),
  so: s('b', 'And so it shall be.', 'E assim será.', 'solene, sem emoção nenhuma, no ritmo de uma reza'),
  // after the torch falls
  z18: s('z', 'Prompter?', 'Ponto?', 'baixo, perdida', { low: true }),
  z19: s('z', 'I can’t find my line. I can only find theirs.', 'Eu não acho a minha fala. Só acho a deles.', 'baixo, assustada, ainda educada', { low: true }),
  z20: s('z', 'The one that was there before. The printed one.', 'A que estava aí antes. A impressa.', 'baixo, pedindo', { low: true }),
  z21: s('z', 'Wait until they breathe. Then whisper.', 'Espera eles respirarem. Aí você sopra.', 'baixo, tentando pensar', { low: true }),
  z22: s('z', 'Yes. That one is mine.', 'Isso. Essa é minha.', 'baixo, reconhecendo a fala', { low: true }),
  z23: s('z', 'I’m here. Beside you. Bring the curtain down.', 'Estou aqui, do seu lado. Desce o pano.', 'baixo, sem fôlego', { low: true }),
  z24: s('z', 'The bell. Two rings.', 'A campainha. Dois toques.', 'baixo, urgente e calma', { low: true }),
  // the bell too soon
  hx1: s('h', 'Who rang? Is there a fire? No? Then up with it!', 'Quem tocou? Pegou fogo? Não? Então sobe!', 'gritando, em pânico, depois só bravo'),
  hx2: s('h', 'Prompter! There is a paying audience! Up, up, from where we were!', 'Ponto! Tem gente que pagou! Sobe, sobe, de onde parou!', 'grito sussurrado, desesperado'),
  // the ends
  h16: s('h', 'Who was it? Who rang?', 'Quem foi? Quem tocou?', 'atrás do pano, abafado', { far: true }),
  b2: s('b', 'Why did we stop? It was going the way it always goes.', 'Por que parou? Estava indo como sempre foi.', 'atrás do pano, abafado, sinceramente sem entender', { far: true }),
  m1: s('m', 'Good evening. That book is on a list of mine. I have to take it with me.', 'Boa noite. Esse livro está numa lista minha. Preciso levar comigo.', 'gentil, cansado, sem ameaça'),
  z25: s('z', 'Five minutes, sir. I have a line left.', 'Cinco minutos, moço. Falta uma fala.', 'firme, sem levantar a voz'),
  m2: s('m', 'Five minutes.', 'Cinco minutos.', 'depois de pensar, baixo'),
  z26: s('z', 'Give me mine. The one with the door.', 'Me dá a minha. A da porta.', 'baixo, calma', { low: true }),
  z27: s('z', 'Now his. You say it.', 'Agora a dele. Diz você.', 'baixo, quase sem voz', { low: true }),
  z28: s('z', 'Twenty-two years to say this: thank you, and good night.', 'Vinte e dois anos para dizer isto: obrigada, e boa noite.', 'devagar, feliz, para a sala vazia'),
  z29: s('z', 'Good afternoon. Do you work here?', 'Boa tarde. Você é da casa?', 'simpática, como quem fala com um estranho'),
  z30: s('z', 'They say the play stopped halfway last night. I don’t remember a thing. Not even the rehearsals.', 'Dizem que ontem a peça parou no meio. Eu não me lembro de nada. Nem dos ensaios.', 'leve, um pouco envergonhada'),
  z31: s('z', 'Who is going to be the prompter? They should know that I forget.', 'Quem vai ser o ponto? É bom avisar que eu esqueço.', 'prática, sem saber com quem está falando'),
  z32: s('z', 'I say whatever they whisper. So let them whisper it right.', 'Eu digo o que me soprarem. Então que soprem direito.', 'meio ordem, meio brincadeira, igual à primeira noite'),
} satisfies Record<string, Say>
export type SayKey = keyof typeof SAY

/** Said once, by whoever is reading. No voice. */
export const ME = { book: x('It’s in the book.', 'Está no livro.'), mine: x('It is all in my handwriting.', 'A letra é toda minha.'), always: x('It was always like this.', 'Sempre foi assim.') }

export const UI = {
  h1: x('The Prompter', 'O ponto'),
  lead: x('Under the stage, somebody holds the text for whoever forgets it.', 'Embaixo do palco, alguém segura o texto para quem esquece.'),
  open: x('Open the book', 'Abrir o livro'),
  time: x('About fifteen minutes. Your place is kept at the end of each night. The original record ends badly, and this story does not show how.', 'Uns quinze minutos. No fim de cada noite, fica guardado onde você parou. O registro original termina mal, e esta história não mostra como.'),
  n1: x('Dress rehearsal', 'Ensaio geral'), n2: x('Thursday, opening night', 'Quinta, a estreia'), n3: x('Saturday, full house', 'Sábado, casa cheia'),
  c1: x('Dress rehearsal. Saturday is eleven days away.', 'Ensaio geral. Faltam onze dias para o sábado.'),
  c2: x('Thursday. Tonight the play opens.', 'Quinta-feira. Hoje é a estreia.'),
  c3: x('Saturday. Every seat is sold.', 'Sábado. Não sobrou lugar.'),
  c4: x('Sunday, in the afternoon.', 'Domingo, de tarde.'),
  stage: x('The stage, seen from the prompter’s box: boots, hems, boards.', 'O palco visto da caixa do ponto: botas, barras de roupa, tábuas.'),
  book: x('The book of the play. Arrows go from word to word, Space whispers the word. With the pencil, hold Space to draw. Page Up and Page Down turn the page.', 'O livro da peça. As setas andam de palavra em palavra, Espaço sopra a palavra. Com o lápis, segure Espaço para riscar. Page Up e Page Down viram a página.'),
  bell: x('Curtain bell', 'Campainha do pano'), plate: x('CURTAIN', 'PANO'),
  next: x('Turn the page', 'Virar a página'), prev: x('Turn back a page', 'Voltar a página'),
  ink: x('printed', 'impresso'), pen: x('in pencil', 'a lápis'),
  cut: x('Cross out', 'Riscar'), write: x('Write', 'Escrever'),
}

/** The last sheet, one per end. The voice is the Foundation's, except for what is in pencil. */
export const END = {
  ink: {
    h: x('Received, one book', 'Recebido, um livro'),
    p: [
      x('Paperback edition of 1965, annotated in pencil. Performance stopped before the last act by the prompter, who brought the curtain down with the leading player on this side of it.', 'Edição popular de 1965, anotada a lápis. Apresentação interrompida antes do último ato pelo ponto, que desceu o pano com a atriz principal do lado de cá.'),
      x('The cast maintains that nothing in the text had changed. The leading player asked for five minutes before giving the book up. They were granted.', 'O elenco afirma que nada mudou no texto. A atriz principal pediu cinco minutos antes de entregar o livro. Foram dados.'),
    ],
  },
  bell: {
    h: x('Received, one book', 'Recebido, um livro'),
    p: [
      x('Paperback edition of 1965, annotated in pencil. Performance stopped before the last act: the curtain came down, rung twice from the prompter’s box.', 'Edição popular de 1965, anotada a lápis. Apresentação interrompida antes do último ato: o pano desceu, com dois toques dados na caixa do ponto.'),
      x('Nobody was hurt. The leading player does not remember the last two weeks. She has asked to keep the part.', 'Ninguém se feriu. A atriz principal não se lembra das duas últimas semanas. Pediu para continuar no papel.'),
    ],
  },
  none: {
    h: x('Statement of the prompter', 'Depoimento do ponto'),
    p: [
      x('Performance interrupted by the Foundation at the start of the last act. One book recovered, edition of 1965, annotated in pencil in a single handwriting. It is kept behind three locks.', 'Apresentação interrompida pela Fundação no começo do último ato. Recolhido um livro, edição de 1965, anotado a lápis por uma só mão. Está guardado atrás de três fechaduras.'),
      x('Asked when the text was changed, the prompter answered:', 'Quando perguntaram em que dia o texto mudou, o ponto respondeu:'),
    ],
  },
  sat: x('Go back to Saturday', 'Voltar ao sábado'),
  again: x('Open the book at the rehearsal', 'Abrir o livro no ensaio'),
}

/** Who they are, for the recording. */
export const CAST: Record<Say['w'], string> = {
  z: 'Zulmira, mulher, 71 anos, atriz de teatro de bairro. Voz baixa e quente, um pouco rouca, dicção clara de quem já pisou em palco grande. Fala sorrindo, sem pressa, e engole o fim da frase quando a memória falha',
  b: 'Breno, homem, 33 anos, ator que sabe tudo de cor. Voz clara e firme, postura de palco, certeza demais. Nunca hesita',
  h: 'Heitor, homem, 48 anos, diretor de teatro de bairro. Voz aguda e rápida, sempre meio sem fôlego, começa bravo e termina pedindo desculpa',
  m: 'O homem da última fila, homem, 56 anos, agente da Fundação à paisana. Voz grave, educada, cansada. Fala pouco e não levanta o tom',
}
