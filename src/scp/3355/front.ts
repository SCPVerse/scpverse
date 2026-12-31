import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A computer from 1987, left running in a shelter near Chicago. It was told to look after the city, and it diverts parcels to families with little money.', 'Um computador de 1987, esquecido ligado num abrigo perto de Chicago. Recebeu a ordem de cuidar da cidade e desvia encomendas para famílias com pouco dinheiro.'),
  ours: x('The addresses, the boxes, the people, all the speech and the way you do things here are SCPVerse creations. Some things differ from the file.', 'Os endereços, as caixas, as pessoas, todas as falas e o jeito de fazer as coisas aqui são criação do SCPVerse. Algumas coisas são diferentes da ficha.'),
  lay: 'side',
  at: '84% 40%',
  words: true,
}
