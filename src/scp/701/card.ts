// SCP-701: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '701', contain: 'euclid', disrupt: 'vlam', risk: 'warning', origin: 'ours', why: { disrupt: x('An outbreak stays in one theatre, with its cast and its audience, though the play keeps turning up elsewhere.', 'O surto fica num teatro só, com o elenco e a plateia, embora a peça continue aparecendo em outros lugares.'), risk: x('About two productions in three end well. In the others people die.', 'Cerca de duas em cada três montagens terminam bem. Nas outras, há mortes.') } },
  button: 'f:M3.500 3Q12 0 20.500 3v9q-2 9-8.500 10.500Q5.500 21 3.500 12z;h:M6.500 10.500l4.500-2.500v3zM17.500 10.500L13 8v3zM8 18q4-6 8 0z',
  ink: '#55555f',
}
