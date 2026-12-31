// SCP-2256: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '2256', name: { en: 'Very Tall Things', 'pt-BR': 'Coisas muito altas' }, link: { id: '055', why: { en: 'Another one that leaves the mind as soon as it is seen.', 'pt-BR': 'Outro que sai da cabeça assim que é visto.' } }, cls: 'euclid', author: 'qntm', route: '/scp/2256', site: null, loc: [-9.2, -171.8], place: { en: 'open sea near Tokelau', 'pt-BR': 'mar aberto perto de Tokelau' }, signal: { en: 'SIGNAL: one step on the water, and ten seconds later another', 'pt-BR': 'SINAL: um passo na água e, dez segundos depois, outro' }, hook: { en: 'A kilometre tall, walking on the sea. You see them best when you are not looking.', 'pt-BR': 'Um quilômetro de altura, andando sobre o mar. Vê melhor quem não olha direto.' } },
  room: { floor: 'far', act: x('Draw them without looking', 'Desenhe sem olhar direto'), line: x('Animals a kilometre tall that walked on the sea and hid from memory', 'Animais de um quilômetro de altura que andavam sobre o mar e fugiam da memória') },
  care: { line: ['sad'] },
}
