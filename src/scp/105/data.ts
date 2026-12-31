// SCP-105: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '105', name: { en: '“Iris”', 'pt-BR': '“Iris”' }, link: { id: '662', why: { en: 'Another hand that turns up from nowhere.', 'pt-BR': 'Outra mão que aparece de lugar nenhum.' } }, cls: 'safe', author: 'thedeadlymoose, Dantensen, DrClef', route: '/scp/105', site: null, loc: [37.4, -108.6], signal: { en: 'SIGNAL: a hand in an empty room, winding a clock', 'pt-BR': 'SINAL: uma mão numa sala vazia, dando corda num relógio' }, hook: { en: 'You take the photo. She reaches into it.', 'pt-BR': 'Você tira a foto. Ela põe a mão dentro.' } },
  room: { floor: 'near', act: x('Take a photo for Iris', 'Tire uma foto para a Iris'), line: x('She reaches as far as you could from where you stood', 'Ela alcança o que você alcançaria de onde estava') },
  care: {},
}
