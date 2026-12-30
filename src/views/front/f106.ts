import './f106.css'
import { signs } from '../pages/scp106-end'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('He looks like a very old man, dead for some time. Whatever he touches rusts and rots. He walks through walls and takes people to a place of his own.', 'Parece um homem muito velho, morto há algum tempo. Tudo o que ele toca enferruja e apodrece. Ele atravessa paredes e leva gente para um lugar só dele.'),
  ours: x('The wall, what is under it, the voices you hear and the figure, drawn in code, are SCPVerse creations. Some things differ from the file.', 'A parede, o que há embaixo dela, as vozes que você ouve e a figura, desenhada em código, são criação do SCPVerse. Algumas coisas são diferentes da ficha.'),
  lay: 'full',
  at: '100% 60%',
  page: {
    down: x('Scroll down to read the warnings on the wall', 'Role para ler os avisos na parede'),
    wear: signs,
    end: { h: x('Somebody has to clean this wall', 'Alguém tem de limpar esta parede'), play: x('It rusts wherever you touch it, and there is a place underneath.', 'Ela enferruja onde você encosta, e existe um lugar embaixo dela.'), tape: x('A short film. You only watch.', 'Um filme curto. É só assistir.') },
  },
}
