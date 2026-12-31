// SCP-002: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '002', name: { en: 'The “Living” Room', 'pt-BR': 'O Quarto “Vivo”' }, link: { id: '3008', why: { en: 'Another place full of furniture that people do not come back from.', 'pt-BR': 'Outro lugar cheio de móveis de onde gente não volta.' } }, cls: 'euclid', author: 'Unknown author', route: '/scp/002', site: null, signal: { en: 'SIGNAL: a lamp on inside a lump of flesh, and one more piece of furniture than yesterday', 'pt-BR': 'SINAL: um abajur aceso dentro de um caroço de carne, e um móvel a mais do que ontem' }, hook: { en: 'A cheap flat inside a lump of flesh. Compare the photographs: when somebody vanishes in there, new furniture appears.', 'pt-BR': 'Um apartamento barato dentro de um caroço de carne. Compare as fotos: quando alguém some lá dentro, aparecem móveis novos.' } },
  room: { floor: 'far', act: x('Compare the photographs of the room', 'Compare as fotos da sala'), line: x('A lump of flesh the size of a room, with an iron hatch open and a lit flat inside', 'Um caroço de carne do tamanho de um quarto, com uma escotilha de ferro aberta e um apartamento aceso lá dentro') },
  care: { stop: ['corpses', 'horror'], line: ['massacre', 'closed'] },
}
