// SCP-978: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '978', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('It only affects the photo, and only shows whoever was in front of the lens.', 'Só muda a foto, e só mostra quem estava na frente da lente.'), risk: x('The camera hurts nobody. What people see in their own photo can: one assistant was put on psychiatric leave.', 'A câmera não machuca. O que a pessoa vê na própria foto pode abalar: uma pessoa da equipe foi afastada para tratamento psiquiátrico.') } },
  button: 'f:M2 7h20v15H2zM7 2.500h10V7H7z;f#e0403a:M2 7h20v4H2z;d:12,16,4.200;c:12,16,2',
  ink: '#d3262e',
}
