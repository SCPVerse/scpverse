// SCP-1370: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '1370', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It only fights whoever is in front of it.', 'Só briga com quem está na frente dele.'),
      risk: x('Every test found it unable to hurt a living thing, and it lost a fight to a houseplant.', 'Todos os testes mostraram que ele não consegue ferir um ser vivo, e ele perdeu uma briga para uma planta.'),
    },
  },
  button: 's:M5 7h14v10H5zM12 7V2.500M2 10v5M22 10v5M9 17v5M15 17v5;c:9,12,1.600;c:15,12,1.600',
  ink: '#2f6a47',
}
