// SCP-096: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'cara timido shy guy rosto nao olhe palido branco magro grita face pale scream chora',
  notes: {
    2: x('Four pixels were enough. I now crop every photograph before I open it, including the ones of my family.', 'Quatro pixels bastaram. Agora eu corto toda foto antes de abrir, até as da minha família.'),
    3: x('The first team went by helicopter and found it walking in the cold, below zero, with no clothes and no shivering. The one who got a bag over its head was the last one still able to.', 'A primeira equipe foi de helicóptero e encontrou o SCP-096 andando num frio abaixo de zero, sem roupa e sem tremer. Quem pôs o saco foi a última pessoa que ainda conseguia.'),
  },
}
