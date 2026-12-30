import './f2000.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('It looks like a closed ranger station in Yellowstone. Under it there are machines that rebuild humanity after the end of the world, and they have been used before.', 'Parece um posto da guarda desativado, em Yellowstone. Embaixo dele há máquinas que refazem a humanidade depois do fim do mundo, e elas já foram usadas.'),
  ours: x('The things you work with, the recorded voice, the years on this page and the ending are SCPVerse creations. Parts of it come from the file.', 'As coisas com que você trabalha, a voz gravada, os anos desta página e o fim são criação do SCPVerse. Algumas partes vêm da ficha.'),
  lay: 'full',
  at: '50% 60%',
}
