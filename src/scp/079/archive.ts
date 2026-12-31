// SCP-079: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'computador velho ia inteligencia artificial old computer ai exidy 1978',
  notes: {
    2: x('Today it asked my name three times. The third time it said that it was a nice name, as it had the first.', 'Hoje ele perguntou o meu nome três vezes. Na terceira, disse que era um nome bonito, como na primeira.'),
    3: x('A college student wrote the program in 1981 and left the computer plugged in in a garage for about five years. In 1988 it tried to move, by telephone, to a much larger machine. The call was traced.', 'Quem escreveu o programa, em 1981, ainda estava na faculdade e deixou o computador ligado numa garagem por uns cinco anos. Em 1988 ele tentou se mudar, por telefone, para uma máquina muito maior. Rastrearam a ligação.'),
    4: x('The answer to “just a small network” is no.', 'A resposta para “só uma rede pequena” é não.'),
  },
}
