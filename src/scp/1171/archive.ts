// SCP-1171: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'janela vidro embacado odeia humano window fogged glass bugsy',
  notes: {
    2: x('He asked how many tendrils I have. I looked at my hand and rounded down.', 'Ele perguntou quantos tentáculos eu tenho. Olhei para a minha mão e arredondei para baixo.'),
    3: x('It is a two-storey house in Queensland, Australia, built in 1958. The last owner complained of ghosts. The Foundation bought it through a company that exists only on paper.', 'É um sobrado em Queensland, na Austrália, construído em 1958. O último dono reclamava de fantasmas. A Fundação comprou por meio de uma empresa que só existe no papel.'),
  },
}
