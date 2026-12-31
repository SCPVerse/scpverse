// SCP-3309: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '3309', name: { en: 'Where We Go When We Fade, Fade Away', 'pt-BR': 'Para Onde Vamos Quando Sumimos' }, link: { id: '055', why: { en: 'Another one that no file manages to hold on to.', 'pt-BR': 'Outro que nenhuma ficha consegue segurar.' } }, cls: 'keter', author: 'Lt Flops & PhamtomGuy', route: '/scp/3309', site: null, place: { en: 'RAISA Archives', 'pt-BR': 'Arquivos da RAISA' }, signal: { en: 'SIGNAL: a polite note on a file, and nobody saw who left it', 'pt-BR': 'SINAL: um bilhete educado numa ficha, e quem deixou não foi visto' }, hook: { en: 'A note turns up on a file. The next day the file is blank, and so is every copy.', 'pt-BR': 'Aparece um bilhete na ficha. No dia seguinte ela está em branco, e todas as cópias também.' } },
  room: { floor: 'near', act: x('Tell it another way', 'Conte de outro jeito'), line: x('Files that go blank overnight. What somebody says in other words stays', 'Fichas que ficam em branco de um dia para o outro. O que alguém conta com outras palavras fica') },
  care: {},
}
