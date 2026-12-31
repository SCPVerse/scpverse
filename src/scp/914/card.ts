// SCP-914: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '914', contain: 'safe', disrupt: 'dark', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('It does nothing until somebody winds the key, and it only changes what was put in the booth.', 'Fica parada até girarem a chave, e só muda o que foi posto na cabine.'),
      risk: x('Standing beside it is harmless, but testing on living things had to be banned.', 'Ficar ao lado dela não faz mal, mas os testes com seres vivos tiveram de ser proibidos.'),
    },
  },
  button: 'w:M12 .7v22.600M.7 12h22.600M4 4l16 16M20 4L4 20;c:12,12,8.600;d:12,12,4.200;s#e0a63c:M12 12V5',
  ink: '#a8782c',
}
