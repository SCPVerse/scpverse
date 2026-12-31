// SCP-504: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'tomate piada ruim tomato joke bad',
  notes: {
    2: x('Rule for the greenhouse: say good morning and nothing else.', 'Regra da estufa: dizer bom dia e mais nada.'),
    3: x('It comes from a farm in Kentucky. A woman told the police that her husband had been murdered by his lunch. She was right.', 'Vem de uma fazenda em Kentucky. Uma mulher contou à polícia que o marido tinha sido assassinado pelo almoço. Era verdade.'),
  },
}
