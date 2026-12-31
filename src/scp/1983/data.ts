// SCP-1983: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1983', name: { en: 'Doorway to Nowhere', 'pt-BR': 'Porta para Lugar Nenhum' }, link: { id: '087', why: { en: 'Another dark place that has a lamp in it.', 'pt-BR': 'Outro lugar escuro com uma lâmpada dentro.' } }, cls: 'keter', author: 'DrEverettMann', route: '/scp/1983', site: null, loc: [43.0, -107.5], signal: { en: 'SIGNAL: a farmhouse in Wyoming, a light going on and off in the front window', 'pt-BR': 'SINAL: uma casa de fazenda no Wyoming, uma luz que acende e apaga na janela da frente' }, hook: { en: 'The front door of a farmhouse opens on another place, and what lives there needs light to have edges.', 'pt-BR': 'A porta da frente de uma casa de fazenda dá em outro lugar, e o que mora lá precisa de luz para ter borda.' } },
  room: { floor: 'far', act: x('Turn off the light', 'Apague a luz'), line: x('In this house light gives the shadows their edges. Put it out and go through', 'Nesta casa a luz dá borda às sombras. Apague e atravesse') },
  care: { stop: ['dark', 'horror'], line: ['death', 'sad'] },
}
