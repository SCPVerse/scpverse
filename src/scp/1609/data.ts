// SCP-1609: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1609', name: { en: 'The Remains of a Chair', 'pt-BR': 'Os Restos de uma Cadeira' }, link: { id: '5031', why: { en: 'Another one that got better once somebody was kind to it, day after day.', 'pt-BR': 'Outro que melhorou quando passaram a tratá-lo bem, um dia depois do outro.' } }, cls: 'euclid', author: 'Rioghail', route: '/scp/1609', site: null, hook: { en: 'It is mulch in a flower bed, and it scares easily. Show it what you are holding.', 'pt-BR': 'É a cobertura de um canteiro e se assusta fácil. Mostre o que você tem na mão.' } },
  room: { floor: 'near', act: x('Compliment the mulch', 'Elogie a cobertura'), line: x('A well-kept flower bed. Come in slowly, without your keys', 'Um canteiro bem cuidado. Entre devagar e sem chaves') },
  care: { line: ['sad', 'death'] },
}
