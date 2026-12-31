// SCP-131: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '131', name: { en: 'The “Eye Pods”', 'pt-BR': 'Os “Eye Pods”' }, link: { id: '173', why: { en: 'The statue they once sat down to watch while a cleaner mopped.', 'pt-BR': 'A estátua que eles vigiaram uma vez, enquanto um faxineiro passava pano.' } }, cls: 'safe', author: 'Unknown Author', route: '/scp/131', site: 's19', signal: { en: 'SIGNAL: two wheels on a waxed floor, and no brakes', 'pt-BR': 'SINAL: duas rodas num piso encerado, e nenhum freio' }, hook: { en: 'Two eyes on wheels that never blink and follow whoever is kind.', 'pt-BR': 'Dois olhos com roda que nunca piscam e seguem quem é gentil.' } },
  room: { floor: 'near', act: x('Show them something new', 'Mostre uma coisa nova a eles'), line: x('Two eyes on wheels, no brakes, who follow whoever is kind', 'Dois olhos com roda e sem freio, que seguem quem é gentil') },
  care: { line: ['dark'] },
}
