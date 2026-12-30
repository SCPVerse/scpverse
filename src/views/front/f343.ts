import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('An old gentleman who walks through walls and seems to know about everything. Each person who meets him describes a different face. The staff nicknamed him “God”.', 'Um senhor que atravessa paredes e parece entender de tudo. Cada pessoa que o encontra descreve um rosto diferente. A equipe o apelidou de “Deus”.'),
  ours: x('The pad, the people, everything said here and what happens in the room are SCPVerse creations. The face you see is picked once and kept in this browser. What he is, the file leaves open, and so do we.', 'O bloco, as pessoas, tudo o que se diz aqui e o que acontece no quarto são criação do SCPVerse. O rosto que você vê é sorteado uma vez e fica guardado neste navegador. O que ele é, a ficha deixa em aberto, e nós também.'),
  lay: 'left',
  at: '50% 60%',
}
