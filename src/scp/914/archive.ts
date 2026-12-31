// SCP-914: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'maquina relogio engrenagem refino refinar muito fino very fine rough upgrade melhorar coisa',
  notes: {
    2: x('I put in my watch on 1:1. What came out gives the right time and has another name engraved on the back.', 'Pus o meu relógio no 1:1. O que saiu marca a hora certa e tem outro nome gravado atrás.'),
    3: x('The file does not say where it was found. The oldest sheet in the drawer is already test number 3, and there is a hole where 1 and 2 were stapled.', 'A ficha não diz onde foi achada. A folha mais antiga da gaveta já é a do teste nº 3, e tem a marca do grampo que prendia as duas primeiras.'),
    4: x('Requests to improve a colleague will be answered in person.', 'Pedidos para melhorar um colega serão respondidos pessoalmente.'),
  },
}
