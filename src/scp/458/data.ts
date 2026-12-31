// SCP-458: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '458', name: { en: 'The Never-Ending Pizza Box', 'pt-BR': 'A Caixa de Pizza que Nunca Acaba' }, link: { id: '4999', why: { en: 'He held this box once. The pizza that came out was somebody else’s favourite.', 'pt-BR': 'Ele já segurou esta caixa. Saiu a pizza preferida de outra pessoa.' } }, cls: 'safe', author: 'Palhinuk', route: '/scp/458', site: null, loc: [38.6, -90.2], place: { en: 'Site-17', 'pt-BR': 'Site-17' }, signal: { en: 'SIGNAL: smell of melted cheese in a canteen that closed an hour ago', 'pt-BR': 'SINAL: cheiro de queijo derretido numa copa que fechou faz uma hora' }, hook: { en: 'A cardboard box that knows your pizza before you do.', 'pt-BR': 'Uma caixa de papelão que sabe a sua pizza antes de você.' } },
  room: { floor: 'near', act: x('Hold the box', 'Segure a caixa'), line: x('A cardboard box that knows your pizza before you do', 'Uma caixa de papelão que sabe a sua pizza antes de você') },
  care: {},
}
