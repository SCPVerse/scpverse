// SCP-4666: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '4666',
    name: { en: 'The Yule Man', 'pt-BR': 'O Homem do Natal' },
    link: { id: '087', why: { en: 'Another sound that comes from where nobody is.', 'pt-BR': 'Outro som que vem de onde não há ninguém.' } },
    cls: 'keter',
    author: 'Hercules Rockefeller',
    route: '/scp/4666',
    site: null,
    loc: [61.5, 24.5],
    place: { en: 'Uncontained, north of 40° N', 'pt-BR': 'Não contido, ao norte de 40° N' },
    signal: { en: 'SIGNAL: footprints in the snow, a house far from town', 'pt-BR': 'SINAL: pegadas na neve, casa afastada da cidade' },
    hook: {
      en: 'Active twelve nights a year. The next one may be tonight.',
      'pt-BR': 'Ativo em doze noites por ano. A próxima pode ser hoje.',
    },
  },
  room: { floor: 'keter', act: x('Look out of the window', 'Olhe pela janela'), line: x('Twelve winter nights in December, a quiet farm the rest of the year', 'Doze noites de inverno em dezembro, uma fazenda quieta no resto do ano') },
  care: { stop: ['child', 'massacre', 'horror', 'chase'] },
}
