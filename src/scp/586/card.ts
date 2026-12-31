// SCP-586: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  // The file writes this word where the class goes and never says which one was meant. The page swaps one word in each reason, on purpose.
  acs: {
    id: '586', contain: { name: x('Scarf', 'Scarf'), say: x('The thing you wear round your neck. It is the word written in the file where the class should be, and the file never says which one was meant.', 'Cachecol, em inglês. É a palavra que está na ficha no lugar da classe, e a ficha nunca diz qual era para ser.') }, origin: 'ours',
    why: {
      disrupt: x('Distance changes nothing. The sentence only has to be about it, even from another place.', 'A distância não muda nada. Basta a frase ser sobre ele, mesmo escrita em outro lugar.'),
      risk: x('Nobody gets hurt. One word on the paper is not the one they meant.', 'Ninguém se machuca. Só sai no papel uma palavra que a pessoa não queria.'),
    },
  },
  button: 'f#a9cfa4:M4 15L8 6l9-3 4.500 7-4 9-9.500 2z;l:M8 13l3-1.500 2 2 3.500-2',
  ink: '#9cc49a',
}
