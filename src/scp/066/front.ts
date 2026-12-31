import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A ball of braided yarn that plays a note for every strand you pull. After six notes it used to do something nice, like turn into a kitten.', 'Um novelo de fios trançados que toca uma nota a cada fio puxado. Depois de seis notas, ele fazia alguma coisa boa, como virar um gatinho.'),
  ours: x('The researcher, the things on the table, most of what the ball does here and the choices you can make are SCPVerse creations. In the file only one present is tied to its notes.', 'A pesquisadora, as coisas da mesa, quase tudo o que o novelo faz aqui e as escolhas que você pode fazer são criação do SCPVerse. Na ficha, só um presente está ligado às notas que o chamaram.'),
  lay: 'left',
  at: '54% 50%',
}
