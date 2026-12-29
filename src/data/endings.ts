// R22: what is inside the closed envelope at the foot of a hard file (src/ui/envelope.ts). One entry for each number.
// `file` is only what the original article says; `readers` is how people read it, and every line there has to say that it is a
// reading. A theory with one known author goes in as "a common reading", in our words.
// Nothing here may answer what the file leaves open. Read the whole article, and our page, before writing one.
import type { Text } from '../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export interface Ending {
  file: Text[]
  readers: Text[]
  /** Pages of ours that the readings talk about. */
  see: { id: string; why: Text }[]
  /** Articles used here with their authors, from the licence box of each one. */
  by: Text
  /** Where the readers talk about it. */
  talk: string
}

export const ENDINGS: Record<string, Ending> = {
  // SCP-5000 by Tanhony, read whole on 28/12/2026, with the first page of its discussion
  '5000': {
    file: [
      x('In December 2019 a project called PNEUMA was working on a way to erase the memory of many people at once. For that it mapped the part of the mind that everybody shares, and something was discovered there. The file covers up what it was.', 'Em dezembro de 2019, um projeto chamado PNEUMA procurava um jeito de apagar a memória de muita gente de uma vez. Para isso, mapeou a parte da mente que todas as pessoas dividem, e alguma coisa foi descoberta ali. A ficha cobre o que era.'),
      x('The council that runs the Foundation held a vote, and all of them voted the same way. The file does not say on what. The Ethics Committee agreed. Then many people quit, until some files went out with the words “harden your hearts”. After those files, the resignations stopped.', 'O conselho que manda na Fundação fez uma votação, e todos votaram igual. A ficha não diz sobre o quê. O Comitê de Ética concordou. Muita gente pediu demissão, até chegarem uns arquivos com a frase “endureçam o coração”. Depois deles, as demissões pararam.'),
      x('Pietro only knows that the thing in the briefcase is not round and has to reach SCP-579. He goes down with it and does not survive the fall.', 'Pietro só sabe que a coisa na maleta não é redonda e precisa chegar ao SCP-579. Ele desce com ela e não sobrevive à queda.'),
      x('On 12 April 2020 the armour appears in a flash of light, with a body identical to his. The Pietro who works at the Foundation is alive and remembers none of it. His Site is one of those built to keep records safe when reality changes.', 'Em 12 de abril de 2020, a armadura aparece num clarão, com um corpo idêntico ao dele. O Pietro que trabalha na Fundação está vivo e não se lembra de nada. O Sítio dele é um dos que existem para guardar informação quando a realidade muda.'),
      x('The file never says why the Foundation did it.', 'A ficha nunca diz por que a Fundação fez isso.'),
    ],
    readers: [
      x('A common reading: PNEUMA found something alive in the mind of every person, passing itself off as part of us. Feeling pain, our own and that of others, would be its doing.', 'Uma leitura comum: o PNEUMA achou alguma coisa viva na mente de todas as pessoas, que se passa por parte de nós. Sentir dor, a nossa e a dos outros, seria obra dela.'),
      x('The files would have freed the staff from it. From then on they would look at the rest of mankind with disgust.', 'Os arquivos teriam livrado a equipe dessa coisa. Dali em diante, eles olhariam para o resto da humanidade com nojo.'),
      x('The clue is SCP-682, the reptile that hates all life. A captured soldier ends his interrogation with the same word the reptile uses in its interview: “disgusting”.', 'A pista é o SCP-682, o réptil que odeia toda a vida. Um soldado preso termina o interrogatório com “que nojo”. Em inglês, é a mesma palavra que o réptil usa na entrevista dele.'),
      x('Inside the briefcase would be SCP-055. All anybody can keep in mind about it is what it is not, and it is not round.', 'Dentro da maleta estaria o SCP-055. Dele, só dá para guardar na cabeça o que ele não é, e ele não é redondo.'),
      x('Putting 055 and 579 together would have undone everything. That would be why Pietro is alive.', 'Juntar o 055 com o 579 teria desfeito tudo. Por isso o Pietro estaria vivo.'),
      x('For some readers this is not a happy ending. If the thing exists, it may have led Pietro there to save itself. Others do not believe in it at all.', 'Para alguns leitores, isso não é um final feliz. Se a coisa existe, ela pode ter levado o Pietro até lá para se salvar. Outros nem acreditam nela.'),
    ],
    see: [
      { id: '682', why: x('The reptile and its interview', 'O réptil e a entrevista dele') },
      { id: '055', why: x('What slips out of every memory', 'O que não se consegue lembrar') },
    ],
    by: x('Based on SCP-5000 by Tanhony, SCP-055 by qntm and CptBellman, and SCP-682 by Dr Gears and Epic Phail Spy, from the SCP Wiki, {l}. The envelope and the summary are an SCPVerse creation, under the same licence.', 'Baseado no SCP-5000, de Tanhony, no SCP-055, de qntm e CptBellman, e no SCP-682, de Dr Gears e Epic Phail Spy, da SCP Wiki, {l}. O envelope e o resumo são criação do SCPVerse, sob a mesma licença.'),
    talk: 'https://scp-wiki.wikidot.com/forum/t-12932122/scp-5000',
  },
}
