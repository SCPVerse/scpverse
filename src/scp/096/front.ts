import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A pale, very tall figure, calm almost all day. If anyone sees his face, even in a photo, he runs to that person, wherever they are.', 'Uma figura pálida e muito alta, calma quase o dia todo. Se alguém vê o rosto dele, mesmo numa foto, ele corre até essa pessoa, onde ela estiver.'),
  ours: x('The control room, the places, the people on the telephone, the times and some rules of the chase are SCPVerse creations, and one second here is a minute out there. Some of what you see comes from the report on Incident 096-1-A, also by Dr Dan.', 'A sala de controle, os lugares, as pessoas ao telefone, os horários e algumas regras da caçada são criação do SCPVerse, e um segundo aqui é um minuto lá fora. Parte do que você vê vem do relatório do Incidente 096-1-A, também de Dr Dan.'),
  act: x('Find out who saw his face', 'Descubra quem viu o rosto'),
  lay: 'full',
  at: '50% 50%',
}
