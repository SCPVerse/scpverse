import './f173.css'
import { en } from '../../i18n/en'
import { ptBR } from '../../i18n/pt-BR'
import type { Front } from '../../ui/front'

const x = (e: string, pt: string) => ({ en: e, 'pt-BR': pt })
// The file is what the page already says of it (src/i18n), and nothing else.
const a = en.scp173, b = ptBR.scp173
export const front: Front = {
  what: x('A concrete statue that is alive. It only moves when nobody is looking, and then it attacks. When people go into the cell, two of them never take their eyes off it.', 'Uma estátua de concreto que está viva. Ela só anda quando ninguém está olhando, e aí ataca. Quando alguém entra na cela, duas pessoas não tiram os olhos dela.'),
  act: x('Go into the cell', 'Entre na cela'),
  lay: 'full',
  at: '100% 60%',
  root: 'sp',
  def: {
    id: '173',
    file: {
      about: [x(a.what[0], b.what[0]), x(a.what[1], b.what[1]), x(a.what[2], b.what[2])],
      contain: [x(`${a.rulesSteps[0]} ${a.rulesSteps[1]}`, `${b.rulesSteps[0]} ${b.rulesSteps[1]}`), x(`${a.rulesSteps[2]} ${a.rulesSteps[3]}`, `${b.rulesSteps[2]} ${b.rulesSteps[3]}`)],
    },
    ours: x(a.creditOurs, b.creditOurs),
  },
}
