// SCP-038: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '038', contain: 'safe', disrupt: 'dark', risk: 'caution', origin: 'ours', why: { disrupt: x('It stays in one room, and only what touches the bark is copied.', 'Fica numa sala, e só copia o que encosta na casca.'), risk: x('It hurts nobody who touches it. The copy of a person is the one that lives about two weeks.', 'Não machuca quem encosta. A cópia de uma pessoa é que vive umas duas semanas.') } },
  button: 'f:M10.700 12h2.600v10h-2.600z;c:12,8,6.500;c#e0526b:9.500,7,1.500;c#e0526b:14.500,6,1.500;c#e0526b:13,10.500,1.500',
  ink: '#e0526b',
}
