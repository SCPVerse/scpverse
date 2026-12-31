import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('Somebody without a body, who lives in written stories. In any of them he turns up as a minor character called Fred. In a blank journal, he answers whoever writes to him.', 'Alguém sem corpo, que vive em histórias escritas. Em qualquer uma ele aparece como um personagem secundário chamado Fred. Num caderno em branco, ele responde a quem escreve.'),
  lay: 'card',
  words: true,
}
