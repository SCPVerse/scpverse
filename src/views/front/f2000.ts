import './f2000.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('It looks like a closed ranger station in Yellowstone. Under it there are machines that rebuild humanity after the end of the world, and they have been used before.', 'Parece um posto da guarda desativado, em Yellowstone. Embaixo dele há máquinas que refazem a humanidade depois do fim do mundo, e elas já foram usadas.'),
  lay: 'full',
  at: '50% 60%',
}
