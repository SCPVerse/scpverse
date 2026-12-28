import './f860.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A blue key that opens any door in the place marked on it. The door then leads to a forest with blue mist and one narrow trail, and shuts behind whoever goes in.', 'Uma chave azul que abre qualquer porta do lugar marcado nela. A porta passa a dar numa floresta de névoa azul, com uma trilha estreita, e se fecha atrás de quem entra.'),
  lay: 'wide',
  at: '50% 100%',
}
