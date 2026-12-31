// SCP-990: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '990', contain: 'keter', disrupt: 'vlam', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('He has turned up in the dreams of many agents, and only of people from the Foundation.', 'Já apareceu nos sonhos de muitos agentes, e só de gente da Fundação.'),
      risk: x('Almost everybody wakes up well, but one agent slept for more than 40 hours and did not survive.', 'Quase todos acordam bem, mas um agente dormiu mais de 40 horas e não sobreviveu.'),
    },
  },
  button: 'f:M14 1.500a10.700 10.700 0 1 0 8.500 15.500A9.500 9.500 0 0 1 14 1.500z;s#9db9f0:M17 5h5l-5 5.500h5',
  ink: '#5a78c0',
}
