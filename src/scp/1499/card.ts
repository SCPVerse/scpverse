// SCP-1499: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '1499', contain: 'safe', disrupt: 'dark', risk: 'warning', origin: 'ours', why: { disrupt: x('It only takes the person who seals it on their own face.', 'Só leva quem veda a máscara no próprio rosto.'), risk: x('Whoever wears it may not see where they really are. In the last test, six people died.', 'Quem usa pode não ver onde está de verdade. No último teste, seis pessoas morreram.') } },
  button: 'f:M3.500 9.500Q3.500 1.500 12 1.500t8.500 8q0 5-4.500 7H8q-4.500-2-4.500-7z;d:8.200,9,3.100;d:15.800,9,3.100;c#93a889:8.200,9,1.700;c#93a889:15.800,9,1.700;f:M8.500 15h7v7.500h-7z;l:M8.500 16.800h7M8.500 19.800h7',
  ink: '#93a889',
}
