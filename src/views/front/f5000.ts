import './f5000.css'
import { inside } from '../pages/scp5000-end'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
/** The filter stays as the visitor left it when the language changes. */
const filter = { off: false }
export const front: Front = {
  what: x('A mechanical suit that appeared out of nowhere, with a dead man inside. Its memory holds files from a world in which the Foundation decided to end mankind.', 'Um traje mecânico que apareceu do nada, com um homem morto dentro. Na memória do traje há arquivos de um mundo em que a Fundação decidiu acabar com a humanidade.'),
  ours: x('The seven pictures, the wording of the recordings and some details are ours. What happens in them comes from the file.', 'As sete imagens, as palavras das gravações e alguns detalhes são nossos. O que acontece nelas vem da ficha.'),
  lay: 'side',
  at: '22% 60%',
  page: {
    down: x('Scroll down to see it from the inside', 'Role para ver por dentro'),
    wear: (ctx) => inside(ctx, filter),
    end: { h: x('Seven files are left', 'Sobraram sete arquivos'), play: x('They are out of order. Put them back in the order they happened.', 'Estão fora de ordem. Ponha na ordem em que aconteceram.'), tape: x('A short film. You only watch.', 'Um filme curto. É só assistir.') },
  },
}
