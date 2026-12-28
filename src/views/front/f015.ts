import './f015.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('Over 190 km of pipes in one warehouse, made of bone, wood, glass and steel. They grow when nobody is watching and burst over anyone who tries to repair them.', 'Mais de 190 km de canos num galpão só, de osso, madeira, vidro e aço. Crescem quando ninguém olha e estouram em cima de quem tenta consertar.'),
  lay: 'wide',
  at: '50% 62%',
}
