import './f168.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A calculator that thinks, sees and hears, and answers on its screen. Asked for 6 divided by 3, it went blank for more than three minutes and then asked what time it was.', 'Uma calculadora que pensa, enxerga, ouve e responde pela tela. Digitaram 6 dividido por 3, a tela ficou apagada por mais de três minutos e aí ela perguntou as horas.'),
  lay: 'left',
  at: '50% 60%',
  words: true,
}
