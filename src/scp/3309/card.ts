// SCP-3309: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '3309', contain: 'keter', disrupt: 'ekhi', risk: 'notice', origin: 'ours', why: { disrupt: x('About forty anomalies a month disappear with their files, and most of those files are tied to others.', 'Umas quarenta anomalias por mês somem com as fichas, e a maioria dessas fichas está ligada a outras.'), risk: x('Being near it hurts nobody. The one doubt is a researcher who went missing from the records.', 'Ficar perto não machuca. A única dúvida é um pesquisador que sumiu dos registros.') } },
  button: 's:M11 22H4.500V2H14l5.500 5.500V11;c:14,16,1.300;c:18.500,14.500,1.100;c:17.500,19.500,1.300;c:21.500,18,1;c:13.500,21.500,1',
  ink: '#6a3fc0',
}
