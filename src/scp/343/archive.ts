// SCP-343: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'deus velho god',
  notes: {
    2: x('For me he looks like the man who sold newspapers in my street. The person who shares my shift says he has a beard. I did not see a beard.', 'Para mim ele parece o jornaleiro da minha rua. Quem divide o turno comigo diz que ele tem barba. Eu não vi barba.'),
    3: x('He was walking in Prague. One of our staff saw him vanish from the street and appear on a roof.', 'Ele estava andando em Praga. Uma pessoa da nossa equipe viu quando ele sumiu da rua e apareceu em cima de um telhado.'),
  },
}
