// SCP-033: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '033', contain: 'euclid', disrupt: 'ekhi', risk: 'notice', origin: 'ours', why: { disrupt: x('The professor who studied it expects computers to fail everywhere within hours if it ever gets onto the internet.', 'O professor que o estudou calcula que, se ele chegar à internet, os computadores do mundo todo falham em poucas horas.'), risk: x('In every trial it was the paper that came apart. The file records no harm to the people who copied it.', 'Em todos os testes, quem se desfez foi o papel. A ficha não registra mal nenhum a quem o copiou.') } },
  button: 'f:M5 2h14v15l-3 4-2.500-4-3 5-2.500-4L5 20z;l:M8.500 7h7M8.500 11h7',
  ink: '#f0e2bf',
}
