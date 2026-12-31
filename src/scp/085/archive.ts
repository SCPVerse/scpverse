// SCP-085: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'cassy desenho papel mulher menina drawing paper girl woman',
  notes: {
    2: x('She waves when I come in. This week I drew her a watch, and now she waves at eight o’clock sharp.', 'Ela acena quando eu chego. Esta semana desenhei um relógio para ela, e agora ela acena às oito em ponto.'),
    3: x('She was born in here. She was drawn with the pen of SCP-067, about 15 centimetres tall, and went through SCP-914 on Fine. The people who tried again only got drawings.', 'Ela nasceu aqui dentro. Foi desenhada com a caneta do SCP-067, com uns 15 centímetros, e passou pelo SCP-914 no ajuste Fine. Quem tentou repetir só conseguiu desenhos.'),
  },
}
