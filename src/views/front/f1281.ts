import './f1281.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A twelve-metre probe, half animal, half machine, found adrift beyond Neptune. It is at least 1.3 billion years old and still has a message to give.', 'Uma sonda de doze metros, meio bicho, meio máquina, achada à deriva depois de Netuno. Tem pelo menos 1,3 bilhão de anos e ainda guarda um recado para dar.'),
  ours: x('The things you use, what happens, the ending and all the words are SCPVerse creations. In the file, one doctor does the talking. Nothing leaves your device.', 'As coisas que você usa, o que acontece, o fim e todas as falas são criação do SCPVerse. Na ficha, quem conversa é um doutor só. Nada sai do seu aparelho.'),
  lay: 'full',
  at: '50% 0%',
}
