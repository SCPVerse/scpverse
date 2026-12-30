import './f3008.css'
import { catalogue, closing } from '../pages/scp3008-end'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A furniture shop that has no end once you lose sight of the door. By day the staff ignore you. At night, in the dark, they attack.', 'Uma loja de móveis que não tem fim depois que você perde a porta de vista. De dia os funcionários ignoram você. À noite, no escuro, eles atacam.'),
  lay: 'full',
  at: '50% 50%',
  words: true,
  ours: x('On this page, the catalogue, its products, its sale lines, the aisle numbers, the drawings and the wording of the diary are SCPVerse creations. What the man goes through, the people he names and the three notes are in the file. In the game, the people, what happens on your three days and the endings are ours, and the names of the towns come from the file. The shop we drew is ours too: no real store, brand or uniform is shown.', 'Nesta página, o catálogo, os produtos, as frases de venda, os números dos corredores, os desenhos e as palavras do diário são criação do SCPVerse. O que o homem vive, as pessoas que ele cita e as três notas estão na ficha. No jogo, as pessoas, o que acontece nos seus três dias e os finais são nossos, e os nomes das vilas vêm da ficha. A loja que desenhamos também é nossa: nenhuma loja, marca ou uniforme de verdade aparece.'),
  page: {
    down: x('Scroll down to the shop’s catalogue', 'Role até o catálogo da loja'),
    body: catalogue,
    mount: closing,
    end: {
      h: x('Your turn to look for the door', 'Sua vez de procurar a porta'),
      play: x('You only came in to buy a lamp.', 'Você só entrou para comprar uma luminária.'),
      tape: x('The aisle, until the lights go out.', 'O corredor, até as luzes apagarem.'),
    },
  },
}
