// SCP-1983: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '1983', contain: 'keter', disrupt: 'vlam', risk: 'critical', origin: 'ours', why: { disrupt: x('The figures came out of a single door, and stopped when somebody went in and shut it.', 'Os vultos saíam por uma porta só, e pararam quando uma pessoa entrou e fechou.'), risk: x('They came out to kill, and ordinary weapons did not stop them.', 'Eles saíam para matar, e arma comum não os parava.') } },
  button: 's:M8 16q-5-3-4.500-8A8.500 7.500 0 0 1 20.500 8q.5 5-4.500 8zM8.500 19.500h7M10 22.500h4M9 9l3 3 3-3',
  ink: '#d3b5f2',
}
