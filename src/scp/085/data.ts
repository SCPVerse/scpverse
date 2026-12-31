// SCP-085: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '085', name: { en: 'Hand-drawn “Cassy”', 'pt-BR': 'Cassy, Desenhada à Mão' }, link: { id: '914', why: { en: 'The machine that woke her up.', 'pt-BR': 'A máquina que a acordou.' } }, cls: 'safe', author: 'FritzWillie', route: '/scp/085', site: null, loc: [47, 8], signal: { en: 'SIGNAL: a pencil on paper, and nobody holding it', 'pt-BR': 'SINAL: um lápis no papel, e ninguém segurando' }, hook: { en: 'She lives on a sheet of paper. Draw her a floor.', 'pt-BR': 'Ela mora numa folha de papel. Desenhe um chão para ela.' } },
  room: { floor: 'near', act: x('Draw for Cassy', 'Desenhe para a Cassy'), line: x('Draw a floor, a door and a bench for a woman who lives on paper', 'Desenhe um chão, uma porta e um banco para uma mulher que mora no papel') },
  care: { line: ['sad'] },
}
