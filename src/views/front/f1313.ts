import './f1313.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A sum in elementary algebra. Whoever works through every step, even just in their head, gets a full-grown brown bear for an answer, in the flesh, in the room or close by.', 'Uma conta de álgebra elementar. Quem passa por todas as etapas, mesmo só de cabeça, ganha como resposta uma ursa-parda adulta, de carne e osso, na sala ou ali perto.'),
  ours: x('The sum on this board is made up and harmless. Hutchinson and the team, what they say and what happens here are SCPVerse creations. Some things differ from the file.', 'A conta deste quadro é inventada e inofensiva. Hutchinson e a equipe, o que dizem e o que acontece aqui são criação do SCPVerse. Algumas coisas são diferentes da ficha.'),
  lay: 'left',
  at: '3% 50%',
}
