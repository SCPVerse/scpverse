import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A ball that can turn into anything and only wants to scare people. It learned how from cheap horror films, so it is terrible at it.', 'Uma bola que vira qualquer coisa e só quer assustar as pessoas. Aprendeu com filmes de terror baratos, por isso assusta muito mal.'),
  lay: 'side',
  at: '50% 60%',
}
