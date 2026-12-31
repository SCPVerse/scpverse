import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A black vending machine that nobody has ever filled. Put in yen, type a three-digit number and out comes a snack. The more you insist, the stranger it gets.', 'Uma máquina de vendas preta que nunca foi abastecida. Ponha ienes, digite um número de três algarismos e sai um lanche. Quanto mais você insiste, mais estranho fica.'),
  ours: x('The products marked as real come from the article and from “Experiment Log 261 Ad De” by Dr Gears, from the SCP Wiki, also under CC BY-SA 3.0, and were redrawn by us. The other products, the places they come from, the safety officer, the room and how it ends are SCPVerse’s own.', 'Os produtos marcados como verdadeiros vêm do artigo e do “Experiment Log 261 Ad De”, de Dr Gears, da SCP Wiki, também sob CC BY-SA 3.0, e foram redesenhados por nós. Os outros produtos, os lugares de onde eles vêm, a moça da Segurança Alimentar, a sala e o jeito como acaba são invenção do SCPVerse.'),
  lay: 'left',
  at: '50% 50%',
}
