import './f093.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A red stone disc that changes colour in each person’s hand. Whoever holds it can walk through a mirror and come out in an empty country.', 'Um disco de pedra vermelha que muda de cor na mão de cada pessoa. Quem o segura consegue atravessar um espelho e sair num país vazio.'),
  lay: 'card',
}
