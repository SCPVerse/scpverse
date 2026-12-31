// SCP-1440: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '1440', contain: 'keter', disrupt: 'keneq', risk: 'warning', origin: 'ours', why: { disrupt: x('Wherever he stays for more than a few days, everything people have built starts to come apart, and his road always runs through where they live.', 'Onde ele fica mais de alguns dias, tudo o que foi construído começa a se desfazer, e o caminho dele sempre passa por onde há gente.'), risk: x('An hour beside him costs little. The harm grows with the days, and he warns people when it is time to leave.', 'Uma hora ao lado dele custa pouco. O estrago cresce com os dias, e ele avisa quando está na hora de ir.') } },
  button: 'f:M5 1.500h14v21H5z;f#c4391f:M12 17l-4.500-5.500Q7 8 9.500 8T12 10.500Q12.500 8 14.500 8t2 3.500z',
  ink: '#33172b',
}
