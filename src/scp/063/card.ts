// SCP-063: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '063', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('Unused for a day, it only ruins what is within 60 centimetres.', 'Sem uso por um dia, ela só estraga o que está a até 60 centímetros.'), risk: x('The bristles only take what is dead or was never alive. What its radiation does to living things was never studied.', 'As cerdas só levam o que está morto ou nunca viveu. O efeito da radiação dela em seres vivos não foi estudado.') } },
  button: 's:M3 21L14 10;f#7fc0ea:M12 6l6 6 3.500-3.500-6-6z',
  ink: '#5f9fc9',
}
