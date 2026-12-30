import './f2399.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('An enormous war machine that fell into Jupiter in 1665. It is still repairing itself, and orders keep coming for it from another galaxy.', 'Uma máquina de guerra enorme que caiu em Júpiter em 1665. Ela continua se consertando, e ainda chegam ordens para ela de outra galáxia.'),
  ours: x('The watch at the barrier, what you do there, the voices and the log are SCPVerse creations. The orders are our summary. Some points are our reading of the file.', 'O plantão na barreira, o que você faz ali, as vozes e o livro de turno são criação do SCPVerse. As ordens são resumo nosso. Alguns pontos são leitura nossa da ficha.'),
  lay: 'full',
  at: '70% 50%',
}
