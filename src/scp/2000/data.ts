// SCP-2000: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '2000', name: { en: 'Deus Ex Machina', 'pt-BR': 'Deus Ex Machina' }, link: { id: '5000', why: { en: 'Another world that came to an end, written down by somebody who was there.', 'pt-BR': 'Outro mundo que acabou, contado por quem estava lá.' } }, cls: 'safe', label: 'Thaumiel', author: 'HammerMaiden', route: '/scp/2000', site: null, loc: [44.6, -110.5], place: { en: 'Yellowstone, United States', 'pt-BR': 'Yellowstone, Estados Unidos' }, signal: { en: 'SIGNAL: the door of a closed ranger station has just unlocked itself', 'pt-BR': 'SINAL: a porta de um posto da guarda desativado acaba de destravar sozinha' }, hook: { en: 'It puts mankind back after the end of the world. It has already been used.', 'pt-BR': 'Refaz a humanidade depois do fim do mundo. Já foi usada.' } },
  room: { floor: 'far', act: x('Take the extra years off a pine', 'Tire de um pinheiro os anos que sobram'), line: x('A closed ranger station, and what it puts back when the world ends', 'Um posto da guarda desativado, e o que ele refaz quando o mundo acaba') },
  care: { line: ['death'] },
}
