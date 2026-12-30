import './f002.css'
import { report } from '../pages/scp002-end'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A lump of flesh that fell from space. Inside is a furnished flat, and after somebody vanishes in there, the next photograph shows new furniture.', 'Um caroço de carne que caiu do espaço. Dentro há um apartamento mobiliado e, quando alguém some lá, a foto seguinte mostra móveis novos.'),
  ours: x('The inspection, the photographs, the tests, the people and the order of events are SCPVerse creations, and so is the look of the place. The file leaves much of this open. The photographs are drawn by code.', 'A vistoria, as fotografias, os testes, as pessoas e a ordem dos acontecimentos são criação do SCPVerse, e a aparência do lugar também. A ficha deixa muito disso em aberto. As fotografias são desenhadas por código.'),
  lay: 'side',
  at: '62% 50%',
  // the game leaves its file empty: these are the facts of the inspection report (R in scp002-lines.ts)
  file: {
    about: [
      x('A lump of flesh that looks like a tumour, of about 60 cubic metres, with one iron hatch. Inside is an ordinary cheap flat. The room has a window that does not exist from outside.', 'Um caroço de carne com jeito de tumor, de uns 60 metros cúbicos, com uma escotilha de ferro. Por dentro é um apartamento barato e comum. A sala tem uma janela que não existe do lado de fora.'),
      x('Up close, the furniture is carved bone, woven hair and other things that a human body makes. In every object tested so far, the laboratory found separate DNA, whole or in pieces.', 'De perto, a mobília é osso esculpido, cabelo trançado e outras coisas que o corpo humano produz. Em cada objeto testado até agora, o laboratório achou um DNA separado, inteiro ou em pedaços.'),
      x('Seven members of staff have vanished in there to date. When somebody vanishes, the room gains furniture. Animals and dead bodies do nothing to it.', 'Sete pessoas da equipe sumiram lá dentro até hoje. Quando alguém some, a sala ganha móveis. Com bicho e com cadáver, nada acontece.'),
      x('It fell from space in northern Portugal, inside a shell of rock. General Mulhausen tested it on three men from the village, and all three vanished. So that nobody outside would know, he ordered about a third of the village killed.', 'Caiu do espaço no norte de Portugal, dentro de uma casca de pedra. O general Mulhausen testou com três homens da aldeia, e os três sumiram. Para que ninguém de fora soubesse, mandou matar cerca de um terço da aldeia.'),
    ],
    contain: [
      x('It stays plugged in all the time, as if it were charging, and the air pressure around it is kept lower than outside. If the power goes out, the emergency barrier is closed and everybody leaves the area.', 'Fica ligado na tomada o tempo todo, como se estivesse carregando, e a pressão do ar em volta dele é sempre mais baixa que a de fora. Se a luz cair, a barreira de emergência é fechada e todo mundo sai da área.'),
      x('Within 20 metres, only in twos or more, touching each other all the time. Going in takes Level 3, or written permission from two Level 4 administrators who work somewhere else.', 'A menos de 20 metros, só em duas pessoas ou mais, encostadas uma na outra o tempo todo. Para entrar é preciso Nível 3, ou autorização por escrito de dois administradores de Nível 4 que trabalhem em outro lugar.'),
    ],
  },
  page: {
    down: x('Scroll down to read the inspection report', 'Role para ler o laudo da vistoria'),
    wear: (ctx) => ctx.onEnd(report(ctx)),
    end: { h: x('Two photographs of the same room', 'Duas fotos da mesma sala'), play: x('Find what changed between one and the next.', 'Ache o que mudou de uma para a outra.') },
  },
}
