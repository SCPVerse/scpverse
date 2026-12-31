// SCP-1296: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '1296', origin: 'file',
    contain: { name: x('Active', 'Ativa'), say: x('These are the labels of this file, which uses a system of its own and does not explain it.', 'Estes são os campos desta ficha, que usa um sistema próprio e não o explica.') },
    fields: [
      { name: x('Object class', 'Classe do objeto'), value: x('Anomalous phenomenon', 'Fenômeno anômalo') },
      { name: x('Containment class', 'Classe de contenção'), value: x('Active', 'Ativa') },
      { name: x('Hazard rating', 'Grau de perigo'), value: x('Green', 'Verde'), hue: 'green' },
    ],
  },
  button: 'f:M7.500 2L9 5l1.500-3 1 3.500q2.500 1 1.500 3.500h-2v4h8q2.500 0 2.500 2.500V22h-2.500v-4H12v4H9.500v-6L8 14V9.500q-2-1-1-5z',
  ink: '#7fc4e8',
}
