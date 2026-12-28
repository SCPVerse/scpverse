import './f3008.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A furniture shop that has no end once you lose sight of the door. By day the staff ignore you. At night, in the dark, they attack.', 'Uma loja de móveis que não tem fim depois que você perde a porta de vista. De dia os funcionários ignoram você. À noite, no escuro, eles atacam.'),
  lay: 'full',
  at: '50% 50%',
  words: true,
}
