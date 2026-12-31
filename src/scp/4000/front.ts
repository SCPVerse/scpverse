import './front.css'
import type { Front } from '../../ui/front'
import { listen, told } from './end'
import { FRONT } from './end-text'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
// the file forbids describing the place twice in the same words, so the cover does not either
const WAYS = [
  x('A forest outside our space, with a lit fireplace for a front door. In there nobody may be called by a name, or described twice in the same words.', 'Uma floresta fora do nosso espaço, que tem uma lareira acesa como porta de entrada. Lá ninguém pode ser chamado por um nome, nem descrito duas vezes com as mesmas palavras.'),
  x('Trees that no atlas shows, out past a burning hearth. Whoever goes in keeps their own name quiet and finds new words for everybody they meet.', 'Árvores que atlas nenhum mostra, para lá de um fogo aceso. Quem entra guarda o próprio nome e procura palavras novas para cada um que encontra.'),
  x('You go in by a fireplace and come out under the branches, up a brick shaft. Those who live there lost what they were called, and it is an offence to describe anyone in words already used.', 'Entra-se por uma lareira e sai-se debaixo dos galhos, por um tubo de tijolos. Quem mora lá perdeu o nome que tinha, e é uma ofensa repetir as palavras já usadas para descrever alguém.'),
]
let at = Math.floor(Math.random() * 3)
export const front: Front = {
  what: { get en() { return WAYS[at++ % 3].en }, get 'pt-BR'() { return WAYS[at++ % 3]['pt-BR'] } },
  ours: FRONT.ours,
  lay: 'left',
  page: {
    down: FRONT.down,
    body: told,
    mount: listen,
    end: { h: FRONT.h, p: FRONT.p, play: FRONT.play, tape: FRONT.tape },
  },
}
