// SCP-294: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'maquina cafe bebida copo coffee drink vending any liquid',
  notes: {
    2: x('I typed “the usual”. It gave me the tea I used to have in 1998.', 'Digitei “o de sempre”. Veio o chá que eu tomava em 1998.'),
    3: x('The file does not say where it came from, only that it was put in the second-floor staff break room to save money. There is a mark on the wall there from the machine that used to be in its place.', 'A ficha não diz de onde ela veio, só que foi posta na copa do segundo andar por economia. Na parede ainda dá para ver a marca da máquina que ficava ali antes.'),
    4: x('The savings on coffee are now smaller than the bill for cups.', 'A economia com café já é menor que a despesa com copos.'),
  },
}
