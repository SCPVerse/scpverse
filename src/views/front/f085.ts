import './f085.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A woman drawn in ink who is awake and lives on a sheet of paper. Whatever is drawn on the same sheet is real to her.', 'Uma mulher desenhada à tinta, que está acordada e mora numa folha de papel. O que for desenhado na mesma folha é de verdade para ela.'),
  lay: 'wide',
  at: '50% 100%',
}
