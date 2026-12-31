import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A polite man with metal arms and legs who remembers every word he reads. Paper, wood and anything else that comes from a plant crumbles when he touches it.', 'Um homem educado, de braços e pernas de metal, que lembra cada palavra que lê. Papel, madeira e tudo o que vem de planta se desfaz quando ele encosta.'),
  lay: 'full',
  at: '74% 40%',
}
