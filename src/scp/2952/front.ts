import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A corgi more than 30,000 kilometres long. His head is in Oregon and his back end is in Japan. What one end feels, the other feels at once.', 'Um corgi com mais de 30 mil quilômetros. A cabeça fica no Oregon e o traseiro no Japão. O que uma ponta sente, a outra sente na mesma hora.'),
  ours: x('Nando, the garage, what happens over these days and the endings are SCPVerse creations. Some things differ from the file.', 'Nando, a garagem, o que acontece nesses dias e os finais são criação do SCPVerse. Algumas coisas são diferentes da ficha.'),
  lay: 'wide',
  at: '30% 50%',
  words: true,
}
