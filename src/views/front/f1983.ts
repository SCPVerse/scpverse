import './f1983.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('An empty farmhouse in Wyoming whose front door opened onto somewhere else. Dark shapes came out and attacked people, and the teams that went in did not come back.', 'Uma casa de fazenda vazia no Wyoming, com uma porta da frente que dava em outro lugar. De lá saíam vultos que atacavam pessoas, e as equipes que entraram não voltaram.'),
  ours: x('Teodoro Braga, Denise, what you do in the house and what happens there are SCPVerse creations; the agent in the original has another name and another voice. Some points are our reading of the file.', 'Teodoro Braga, Denise, o que você faz na casa e o que acontece ali são criação do SCPVerse; o agente do original tem outro nome e outra voz. Alguns pontos são leitura nossa da ficha.'),
  lay: 'left',
  at: '0% 60%',
}
