import './f1678.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A mirrored, full-size copy of London, one kilometre under the real one. The houses are full of bunk beds, for whoever survives the end of the world.', 'Uma cópia espelhada de Londres, em tamanho real, um quilômetro embaixo da verdadeira. As casas estão cheias de beliches, para quem sobreviver ao fim do mundo.'),
  ours: x('The things you carry, the houses, the words on the loudspeakers and what happens down there are SCPVerse creations. Some things differ from the file.', 'As coisas que você leva, as casas, as palavras dos alto-falantes e o que acontece lá embaixo são criação do SCPVerse. Algumas coisas são diferentes da ficha.'),
  lay: 'side',
  at: '42% 50%',
  words: true,
}
