// SCP-999: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'gosma slime laranja geleia feliz amigavel cocega gelatina orange blob jelly happy friendly tickle',
  notes: {
    2: x('I came in to weigh it and left forty minutes later. I forgot the weight.', 'Entrei para pesar e saí quarenta minutos depois. Esqueci de anotar o peso.'),
    3: x('The file does not say where it was found. The first form has an orange stain across the line for “place”.', 'A ficha não diz onde foi achado. No primeiro formulário, tem uma mancha laranja em cima da linha “local”.'),
    4: x('Whoever is bringing it sweets should know that I bring them on Mondays.', 'Quem anda levando doce para ele fique sabendo que segunda-feira é o meu dia.'),
  },
}
