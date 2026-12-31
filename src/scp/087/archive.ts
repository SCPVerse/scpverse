// SCP-087: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'escada infinita escadaria sem fim infinite endless stair staircase rosto crianca chorando face',
  notes: {
    2: x('We left the door closed all week. On Thursday someone wrote “it knocked” on the sheet, and the handwriting is not from any of us.', 'Passamos a semana com a porta fechada. Na quinta apareceu “bateu” escrito na folha, e a letra não é de nenhum de nós.'),
    3: x('The file does not say who opened it first. It says that the door is on a university campus and was made to look like the door of a cleaning cupboard. The cleaning staff have a different key.', 'A ficha não diz quem abriu primeiro. Diz que a porta fica num campus de universidade e foi disfarçada de armário da limpeza. A equipe da limpeza usa outra chave.'),
  },
}
