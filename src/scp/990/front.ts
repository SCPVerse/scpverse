import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A man in a business suit who turns up only in the dreams of people who work at the Foundation. He says what is going to happen, and some of it has happened.', 'Um homem de terno que só aparece nos sonhos de quem trabalha na Fundação. Ele conta o que vai acontecer, e parte disso já aconteceu.'),
  lay: 'wide',
  at: '50% 100%',
  words: true,
}
