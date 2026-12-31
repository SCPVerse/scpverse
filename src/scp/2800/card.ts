// SCP-2800: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '2800', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('What he can do reaches only his own body, whoever touches it and the cacti he talks to.', 'O que ele faz só alcança o próprio corpo, quem encosta nele e os cactos com quem conversa.'), risk: x('His spines are two or three centimetres long, and he spends his days looking for ways to help.', 'Os espinhos dele têm dois ou três centímetros, e ele passa os dias procurando como ajudar.') } },
  button: 'f#6cbf8a:M9.300 22.500V4.500a2.700 2.700 0 0 1 5.400 0V13H17V8.500a2.200 2.200 0 0 1 4.400 0V15q0 2.500-2.500 2.500h-4.200v5zM9.300 18.500H5.200q-2.500 0-2.500-2.500v-4a2.200 2.200 0 0 1 4.400 0v2h2.200z',
  ink: '#2f7d57',
}
