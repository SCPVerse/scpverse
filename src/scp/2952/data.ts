// SCP-2952: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '2952', name: { en: 'Conveyance Of Regional Gwerin Internationally', 'pt-BR': 'Transporte Internacional de Gwerin Regionais' }, link: { id: '3000', why: { en: 'Another animal too long for anybody to see all of it at once.', 'pt-BR': 'Outro bicho comprido demais para ver inteiro de uma vez.' } }, cls: 'safe', author: 'AbsentmindedNihilist', route: '/scp/2952', site: null, loc: [45.5, -122.7], signal: { en: 'SIGNAL: a dog barks in Portland, and his tail wags in Japan', 'pt-BR': 'SINAL: um cachorro late em Portland, e o rabo dele abana no Japão' }, hook: { en: 'A corgi more than 30,000 km long. He will not leave his spot, and there is a timetable.', 'pt-BR': 'Um corgi com mais de 30 mil quilômetros. Ele não sai do lugar, e existe uma tabela de horários.' } },
  room: { floor: 'near', act: x('Call the dog', 'Chame o cachorro'), line: x('A garage with the front end of a very long corgi. He wants to come and does not', 'Uma garagem com a parte da frente de um corgi muito comprido. Ele quer vir e não vem') },
  care: { line: ['animals'] },
}
