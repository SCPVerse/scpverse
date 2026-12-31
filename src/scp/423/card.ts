// SCP-423: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '423', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('He only moves between books less than a metre apart.', 'Só passa de um livro para outro a menos de um metro.'),
      risk: x('He lives inside the story and does nothing to whoever reads it.', 'Vive dentro da história e não faz nada com quem lê.'),
    },
  },
  button: 'f:M4 2h16v20H4z;l:M7.500 7h9M7.500 11h9M7.500 15h5;c#5d86d8:15.500,17.500,2',
  ink: '#2b4a8f',
}
