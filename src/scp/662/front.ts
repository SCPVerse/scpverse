import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A small silver bell with no clapper. Shake it and Mr. Deeds arrives, a butler who brings almost anything he is asked for, as long as nobody sees him leave.', 'Um sino pequeno de prata, sem badalo. Quem o balança chama o sr. Deeds, um mordomo que traz quase tudo o que pedirem, desde que ninguém o veja sair.'),
  lay: 'card',
  at: '50% 60%',
}
