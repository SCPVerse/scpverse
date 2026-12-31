import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A cardboard box that fills up when somebody holds it. Inside is the pizza that person likes best, even if they do not know which one it is.', 'Uma caixa de papelão que se enche quando alguém a segura. Dentro vem a pizza preferida da pessoa, mesmo que ela não saiba qual é.'),
  ours: x('The counter, Cida, the table, the way the box chooses and what happens there are SCPVerse creations. The file does not say how the box finds out.', 'O balcão, a Cida, a mesa, o jeito como a caixa escolhe e o que acontece ali são criação do SCPVerse. A ficha não diz como a caixa descobre.'),
  lay: 'full',
  at: '0% 50%',
}
