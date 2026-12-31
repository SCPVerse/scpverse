// SCP-179: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '179', clear: 5, contain: 'thaumiel', struck: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('She only points. What she points at is another matter.', 'Ela só aponta. O que ela aponta já é outro assunto.'), risk: x('She has never hurt anyone, and only one small probe has ever come close.', 'Ela nunca machucou ninguém, e só uma pequena sonda chegou perto.') } },
  button: 'c#f3b53f:18,18,6;c:7.500,5,2.700;s:M7.500 8v13M7.500 11.500L19 6M7.500 11.500L3 16',
  ink: '#f7b98a',
}
