// SCP-343: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '343', name: { en: '“God”', 'pt-BR': '“Deus”' }, link: { id: '073', why: { en: 'Another well-mannered man who stays at a Site because he agreed to.', 'pt-BR': 'Outro homem educado que fica num Sítio porque concordou em ficar.' } }, cls: 'safe', author: 'Unknown Author', route: '/scp/343', site: null, loc: [50.1, 14.4], place: { en: 'Site-17', 'pt-BR': 'Site-17' }, signal: { en: 'SIGNAL: a fire crackling in a cell that has no fireplace', 'pt-BR': 'SINAL: lenha estalando numa cela que não tem lareira' }, hook: { en: 'An old man whom each visitor describes differently. He stays because he wants to.', 'pt-BR': 'Um senhor que cada visita descreve de um jeito. Ele fica porque quer.' } },
  room: { floor: 'near', act: x('Draw the man you see', 'Desenhe o homem que você vê'), line: x('An old gentleman, a fire and a pad on the guard’s chair', 'Um senhor, uma lareira e um bloco em cima da cadeira do guarda') },
  care: {},
}
