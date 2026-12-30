import './f087.css'
import { dress } from '../prova/pvfimescada'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A dark staircase with no end in sight. Down below a child seems to be calling for help, and nobody who went down got any closer.', 'Uma escada escura que ninguém viu acabar. Lá embaixo parece haver uma criança pedindo socorro, e quem desceu nunca chegou mais perto.'),
  ours: x('The staircase you walk, the lamp, the words, the sounds and some of what you do there are SCPVerse creations. The three descents follow exploration documents I, II and III, much shortened and with changes.', 'A escada que você desce, a lâmpada, as frases, os sons e parte do que você faz nela são criação do SCPVerse. As três descidas seguem os documentos de exploração I, II e III, bem encurtados e com mudanças.'),
  lay: 'left',
  at: '50% 100%',
  page: {
    down: x('Scroll down to read what was found on the way down', 'Role para ler o que se achou na descida'),
    wear: ({ root, L, onEnd }) => onEnd(dress(root, L).off),
    end: { h: x('The door is open', 'A porta está aberta'), play: x('Go down with a lamp. The stairs do not end. The lamp does.', 'Desça com uma lâmpada. A escada não acaba. A lâmpada, sim.'), tape: x('A short film. You only watch.', 'Um filme curto. É só assistir.') },
  },
}
