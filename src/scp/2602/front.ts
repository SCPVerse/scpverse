import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A building in England that used to be a library. Nobody manages to write about it without saying so, over and over.', 'Um prédio na Inglaterra que já foi uma biblioteca. Ninguém consegue escrever sobre ele sem repetir isso, várias vezes.'),
  ours: x('The desk, the report, the photographs, the people and what happens to them are SCPVerse creations. Some of the odd things are in the file, and others are ours.', 'A mesa, o relatório, as fotos, as pessoas e o que acontece com elas são criação do SCPVerse. Algumas das esquisitices estão na ficha, e outras são nossas.'),
  lay: 'side',
  at: '40% 20%',
  words: true,
}
