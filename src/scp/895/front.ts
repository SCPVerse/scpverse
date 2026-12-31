import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A closed oak coffin that does nothing to whoever is in the room with it. On film the picture comes out changed, and it gets worse the closer the camera is.', 'Um caixão de carvalho fechado, que não faz nada com quem está na sala. Filmada, a imagem sai alterada, e piora quanto mais perto está a câmera.'),
  lay: 'wide',
  at: '50% 60%',
}
