// SCP-131: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'olho bolinha roda fofo eye pod wheel cute amarelo vermelho',
  notes: {
    2: x('They followed me all the way to the car park. I had left the headlights on.', 'Eles vieram atrás de mim até o estacionamento. Eu tinha deixado o farol aceso.'),
    3: x('They were in a cornfield. The rest of that line is under a black bar, and the next one already says Site-19.', 'Os dois estavam num milharal. O resto da linha está debaixo de uma tarja preta, e a seguinte já fala do Site-19.'),
  },
}
