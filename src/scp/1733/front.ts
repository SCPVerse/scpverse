import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A recording of a basketball game from 2010. Every time it is played, something in the game has changed.', 'A gravação de um jogo de basquete de 2010. Cada vez que ela passa, alguma coisa no jogo mudou.'),
  ours: x('The people, the two teams, what you do at the desk and what happens in the recording here are SCPVerse creations. The original names a real game; we use no real team, player or place.', 'As pessoas, os dois times, o que você faz na mesa e o que acontece na gravação aqui são criação do SCPVerse. O original cita um jogo real; aqui não há time, jogador nem lugar de verdade.'),
  lay: 'card',
  words: true,
  // what the people in it feel is what the game is there to discover
  file: {
    about: [x('A digital recording of the first basketball game of a season, from October 2010. Each time it is played, something in it is different.', 'A gravação digital do primeiro jogo de basquete de uma temporada, de outubro de 2010. Cada vez que passa, alguma coisa nela está diferente.')],
    contain: [
      x('The recorder is kept in a secure video archive, and playing it is forbidden without permission from Dr. Geller.', 'O gravador fica num arquivo de vídeo protegido, e é proibido dar play sem autorização do Dr. Geller.'),
      x('The recorder is ordinary: other things recorded on it behave.', 'O aparelho é comum: outras gravações feitas nele se comportam.'),
    ],
  },
}
