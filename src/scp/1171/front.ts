import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('In a house in Australia, some windows are always fogged up, and somebody from another world writes on them. His name is Beauremont, he hates humans, and he thinks you are not one.', 'Numa casa da Austrália, algumas janelas vivem embaçadas, e alguém de outro mundo escreve nelas. Ele se chama Beauremont, odeia humanos e acha que você não é um.'),
  ours: x('What Beauremont writes here, the people around him, what you see and the ending were written by SCPVerse after the interview logs. It is a script: what you write stays in your browser. The prejudice belongs to the character.', 'O que Beauremont escreve aqui, as pessoas em volta dele, o que você vê e o fim são do SCPVerse, a partir dos registros de entrevista. É um roteiro: o que você escreve fica no seu navegador. O preconceito é do personagem.'),
  lay: 'card',
  at: '0% 0%',
  words: true,
}
