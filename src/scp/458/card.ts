// SCP-458: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '458', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('It is one box, and it answers one pair of hands at a time.', 'É uma caixa só, e responde a um par de mãos por vez.'), risk: x('It is pizza, made only with what a person can eat, and it sits in the staff canteen with no restriction.', 'É pizza, feita só com o que gente pode comer, e fica na copa sem restrição nenhuma.') } },
  button: 'f#f3c94b:M2 6.500q10-6 20 0L12 23z;f:M2 6.500Q12 .5 22 6.500l-1 2.300q-9-4.800-18 0z;c#d8492e:9.500,11,1.700;c#d8492e:14.500,10.500,1.700;c#d8492e:12,16,1.600',
  ink: '#c8452e',
}
