import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A moray eel hundreds of kilometres long, in the Bay of Bengal. Whoever goes near it loses memories and picks up other people’s.', 'Uma moreia de centenas de quilômetros, na baía de Bengala. Quem chega perto dela perde lembranças e ganha as de outras pessoas.'),
  lay: 'full',
  at: '80% 60%',
}
