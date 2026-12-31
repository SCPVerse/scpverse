import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A coffee machine with a keyboard. Type the name of any liquid, even glass or gold, and it fills a paper cup with it.', 'Uma máquina de café com teclado. Digite o nome de qualquer líquido, até vidro ou ouro, e ela enche um copo de papel.'),
  lay: 'card',
  at: '50% 50%',
  ours: x('The picture is from our game: the colours of the machine, the print on the cup and the counter are SCPVerse creations. The keyboard and the paper cup are in the original.', 'A imagem é do nosso jogo: as cores da máquina, a estampa do copo e o balcão são criação do SCPVerse. O teclado e o copo de papel estão no original.'),
}
