import './f049.css'
import { plate } from '../pages/scp049-end'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A polite plague doctor whose robe and mask grew on his own body. He sees in some people an illness he has never explained, and his touch kills.', 'Um médico da peste educado, com manto e máscara que cresceram no próprio corpo. Ele vê em algumas pessoas uma doença que nunca explicou, e o toque dele mata.'),
  ours: x('This visit is an SCPVerse creation: the dinner, everything he says here, his notebook, what happens and the endings.', 'Esta visita é criação do SCPVerse: o jantar, tudo o que ele diz aqui, o caderno dele, o que acontece e os finais.'),
  lay: 'side',
  at: '41% 50%',
  page: {
    down: x('Scroll down to see what is robe and what is body', 'Role para ver o que é roupa e o que é corpo'),
    wear: plate,
    end: { h: x('He has a chair for you', 'Tem uma cadeira para você'), play: x('Spend an afternoon in his cell. Ask what the Pestilence is, and mind the hand he keeps closed.', 'Passe uma tarde na cela dele. Pergunte o que é a Pestilência e olhe a mão que ele mantém fechada.'), tape: x('A short film. You only watch.', 'Um filme curto. É só assistir.') },
  },
}
