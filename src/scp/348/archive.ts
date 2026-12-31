// SCP-348: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'sopa tigela pai pyrex soup bowl father dad',
  notes: {
    2: x('Mine was carrot and ginger. My grandmother put ginger in it. I have not written that on any form.', 'A minha era de cenoura com gengibre. Minha avó punha gengibre. Eu nunca escrevi isso em formulário nenhum.'),
    3: x('A child found it in the attic. Word of a bowl that made its own soup reached us a good deal later.', 'Uma criança achou a tigela no sótão. A conversa sobre uma tigela que fazia a própria sopa só chegou até nós bem depois.'),
  },
}
