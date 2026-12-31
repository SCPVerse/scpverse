// SCP-1000: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '1000', contain: 'keter', disrupt: 'ekhi', origin: 'ours', why: { disrupt: x('They live on every continent, and each real photograph of them, anywhere, has to be collected and replaced.', 'Vivem em todos os continentes, e cada foto verdadeira deles, em qualquer lugar, precisa ser recolhida e trocada.') } },
  button: 'f:M8 11q4-2.500 7 1 2 3 .5 6-1 4.500-4 4-3.500-.5-3-4.500Q7 14 8 11z;c:6.500,7.500,1.900;c:10,5.500,1.600;c:13.400,5.500,1.400;c:16.400,6.800,1.200;c:18.600,9,1.100',
  ink: '#a8763c',
}
