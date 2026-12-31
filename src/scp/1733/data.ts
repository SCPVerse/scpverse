// SCP-1733: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1733', name: { en: 'Season Opener', 'pt-BR': 'A Abertura da Temporada' }, link: { id: '423', why: { en: 'There, somebody walks into stories. Here, nobody can walk out of one.', 'pt-BR': 'Lá, uma pessoa entra nas histórias. Aqui, ninguém consegue sair de uma.' } }, cls: 'safe', author: 'bbaztek', route: '/scp/1733', site: null, signal: { en: 'SIGNAL: a recorded basketball game where the crowd booed, and yesterday it did not', 'pt-BR': 'SINAL: um jogo gravado em que a torcida vaiou, e ontem não tinha vaiado' }, hook: { en: 'A recorded basketball game. The people in it remember every time it was played.', 'pt-BR': 'Um jogo de basquete gravado. Quem está nele se lembra de cada vez que alguém deu play.' } },
  room: { floor: 'near', act: x('Watch the game again', 'Veja o jogo de novo'), line: x('A tape room with one recorder. Compare two showings and mark what changed', 'Uma sala de fitas com um gravador. Compare duas exibições e marque o que mudou') },
  care: { hush: true },
}
