import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A porcelain mask that talks, flatters and persuades people to let it out. Whoever puts it on loses their mind, and from then on it is the mask that speaks.', 'Uma máscara de porcelana que conversa, elogia e convence as pessoas a soltá-la. Quem a põe no rosto perde a mente, e quem passa a falar é a máscara.'),
  ours: x('This visit, Irene, everything the mask says and the things in the room are SCPVerse creations. This page never uses a microphone or a camera.', 'Esta visita, a Irene, tudo o que a máscara diz e as coisas da sala são criação do SCPVerse. Esta página não usa microfone nem câmera.'),
  lay: 'full',
  at: '0% 50%',
}
