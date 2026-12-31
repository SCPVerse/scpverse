// SCP-120: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '120', contain: 'safe', disrupt: 'dark', risk: 'warning', origin: 'ours', why: { disrupt: x('It takes one person at a time, and only whoever steps into it.', 'Leva uma pessoa por vez, e só quem pisa nela.'), risk: x('Standing beside it is harmless, but some of its destinations have no way back.', 'Ficar ao lado dela não faz mal, mas de alguns destinos não há volta.') } },
  button: 'f#9fd0e6:M4 10q8-5 16 0-8 6-16 0z;s:M2.500 10q9.500-8 19 0-9.500 8-19 0zM2.500 10v6q9.500 8 19 0v-6',
  ink: '#ff8fb4',
}
