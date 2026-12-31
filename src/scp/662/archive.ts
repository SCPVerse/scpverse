// SCP-662: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'mordomo sino butler bell deeds',
  notes: {
    2: x('I asked for a pencil. He brought it sharpened, with a handkerchief. I had not asked for the handkerchief.', 'Pedi um lápis. Ele trouxe apontado e com um lenço. Eu não tinha pedido o lenço.'),
    3: x('A thief took it from a grave and tried to sell it at a pawn shop. The person at the counter shook it, without thinking, and a butler came in.', 'Um ladrão tirou o sino de um túmulo e tentou vender numa casa de penhores. Quem estava no balcão balançou o sino sem pensar, e entrou um mordomo.'),
  },
}
