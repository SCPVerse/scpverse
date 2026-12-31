// R1: what people call an SCP when they do not know its number: words from a video, a game or a friend, in both languages.
// Plain words only (no accents, singular); search.ts reads them as if they were on the cover. A page without a line here is
// still found by its title, its summary and its themes.
import { ARCHIVE } from '../scp/all-archive'
import { pick } from '../scp/pick'

export const ALIAS: Record<string, string> = {
  ...pick(ARCHIVE, 'nick'),
  '3939': 'gramofone vitrola toca disco vinil corneta latao escolha caminho numero reservado aguardando pesquisador ficha em branco gramophone phonograph record player vinyl brass horn multiple choice story number reserved awaiting researcher blank file',
}
