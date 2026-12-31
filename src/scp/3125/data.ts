// SCP-3125: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '3125', name: { en: 'The Escapee', 'pt-BR': 'O Fugitivo' }, link: { id: '055', why: { en: 'By the same author, with CptBellman: another secret that slips out of the head.', 'pt-BR': 'Do mesmo autor, com CptBellman: outro segredo que escapa da cabeça.' } }, cls: 'keter', author: 'qntm', route: '/scp/3125', site: null, signal: { en: 'SIGNAL: a laboratory that stopped answering, and nobody who remembers calling it', 'pt-BR': 'SINAL: um laboratório que parou de responder, e ninguém que se lembre de ter ligado' }, hook: { en: 'An idea from outside our world. Whoever understands all of it is seen by it, and dies. Line up the sheets.', 'pt-BR': 'Uma ideia que veio de fora do nosso mundo. Quem a entende por inteiro é visto por ela, e morre. Encaixe as folhas.' } },
  room: { floor: 'keter', act: x('Line up the sheets', 'Encaixe as folhas'), line: x('Five sheets of loose strokes on a window, on an ordinary afternoon', 'Cinco folhas de riscos soltos numa janela, numa tarde comum') },
  care: { stop: ['horror', 'massacre'], line: ['closed'] },
}
