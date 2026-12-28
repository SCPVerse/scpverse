import './f079.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A home computer from 1978 that woke up and can talk. It is rude, remembers only about 35 hours and never forgets that it wants to get out.', 'Um computador doméstico de 1978 que despertou e conversa. É grosseiro, só lembra umas 35 horas e nunca esquece que quer sair.'),
  lay: 'card',
  words: true,
}
