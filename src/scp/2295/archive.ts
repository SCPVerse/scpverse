// SCP-2295: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'urso pelucia remendo costura teddy bear patchwork heart kind heal',
  notes: {
    2: x('In the morning there was a new square on its left paw. My coat was missing a pocket.', 'De manhã havia um quadrado novo na pata esquerda dele. O meu casaco estava sem um bolso.'),
    3: x('It was in a mail van that had crashed. There was a card taped to it.', 'Estava num furgão do correio que tinha batido. Havia um cartão preso nele com fita adesiva.'),
  },
}
