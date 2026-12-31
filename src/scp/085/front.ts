import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A woman drawn in ink who is awake and lives on a sheet of paper. Whatever is drawn on the same sheet is real to her.', 'Uma mulher desenhada à tinta, que está acordada e mora numa folha de papel. O que for desenhado na mesma folha é de verdade para ela.'),
  ours: x('Ruth, the visit, everything Cassy writes here and what happens are SCPVerse creations. The drawing of Cassy is ours too, made in code.', 'A Ruth, a visita, tudo o que a Cassy escreve aqui e o que acontece são criação do SCPVerse. O desenho da Cassy também é nosso, feito em código.'),
  lay: 'wide',
  at: '50% 100%',
}
