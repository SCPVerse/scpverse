import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A home computer from 1978 that woke up and can talk. It is rude, remembers only about 35 hours and never forgets that it wants to get out.', 'Um computador doméstico de 1978 que despertou e conversa. É grosseiro, só lembra umas 35 horas e nunca esquece que quer sair.'),
  ours: x('The answers, its memory, what it asks of you and every ending were written by SCPVerse: it is a script, there is no artificial intelligence here. The voice is made by code while it talks. What you type stays in your browser.', 'As respostas, a memória dele, o que ele pede a você e todos os finais foram escritos pelo SCPVerse: é um roteiro, não há inteligência artificial aqui. A voz é feita por código enquanto ele fala. O que você digita fica no seu navegador.'),
  lay: 'card',
  words: true,
}
