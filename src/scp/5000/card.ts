// SCP-5000: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '5000', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('The suit is broken, and the only thing it still does is store files.', 'O traje está quebrado, e a única coisa que ainda faz é guardar arquivos.'),
      risk: x('It no longer has any effect on whoever is near.', 'Já não tem efeito nenhum em quem está perto.'),
    },
  },
  button: 'f:M3.500 22.500V11a8.500 9.500 0 0 1 17 0v11.500H15V17H9v5.500z;h:M6.500 9h11v4h-11z',
  ink: '#b4522b',
}
