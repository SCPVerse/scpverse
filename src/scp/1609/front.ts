import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('It was a chair that appeared beside people who needed a seat. Somebody put it through a wood chipper. The chips are still alive, and afraid, and now they cover a flower bed.', 'Era uma cadeira que aparecia ao lado de quem precisava se sentar. Passaram a cadeira num triturador. As lascas continuam vivas, com medo, e hoje cobrem um canteiro.'),
  ours: x('Anselmo, the garden, what you do there, every line of dialogue and how it ends are SCPVerse creations. Some things differ from the file. Your seedlings are kept in this browser.', 'O Anselmo, o jardim, o que você faz ali, todas as falas e o jeito como acaba são criação do SCPVerse. Algumas coisas são diferentes da ficha. As suas mudas ficam guardadas neste navegador.'),
  lay: 'wide',
  at: '50% 46%',
}
