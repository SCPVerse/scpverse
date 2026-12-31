// SCP-168: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '168', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It is a calculator, and it only talks to whoever is in the room.', 'É uma calculadora, e só conversa com quem está na sala.'),
      risk: x('The most it ever did was turn a table over, with nobody in the room.', 'O máximo que fez foi virar uma mesa, quando não havia ninguém na sala.'),
    },
  },
  button: 'f:M4 1.500h16v21H4z;h:M7 4.500h10v5H7zM7 12.500h2.500V15H7zM10.750 12.500h2.500V15h-2.500zM14.500 12.500H17V15h-2.500zM7 17h2.500v2.500H7zM10.750 17h2.500v2.500h-2.500zM14.500 17H17v2.500h-2.500z',
  ink: '#b3c23a',
}
