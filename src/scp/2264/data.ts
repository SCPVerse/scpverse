// SCP-2264: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '2264', name: { en: 'In the Court of Alagadda', 'pt-BR': 'Na Corte de Alagadda' }, link: { id: '701', why: { en: 'A letter found beside the door begs a poet to burn a play. One researcher thinks it is this one.', 'pt-BR': 'Uma carta achada ao lado da porta implora que um poeta queime uma peça. Uma pessoa da equipe acha que é esta.' } }, cls: 'safe', author: 'Metaphysician', route: '/scp/2264', site: null, loc: [51.5, -0.1], place: { en: 'under the Tower of London', 'pt-BR': 'debaixo da Torre de Londres' }, signal: { en: 'SIGNAL: a waltz behind an iron door, under a tower in London', 'pt-BR': 'SINAL: uma valsa atrás de uma porta de ferro, debaixo de uma torre em Londres' }, hook: { en: 'An iron door under London. On the other side, a ball with a floor on every wall.', 'pt-BR': 'Uma porta de ferro debaixo de Londres. Do outro lado, um baile com chão em todas as paredes.' } },
  room: { floor: 'far', act: x('Go in, look, come back', 'Entre, olhe e volte'), line: x('An iron door that opens with four colours, and a city that has no others', 'Uma porta de ferro que abre com quatro cores, e uma cidade que não tem nenhuma outra') },
  care: {},
}
