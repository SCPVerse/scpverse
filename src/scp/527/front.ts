import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A man, 1.67 m tall, with the head of a gold barb, a small freshwater fish. From the neck down it is an ordinary human body, and he talks like anybody else.', 'Um homem de 1,67 m com cabeça de barbo dourado, um peixinho de água doce. Do pescoço para baixo é um corpo humano comum, e ele fala como qualquer pessoa.'),
  ours: x('The things around him, much of what he says and how the visit ends are SCPVerse creations. In the file, Dr. Baker does the asking.', 'As coisas em volta dele, boa parte do que ele diz e o jeito como a visita acaba são criação do SCPVerse. Na ficha, quem pergunta é o Dr. Baker.'),
  lay: 'left',
  at: '46% 50%',
  words: true,
}
