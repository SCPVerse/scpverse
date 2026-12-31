// SCP-2950: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '2950', name: { en: 'Just a Chair', 'pt-BR': 'Só uma Cadeira' }, link: { id: '055', why: { en: 'Another file that keeps the important part to itself.', 'pt-BR': 'Outra ficha que guarda o importante para si.' } }, cls: 'safe', author: 'weizhong', route: '/scp/2950', site: null, loc: [39.8, -86.2], hook: { en: 'A metal folding chair. Very comfortable. Nobody plans to test it again.', 'pt-BR': 'Uma cadeira dobrável de metal. Muito confortável. Ninguém pretende testá-la de novo.' } },
  room: { floor: 'near', act: x('Show the chair to a class', 'Mostre a cadeira a uma turma'), line: x('A folding chair and seven new employees. It should not take long', 'Uma cadeira dobrável e sete funcionários novos. Não deve demorar') },
  care: { line: ['dark'] },
}
