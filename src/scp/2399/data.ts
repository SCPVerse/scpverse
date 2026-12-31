// SCP-2399: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '2399', name: { en: 'A Malfunctioning Destroyer', 'pt-BR': 'Um destróier com defeito' }, link: { id: '1281', why: { en: 'There, a broken machine is trying to deliver a message. Here, the work is not letting one arrive.', 'pt-BR': 'Lá, uma máquina quebrada tenta entregar um recado. Aqui, o trabalho é não deixar o recado chegar.' } }, cls: 'keter', author: 'djkaktus', route: '/scp/2399', site: null, loc: [-22, 160], place: { en: 'on Jupiter, inside the Great Red Spot', 'pt-BR': 'em Júpiter, dentro da Grande Mancha Vermelha' }, signal: { en: 'SIGNAL: an order from another galaxy, on repeat, that must not arrive', 'pt-BR': 'SINAL: uma ordem de outra galáxia, repetida sem parar, que não pode chegar' }, hook: { en: 'It fell into Jupiter, broken, on its way here. Somebody keeps sending it orders.', 'pt-BR': 'Caiu quebrada em Júpiter, a caminho daqui. E continuam mandando ordens para ela.' } },
  room: { floor: 'far', act: x('Stand in front of the message', 'Fique na frente da mensagem'), line: x('A watch at Jupiter, keeping an order from reaching a machine', 'Um plantão em Júpiter, para uma ordem não chegar a uma máquina') },
  care: {},
}
