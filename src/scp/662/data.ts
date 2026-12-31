// SCP-662: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '662',
    name: { en: 'Butler’s Hand Bell', 'pt-BR': 'Sino de Mão do Mordomo' },
    link: { id: '173', why: { en: 'That one also moves when nobody looks. It brings no tea.', 'pt-BR': 'Aquela também se move quando ninguém olha. Só não traz chá.' } },
    cls: 'safe',
    author: 'Rick Revelry',
    route: '/scp/662',
    site: null,
    loc: [51.5, -0.15],
    signal: { en: 'SIGNAL: a hand bell, and footsteps nobody made', 'pt-BR': 'SINAL: um sino de mão, e passos que ninguém deu' },
    hook: { en: 'Ring it. The butler arrives while you are not looking.', 'pt-BR': 'Toque. O mordomo chega enquanto você não está olhando.' },
  },
  room: { floor: 'near', act: x('Ring the bell', 'Toque o sino'), line: x('A silver bell. Mr Deeds will bring what you ask, within reason', 'Um sino de prata. O sr. Deeds traz o que você pedir, dentro do razoável') },
  care: { line: ['death'] },
}
