// SCP-003: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '003', name: { en: 'Biological Motherboard', 'pt-BR': 'Placa-mãe Biológica' }, link: { id: '1171', why: { en: 'Another one that tries to talk to whoever puts a hand there.', 'pt-BR': 'Outro que tenta falar com quem põe a mão ali.' } }, cls: 'euclid', author: 'Xian, rewritten by thedeadlymoose', route: '/scp/003', site: null, signal: { en: 'SIGNAL: a room that has to stay warm, and is cooling down', 'pt-BR': 'SINAL: uma sala que precisa ficar quente, e está esfriando' }, hook: { en: 'A living circuit board. If it gets cold, it starts to grow, and somebody has to put a bare hand on it.', 'pt-BR': 'Uma placa de circuito viva. Se esfria, ela começa a crescer, e alguém precisa encostar a mão nela.' } },
  room: { floor: 'far', act: x('Take off the glove', 'Tire a luva'), line: x('The heating went out, and the thing on the table must not get cold', 'O aquecimento apagou, e a coisa na mesa não pode esfriar') },
  care: { stop: ['insects'] },
}
