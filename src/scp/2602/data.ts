// SCP-2602: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '2602', name: { en: 'Exbibliothetic', 'pt-BR': 'Ex-biblioteca' }, link: { id: '055', why: { en: 'There, nobody can hold on to the information. Here, it will not let go.', 'pt-BR': 'Lá, a informação escapa de todo mundo. Aqui, ela não larga ninguém.' } }, cls: 'safe', label: 'Former', author: 'Akumeoy', route: '/scp/2602', site: null, loc: [52.4, -1.5], place: { en: 'a town in England', 'pt-BR': 'uma cidade da Inglaterra' }, signal: { en: 'SIGNAL: a brick building that used to be a library', 'pt-BR': 'SINAL: um prédio de tijolo que já foi uma biblioteca' }, hook: { en: 'It used to be a library. Try saying anything else about it.', 'pt-BR': 'Já foi uma biblioteca. Tente dizer outra coisa sobre ele.' } },
  room: { floor: 'far', act: x('Tidy up a report', 'Revise um relatório'), line: x('A building that used to be a library. That is all anybody manages to write here', 'Um prédio que já foi uma biblioteca. É só o que se consegue escrever aqui') },
  care: {},
}
