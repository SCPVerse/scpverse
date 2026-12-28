import './f2800.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('Daniel MacIntyre is part cactus. He grows spines when he wants, feeds on light, talks to potted cacti and feels better when he can help somebody.', 'Daniel MacIntyre é parte cacto. Ele solta espinhos quando quer, se alimenta de luz, conversa com cactos em vasos e fica melhor quando pode ajudar alguém.'),
  lay: 'card',
  at: '40% 50%',
}
