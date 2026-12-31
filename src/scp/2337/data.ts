// SCP-2337: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '2337', name: { en: 'Dr. Spanko', 'pt-BR': 'Dr. Spanko' }, link: { id: '3740', why: { en: 'Another big voice with a good heart. There you learn to lose. Here, to listen.', 'pt-BR': 'Outro de voz enorme e bom coração. Lá se aprende a perder. Aqui, a escutar.' } }, cls: 'euclid', author: 'daveyoufool', route: '/scp/2337', site: null, loc: [50.9, 0.1], signal: { en: 'SIGNAL: a good morning that flattened a field in Sussex', 'pt-BR': 'SINAL: um bom dia que deitou um campo inteiro em Sussex' }, hook: { en: 'A polite little bird who cannot speak below ninety decibels. Listen for the words that rhyme.', 'pt-BR': 'Um passarinho educado que só fala acima de noventa decibéis. Escute as palavras que rimam.' } },
  room: { floor: 'near', act: x('Put the ear muffs on', 'Ponha os abafadores'), line: x('A very polite little bird, at ninety decibels', 'Um passarinho muito educado, a noventa decibéis') },
  care: {},
}
