// Three people go in: you, somebody who watches with you, and one who cleans. What changes is only who the
// second pair of eyes belongs to.
// mate: an agent, always there · two: a second person at the same screen, who took the other clipboard
export type Mode = 'mate' | 'two'
/** Milliseconds of watched cleaning until the floor is done. With the camera on, real eyes blink far more often. */
export const GOAL: Record<Mode, number> = { mate: 90_000, two: 90_000 }
export const CAMERA_GOAL = 30_000

export const X = {
  en: {
    enter: 'You, an agent and a cleaner go in. The door locks.', enterTwo: 'The two of you and a cleaner go in. The door locks.',
    board: 'There is one more clipboard', boardFor: 'for whoever came with you', boardBack: 'Hang the clipboard back', boardBackFor: 'the agent takes over again',
    taken: 'One of you blinks with Space, the other with Enter.', takenTouch: 'A blink button for each of you.',
    warn: 'The tube is humming.', both: 'Nobody was looking.', keep: 'Still shut. Still walking.',
    alone: { mate: 'And the agent blinked.', two: 'And whoever came with you blinked.' }, heldTwo: 'Whoever came with you kept looking.',
    floor: ['Half the floor is clean.', 'Only the far corner is left.'], done: 'The floor is clean. The door unlocks.',
    mate: 'Agent', p1: 'You', p2: 'Whoever came along',
    say: {
      start: 'I’ll blink first. Keep your eyes on it.', first: 'I’m back. Your turn: blink.',
      warn: ['Blinking.', 'My turn, blinking.', 'I need to blink.', 'Hold it, blinking.'], back: ['I’m back.', 'Got it. Go.', 'Eyes on it.'],
      hold: ['Go ahead, I’m looking.', 'Blink. I’ve got it.', 'I’m holding it.'], held: ['I kept my eyes on it for you.', 'It never moved. I was looking.'], dark: 'Can’t see it!', leave: 'Walk backwards with me. Eyes on it until the door locks.',
      help: ['Blink now, while I’m looking. Space, or the button.', 'When I say “blinking”, keep yours open until I’m back.'],
    },
    help2: 'Say “blinking” out loud. One blinks, the other holds.',
    lost: 'For one moment nobody was looking. The procedure exists because of that moment.',
    clean: 'Cleaning', cleanV: ['Barely started', 'Left halfway', 'One corner to go'],
    with: { mate: 'Visitor and one agent', two: 'Two visitors' }, save: 'Take a copy', again: 'Go in again',
    out: 'The door is locked again', outP: 'All three of you are out and the floor is clean. In two weeks somebody has to go back in.',
    outS: 'From the other side of the door comes the sound of stone scraping. Nobody is in there.', card: 'On the way out they hand you a level 2 card: the lid in the cell door, further down, opens now.',
    outL: 'The cell door from the outside, locked. Light shows under it, and something crosses the light.',
    cc: { scrape: 'stone dragging', hum: 'the light tube hums', lock: 'the door locks', unlock: 'the door unlocks', mop: 'wet mop on concrete', behind: 'stone scraping behind the door', agent: 'agent: “{s}”' },
  },
  'pt-BR': {
    enter: 'Entram você, um agente e a limpeza. A porta tranca.', enterTwo: 'Entram vocês dois e a limpeza. A porta tranca.',
    board: 'Tem mais uma prancheta', boardFor: 'para quem veio com você', boardBack: 'Devolver a prancheta', boardBackFor: 'o agente volta a vigiar',
    taken: 'Uma pessoa pisca com Espaço, a outra com Enter.', takenTouch: 'Um botão de piscar para cada pessoa.',
    warn: 'A lâmpada está zumbindo.', both: 'Ninguém estava olhando.', keep: 'Olhos fechados. Ela segue andando.',
    alone: { mate: 'E o agente piscou.', two: 'E quem veio junto piscou.' }, heldTwo: 'Quem veio junto segurou o olhar.',
    floor: ['Metade do chão já está limpa.', 'Só falta o canto do fundo.'], done: 'O chão está limpo. A porta destranca.',
    mate: 'Agente', p1: 'Você', p2: 'Quem veio junto',
    say: {
      start: 'Eu pisco primeiro. Fica de olho nela.', first: 'Voltei. Agora pisca você.',
      warn: ['Vou piscar.', 'Minha vez, piscando.', 'Preciso piscar.', 'Segura aí, piscando.'], back: ['Voltei.', 'Pronto. Pode ir.', 'Tô de olho.'],
      hold: ['Pode piscar, tô olhando.', 'Pisca. Eu seguro.', 'Tô segurando.'], held: ['Fiquei de olho nela por você.', 'Ela nem se mexeu. Eu estava olhando.'], dark: 'Não tô vendo nada!', leave: 'Vem de costas comigo. Olho nela até a porta trancar.',
      help: ['Pisca agora, que eu tô olhando. Espaço, ou o botão.', 'Quando eu disser “piscando”, fica de olho aberto até eu voltar.'],
    },
    help2: 'Digam “piscando” em voz alta. Uma pessoa pisca, a outra segura.',
    lost: 'Por um instante, ninguém estava olhando. O procedimento existe por causa desse instante.',
    clean: 'Limpeza', cleanV: ['Mal começou', 'Parou na metade', 'Faltava um canto'],
    with: { mate: 'Visitante e um agente', two: 'Dois visitantes' }, save: 'Levar uma cópia', again: 'Entrar de novo',
    out: 'A porta trancou de novo', outP: 'Vocês três saíram e o chão ficou limpo. Daqui a duas semanas alguém precisa entrar outra vez.',
    outS: 'Do outro lado da porta vem um som de pedra raspando. Não tem ninguém lá dentro.', card: 'Na saída, entregam a você um cartão de nível 2: a tampa na porta da cela, mais abaixo, agora abre.',
    outL: 'A porta da cela vista de fora, trancada. Há luz embaixo dela, e alguma coisa passa na frente da luz.',
    cc: { scrape: 'pedra arrastando', hum: 'a lâmpada zumbe', lock: 'a porta tranca', unlock: 'a porta destranca', mop: 'esfregão molhado no concreto', behind: 'pedra raspando atrás da porta', agent: 'agente: “{s}”' },
  },
}
/** The settings panel answers "what do I do here?" with these. */
const h = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const HERE = [
  h('Keep your eyes on the statue while the floor gets cleaned. It only moves when nobody is looking.', 'Fique de olho na estátua enquanto limpam o chão. Ela só anda quando ninguém está olhando.'),
  h('An agent watches with you and says so before blinking. Never blink at the same time.', 'Um agente vigia com você e avisa antes de piscar. Nunca pisquem ao mesmo tempo.'),
  h('Blink with Space or the button, while the agent is looking. If the bar empties, you end up blinking anyway.', 'Pisque com Espaço ou com o botão, enquanto o agente olha. Se a barra acabar, você pisca de qualquer jeito.'),
  h('With the bar empty, keep the pointer, or a finger, on its head to hold out a little longer.', 'Com a barra vazia, deixe o cursor, ou o dedo, na cabeça dela para aguentar mais um pouco.'),
  h('The tube hums before the light fails. In the dark nobody sees anything, so that is a good time to blink.', 'A lâmpada zumbe antes de a luz falhar. No escuro ninguém enxerga, então é uma boa hora para piscar.'),
  h('Scrolling away or changing tabs counts as looking away.', 'Rolar a página ou trocar de aba conta como desviar o olhar.'),
  h('For two people, take the clipboard on the wall: one blinks with Space, the other with Enter. On a phone there is a button for each.', 'Para duas pessoas, pegue a prancheta na parede: uma pisca com Espaço, a outra com Enter. No celular há um botão para cada.'),
  h('With the camera on, your own eyes do the blinking.', 'Com a câmera ligada, quem pisca são os seus olhos de verdade.'),
]
