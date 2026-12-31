// SCP-330: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'doce bala tigela dois mao cortada candy bowl two hand sweet',
  notes: {
    2: x('I took one. I chewed it slowly, with both hands on the table.', 'Peguei um. Mastiguei devagar, com as duas mãos em cima da mesa.'),
    3: x('It was in a police evidence room, three days after Halloween. Our agents signed for it as if they were federal agents.', 'Estava numa sala de provas da polícia, três dias depois do Halloween. Os nossos agentes assinaram a retirada como se fossem agentes federais.'),
  },
}
