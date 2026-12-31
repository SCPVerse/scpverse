import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A blue key that opens any door in the place marked on it. The door then leads to a forest with blue mist and one narrow trail, and shuts behind whoever goes in.', 'Uma chave azul que abre qualquer porta do lugar marcado nela. A porta passa a dar numa floresta de névoa azul, com uma trilha estreita, e se fecha atrás de quem entra.'),
  ours: x('Control’s words, what you see in the wood and the numbers on the key are SCPVerse creations. Where the file says nothing, we made our own guess.', 'As falas do Controle, o que você vê na floresta e os números da chave são criação do SCPVerse. Onde a ficha não conta, o palpite é nosso.'),
  lay: 'wide',
  at: '50% 100%',
}
