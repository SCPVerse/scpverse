import './f4000.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
// the file forbids describing the place twice in the same words, so the cover does not either
const WAYS = [
  x('A forest outside our space, reached through a lit fireplace. In there nobody may be called by a name, or described twice in the same words.', 'Uma floresta fora do nosso espaço, que se alcança por uma lareira acesa. Lá ninguém pode ser chamado por um nome, nem descrito duas vezes com as mesmas palavras.'),
  x('Trees that are on no map, on the far side of a burning hearth. Whoever goes in keeps their own name quiet and finds new words for everybody they meet.', 'Árvores que não estão em mapa nenhum, do outro lado de um fogo aceso. Quem entra guarda o próprio nome e procura palavras novas para cada um que encontra.'),
  x('You go in by a fireplace and come up in the woods, out of a well. Those who live there lost what they were called, and it is an offence to describe anyone in words already used.', 'Entra-se por uma lareira e chega-se à mata por dentro de um poço. Quem mora lá perdeu o nome que tinha, e é uma ofensa repetir as palavras já usadas para descrever alguém.'),
]
let at = Math.floor(Math.random() * 3)
export const front: Front = {
  what: { get en() { return WAYS[at++ % 3].en }, get 'pt-BR'() { return WAYS[at++ % 3]['pt-BR'] } },
  ours: x('The verses, the words, the things you find there and the ending are SCPVerse creations. Some things differ from the file.', 'Os versos, as palavras, as coisas que você encontra ali e o fim são criação do SCPVerse. Algumas coisas são diferentes da ficha.'),
  lay: 'left',
}
