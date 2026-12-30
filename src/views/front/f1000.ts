import './f1000.css'
import { FILE } from '../pages/scp1000-lines'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A nocturnal ape up to three metres tall that lives on every continent and keeps away from people. The Foundation spoils every proof of it, so that nobody believes.', 'Um primata noturno de até três metros, que vive em todos os continentes e evita gente. A Fundação estraga cada prova dele, para ninguém acreditar.'),
  ours: x('The cutting room, the people, the things you handle, the pictures and everything written and heard are SCPVerse creations. The article tells very little about some of this.', 'A sala de montagem, as pessoas, as coisas que você manuseia, as imagens e tudo o que se lê e se ouve são criação do SCPVerse. A ficha conta muito pouco sobre parte disso.'),
  lay: 'side',
  at: '34% 50%',
  // the rest of the file is what the letter in the game tells
  file: { about: [FILE.about[0]], contain: FILE.contain },
}
