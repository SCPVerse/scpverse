// SCP-005: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '005', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('It opens one lock at a time, and only in the hand of somebody who takes it there.', 'Abre uma fechadura por vez, e só na mão de quem a leva até lá.'), risk: x('The file says it is no direct danger. What worries them is where a person could get in with it.', 'A ficha diz que ela não traz perigo direto. O que preocupa é onde uma pessoa poderia entrar com ela.') } },
  button: 'o:7,12,4.2;s:M11.2 12H22M17 12v4M21 12v3',
  ink: '#c8912f',
}
