// SCP-033: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '033', name: { en: 'The Missing Number', 'pt-BR': 'O Número que Faltava' }, link: { id: '1313', why: { en: 'Another piece of mathematics that does not stay on the paper.', 'pt-BR': 'Outra matemática que não fica quieta no papel.' } }, cls: 'euclid', author: 'Mulciber', route: '/scp/033', site: null, signal: { en: 'SIGNAL: a sheet of paper somebody calls ugly, and is glad of it', 'pt-BR': 'SINAL: uma folha de papel que alguém chama de feia, e gosta' }, hook: { en: 'A whole number that mathematics had missed. It only rests on paper where nothing matches.', 'pt-BR': 'Um número inteiro que a matemática não viu. Só sossega em papel onde nada combina.' } },
  room: { floor: 'near', act: x('Tear a sheet, badly', 'Rasgue uma folha bem torta'), line: x('A number we had missed, kept on paper with no square corner', 'Um número que faltava, guardado em papel sem nenhum canto reto') },
  care: {},
}
