import './front.css'
import { getLang } from '../../i18n'
import { cleanPlace, doors } from './end'
import { walk } from './walk'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('An idea from outside our world. Whoever understands all of it is seen by it, and dies.', 'Uma ideia que veio de fora do nosso mundo. Quem a entende por inteiro é visto por ela, e morre.'),
  act: x('Line up the sheets', 'Encaixe as folhas'),
  lay: 'side',
  at: '50% 40%',
  page: {
    down: x('Scroll down to read the file', 'Role para ler a ficha'),
    body: cleanPlace,
    mount: (page, calm) => {
      const ends = [walk(page, calm), doors(page, getLang(), calm)]
      return () => ends.forEach((fn) => fn())
    },
    end: { h: x('Can you understand only part of it?', 'Dá para entender só um pedaço?'), play: x('There are sheets on the window, and one of them is loose.', 'Há folhas na janela, e uma delas está solta.') },
  },
}
