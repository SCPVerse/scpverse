// SCP-1867: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '1867', origin: 'file',
    contain: { name: x('Passive', 'Passiva'), say: x('These are the labels of this file, which uses a system of its own and does not explain it.', 'Estes são os campos desta ficha, que usa um sistema próprio e não o explica.') },
    fields: [
      { name: x('Object class', 'Classe do objeto'), value: x('Anomalous organism (sapient)', 'Organismo anômalo (sapiente)') },
      { name: x('Containment class', 'Classe de contenção'), value: x('Passive', 'Passiva') },
      { name: x('Hazard rating', 'Grau de perigo'), value: x('Green', 'Verde'), hue: 'green' },
    ],
  },
  button: 'f:M7 2h10v14H7zM2 16h20v3.500H2z;f#3fb0b8:M7 11.500h10v2.600H7z',
  ink: '#1f7f86',
}
