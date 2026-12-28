import './f500.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A small jar of red pills. One of them cures every disease a person has within two hours. Nobody has managed to make more, so each one that leaves is written down.', 'Um potinho de comprimidos vermelhos. Um deles cura todas as doenças da pessoa em até duas horas. Ninguém conseguiu fabricar mais, então cada um que sai é anotado.'),
  lay: 'card',
}
