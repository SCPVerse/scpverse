import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A small rubber ball that comes back at least twice as high from every bounce. Loose in a city, it went over 100 km/h.', 'Uma bolinha de borracha que volta de cada quique pelo menos no dobro da altura. Solta numa cidade, passou de 100 km/h.'),
  ours: x('The test place, Creusa and the way the ball is stopped are SCPVerse creations.', 'O lugar do teste, a Creusa e o jeito de parar a bola são criação do SCPVerse.'),
  lay: 'side',
  at: '0% 50%',
}
