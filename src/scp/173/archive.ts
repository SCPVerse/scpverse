// SCP-173: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'estatua amendoim peanut statue que anda quando pisca pescoco quebra nao pisque blink concreto weeping angel anjo',
  notes: {
    2: x('The scraping stops when two of us look. With three of us it also stops, but we talk less.', 'O barulho de arrasto para quando dois de nós olham. Com três também para, mas a conversa diminui.'),
    3: x('It was moved to Site-19 in 1993. Where it was before that, the file does not know.', 'Foi levada para o Site-19 em 1993. Onde estava antes disso, a ficha não sabe.'),
    4: x('The request for a mirror in the cell is refused for the fourth time.', 'O pedido de um espelho na cela está recusado pela quarta vez.'),
  },
}
