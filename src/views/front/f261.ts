import './f261.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A black vending machine that nobody has ever filled. Put in yen, type a three-digit number and out comes a snack. The more you insist, the stranger it gets.', 'Uma máquina de vendas preta que nunca foi abastecida. Ponha ienes, digite um número de três algarismos e sai um lanche. Quanto mais você insiste, mais estranho fica.'),
  lay: 'left',
  at: '50% 50%',
}
