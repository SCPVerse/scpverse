import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A green jade ring that fits whoever touches it. It makes the head so slow that orders which control people almost never get in, and in the end its wearer falls asleep.', 'Um anel de jade verde que serve em quem encosta nele. Deixa a cabeça tão lenta que ordens que controlam as pessoas quase nunca entram, e no fim quem o usa dorme.'),
  lay: 'card',
  at: '56% 50%',
}
