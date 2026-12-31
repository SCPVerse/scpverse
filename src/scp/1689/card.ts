// SCP-1689: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '1689', clear: 3, contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('It is one sack, and tied with its mouth up it stays one sack.', 'É um saco só, e amarrado com a boca para cima ele continua sendo um saco só.'), risk: x('The potatoes are ordinary food. The danger is only for whoever goes in: the way back closes.', 'As batatas são comida comum. O perigo é só para quem entra: o caminho de volta se fecha.') } },
  button: 'f:M8 6.500q-7 6-4.500 14 8.500 3.500 17 0 2.500-8-4.500-14zM7.500 1.500L12 4l4.500-2.500V5h-9z;c#b98a4a:9.500,15,2.700;c#b98a4a:14.800,14,2.500',
  ink: '#b98a4a',
}
