import './f003.css'
import { doorEnd } from '../pages/scp003-end'
import type { Kept } from '../pages/scp003'
import { getNote } from '../../store'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A living circuit board made of nail, hair and insect shell. When it gets cold, it grows and changes everything around it.', 'Uma placa de circuito viva, feita de unha, cabelo e casca de inseto. Quando esfria, ela cresce e transforma tudo em volta.'),
  ours: x('The night, the things in the room, the person you meet and what happens are SCPVerse creations. Some points are our reading of the file.', 'A noite, as coisas da sala, a pessoa que você encontra e o que acontece são criação do SCPVerse. Alguns pontos são leitura nossa da ficha.'),
  lay: 'full',
  at: '100% 50%',
  page: {
    down: x('Scroll down to hear five things before the door opens', 'Role para saber cinco coisas antes de a porta abrir'),
    wear: (ctx) => {
      const door = doorEnd(ctx, getNote<Kept | null>('003', null))
      // the button in there goes back up to the table of the game: here the game is behind the controller
      ctx.root.querySelector('.po-why')!.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('button')) return; e.stopPropagation(); ctx.root.querySelector<HTMLElement>('.fr-go')!.click() }, true)
      ctx.onEnd(door.off)
    },
    end: { h: x('Now the door opens', 'Agora a porta se abre'), play: x('The heating has gone out, and the board must not get cold.', 'O aquecimento apagou, e a placa não pode esfriar.') },
  },
}
