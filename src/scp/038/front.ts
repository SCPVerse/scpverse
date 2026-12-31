import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A tree that copies whatever touches its bark. In a few minutes another one has grown, be it a key, a chair or a person.', 'Uma árvore que copia tudo o que encosta na casca dela. Em poucos minutos nasce outro igual, seja uma chave, uma cadeira ou uma pessoa.'),
  ours: x('The objects you try, Dr. Klein’s voice and some of what grows here are SCPVerse creations. Some points are our reading of the file, and time runs faster here.', 'Os objetos que você testa, a voz de Dr. Klein e parte do que nasce aqui são criação do SCPVerse. Alguns pontos são leitura nossa da ficha, e aqui o tempo corre mais depressa.'),
  lay: 'left',
  at: '47% 50%',
}
