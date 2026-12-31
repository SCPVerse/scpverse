// SCP-1733: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '1733', contain: 'safe', disrupt: 'dark', origin: 'ours', why: { disrupt: x('Everything happens inside one recording. Other tapes played on the same machine are ordinary, and so are the people who were at that game.', 'Tudo acontece dentro de uma gravação só. As outras fitas tocam normalmente no mesmo aparelho, e quem esteve naquele jogo não tem nada de estranho.') } },
  button: 'c#e07a2a:12,12,10;l:M2 12h20M12 2v20M5 5q6 7 0 14M19 5q-6 7 0 14',
  ink: '#3d5bff',
}
