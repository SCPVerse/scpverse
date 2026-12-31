// SCP-1230: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '1230', contain: 'safe', disrupt: 'dark', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('It only works on the person who opens the book, one at a time.', 'Só age em quem abre o livro, uma pessoa por vez.'),
      risk: x('Most readers wake up well, but for one of them coming back was too hard.', 'A maioria acorda bem, mas para um leitor a volta foi difícil demais.'),
    },
  },
  button: 'f#4fae6b:M4 2.500h16v19H4z;s:M4 2.500h16v19H4zM8 2.500v19',
  ink: '#2f8a4c',
}
