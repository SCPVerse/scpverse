// SCP-714: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '714', contain: 'safe', disrupt: 'dark', risk: 'warning', origin: 'ours', why: { disrupt: x('It only acts on the person wearing it, and only while it is on.', 'Só age em quem está com ele no dedo, e só enquanto está.'), risk: x('It leaves the wearer worn out, and that passes in a few hours. It only turns serious when a sleeper is left wearing it.', 'Deixa a pessoa exausta, e isso passa em poucas horas. Só fica grave quando deixam alguém dormindo com ele.') } },
  button: 'c#3fae7e:12,15,8;d:12,15,5;f:M8.500 2h7l2 3.500L12 9 6.500 5.500z',
  ink: '#2f9e6e',
}
