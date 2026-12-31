// SCP-860: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '860', name: { en: 'Blue Key', 'pt-BR': 'Chave Azul' }, link: { id: '4000', why: { en: 'Another wood where whoever leaves the path does not come back the same way.', 'pt-BR': 'Outra floresta em que quem deixa a trilha não volta pelo mesmo caminho.' } }, cls: 'safe', author: 'Enma Ai', route: '/scp/860', site: null, loc: [49.3, 8.3], signal: { en: 'SIGNAL: a key turning in the door of an empty house', 'pt-BR': 'SINAL: uma chave girando na porta de uma casa vazia' }, hook: { en: 'It opens any door at the address on its blade, and behind the door there is always the same wood.', 'pt-BR': 'Abre qualquer porta do endereço escrito na lâmina, e atrás da porta está sempre a mesma floresta.' } },
  room: { floor: 'near', act: x('Turn the key', 'Vire a chave'), line: x('A blue key, a door, and a trail eighty centimetres wide', 'Uma chave azul, uma porta e uma trilha de oitenta centímetros') },
  care: { stop: ['dark', 'chase'] },
}
