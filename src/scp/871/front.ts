import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('One of 237 cakes that always come back: if people eat it, another turns up the next day. If more than a tenth is left over, the cakes begin to add up.', 'Um de 237 bolos que sempre voltam: se gente come, outro aparece no dia seguinte. Se sobra mais de um décimo, os bolos começam a se acumular.'),
  ours: x('Dalva, Anselmo, Teco and Ivone, who are here because they want to, these cakes, what everybody says and what happens in the cell are SCPVerse creations. Some rules here are softer than in the file. This browser keeps the time of the next cake and what was left of this one.', 'Dalva, Anselmo, Teco e Ivone, que estão aqui porque querem, estes bolos, o que cada um diz e o que acontece na cela são criação do SCPVerse. Algumas regras aqui são mais brandas que as da ficha. Este navegador guarda a hora do próximo bolo e o que sobrou deste.'),
  lay: 'left',
  at: '50% 50%',
}
