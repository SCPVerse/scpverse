// The classes of a file for whoever draws it: the window "The file, in short", SCP-173's sheet, the plain file.
import { ACS } from '../data/acs'
import type { AcsEntry } from './acs-bar'

const ERASED = {
  name: { en: '[ERASED]', 'pt-BR': '[APAGADO]' },
  say: { en: 'The file hides the class from whoever reads it with this badge.', 'pt-BR': 'A ficha esconde a classe de quem lê com este crachá.' },
}
/** Everything we know. */
export const acsOf = (id: string): AcsEntry | undefined => (Object.hasOwn(ACS, id) ? ACS[id] : undefined)
/** The pages whose class is part of the secret. */
export const secret = (id: string) => id === '2950' || id === '2317'
/** What may be on the page before anything happens on it. SCP-2950 keeps what it really is for the end,
 *  and SCP-2317 shows the lowest badge an erased class (its page changes the bar as the badge goes up). */
export const acsOpen = (id: string): AcsEntry | undefined => {
  const s = acsOf(id)
  if (id === '2950') return { id, contain: 'safe', origin: 'file' }
  if (id === '2317') return { id, contain: ERASED, origin: 'file' }
  return s
}
