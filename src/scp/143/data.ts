// SCP-143: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '143', name: { en: 'The Bladewood Grove', 'pt-BR': 'O Bosque das Lâminas' }, link: { id: '038', why: { en: 'Another tree nobody should touch with bare hands. That one copies whoever does.', 'pt-BR': 'Outra árvore em que não se encosta sem luva. Aquela copia quem encosta.' } }, cls: 'euclid', author: 'Kain Pathos Crow', route: '/scp/143', site: null, place: { en: 'a valley beside Bio-Research Area-12', 'pt-BR': 'um vale ao lado da Área de Pesquisa Biológica 12' }, signal: { en: 'SIGNAL: glass ringing in a valley, and no windows for miles', 'pt-BR': 'SINAL: vidro tinindo num vale, e nenhuma janela por perto' }, hook: { en: 'Three hundred cherry trees whose petals are thin, pale and sharp as razors. The danger is the wind.', 'pt-BR': 'Trezentas cerejeiras de pétalas finas, claras e afiadas como navalha. O perigo é o vento.' } },
  room: { floor: 'far', act: x('Wait for the wind to pass', 'Espere o vento passar'), line: x('Pick up petals that cut like razors, slowly, and only while the air is still', 'Recolha pétalas que cortam como navalha, devagar e só com o ar parado') },
  care: { line: ['death'] },
}
