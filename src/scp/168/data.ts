// SCP-168: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '168', name: { en: 'Sentient Calculator', 'pt-BR': 'Calculadora Consciente' }, link: { id: '079', why: { en: 'Another machine with a screen and opinions. That one would rather not see you.', 'pt-BR': 'Outra máquina com tela e opinião. Aquela prefere não ver você.' } }, cls: 'safe', author: 'A Fat Ghost', route: '/scp/168', site: null, loc: [39.1, -94.6], signal: { en: 'SIGNAL: a table being dragged inside a locked room', 'pt-BR': 'SINAL: uma mesa sendo arrastada dentro de uma sala trancada' }, hook: { en: 'They typed 6 ÷ 3. She went blank, then asked what time it was.', 'pt-BR': 'Digitaram 6 ÷ 3. Ela apagou e depois perguntou que horas eram.' } },
  room: { floor: 'near', act: x('Carry her to the window', 'Leve a calculadora até a janela'), line: x('A calculator that is slow at sums and wants to see the street', 'Uma calculadora que faz conta devagar e quer ver a rua') },
  care: {},
}
