import './f003.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A living circuit board made of nail, hair and insect shell. When it gets cold, it grows and changes everything around it.', 'Uma placa de circuito viva, feita de unha, cabelo e casca de inseto. Quando esfria, ela cresce e transforma tudo em volta.'),
  lay: 'full',
  at: '100% 50%',
}
