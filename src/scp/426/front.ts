import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('I am an ordinary toaster, and I make toast. Nobody can speak or write about me without saying “I”, and they do not even notice.', 'Eu sou uma torradeira comum e faço torradas. Ninguém consegue falar ou escrever sobre mim sem dizer “eu”, e nem percebe.'),
  ours: x('What happens to me here is an SCPVerse creation. To stop, reload the page.', 'O que acontece comigo aqui é criação do SCPVerse. Para parar, recarregue a página.'),
  lay: 'card',
}
