// SCP-261: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'maquina lanche salgadinho tres numero vending snack',
  notes: {
    2: x('I put in 500 yen and pressed the numbers of my old address. It was a yoghurt. It was cold, and it was looking at me.', 'Pus 500 ienes e apertei os números do meu endereço antigo. Veio um iogurte. Estava gelado e olhava para mim.'),
    3: x('It was in an alley behind a shopping centre in Yokohama. The sign saying that it was out of order had been written by hand.', 'Estava num beco atrás de um centro comercial em Yokohama. A placa de “com defeito” tinha sido escrita à mão.'),
  },
}
