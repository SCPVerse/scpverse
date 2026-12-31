// SCP-1193: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '1193', contain: 'safe', disrupt: 'vlam', risk: 'notice', origin: 'ours', why: { disrupt: x('What reaches the surface is a hand under a drain, one telephone and the tremors that the seismographs nearby pick up.', 'O que chega à superfície é uma mão embaixo de um ralo, um telefone e os tremores que os sismógrafos de perto registram.'), risk: x('He threatens nobody. He is bored, confused, and apologises.', 'Ele não ameaça ninguém. Está entediado, confuso e pede desculpa.') } },
  button: 'f#f5c518:M2 9q10-9 20 0l-1 4.500-5.500-1V9.500q-3.500-1.500-7 0v3L3 13.500zM8 13h8l4 9H4z;d:12,17.500,2.400',
  ink: '#f5c518',
}
