// The intern goes up to the roof with whoever took the first day (C2, the owner's yes on 27/12/2026). He says one line at a
// time, in text only, and asks about the file that was read last. Each line rests on something the file itself says. He is
// also the one who writes the report of the day (views/shift-end.ts), and gets one thing wrong about each file.
import type { Lang } from '../i18n'
import type { Text } from '../data/alerts'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export const GLOBE = {
  first: x('This thing warns us when something turns up.', 'Isto avisa quando aparece alguma coisa.'),
  came: x('Look. That one is yours.', 'Olha. Esse é o seu.'),
  other: x('How was it with SCP-{n}? I have not read that one yet.', 'Como foi com o SCP-{n}? Essa eu ainda não li.'),
  bye: x('You know your way around now. I have a report to finish.', 'Você já conhece o caminho. Eu tenho um relatório para terminar.'),
}
/** What he says when they come back from each stop of the three doors. */
export const BACK_FROM: Record<string, Text> = {
  '586': x('I took a note about it. It came out as “a green pie”.', 'Fiz uma anotação sobre ele. Saiu “um pano verde”.'),
  '504': x('I told them a joke last week. This is my new lab coat.', 'Contei uma piada para eles semana passada. Este aqui é o meu jaleco novo.'),
  '1370': x('It swore to destroy me too. I said thank you.', 'Ele também jurou me destruir. Eu agradeci.'),
  '426': x('I did not stay long. I have two slots and a lever. I mean, it does.', 'Fiquei pouco tempo lá. Eu tenho duas fendas e uma alavanca. Quer dizer, ela tem.'),
  '2006': x('Did you scream? He is so happy when people scream.', 'Você gritou? Ele fica tão feliz quando gritam.'),
  '173': x('And the statue? I still close one eye at a time.', 'E a estátua? Eu ainda fecho um olho de cada vez.'),
  '096': x('You did not see his face, did you? Just shake your head.', 'Você não viu o rosto dele, viu? Só balance a cabeça.'),
  '049': x('He asked me if I was feeling well. I said I had never felt better.', 'Ele perguntou se eu estava bem. Eu disse que nunca estive melhor.'),
  '682': x('Did it speak to you? It spoke to me. I will not repeat it.', 'Ele falou com você? Comigo ele falou. Não vou repetir.'),
  '999': x('It hugged my leg and I missed a meeting.', 'Ele abraçou a minha perna e eu perdi uma reunião.'),
  '348': x('I had the soup when I was ill. There was a message at the bottom, so I called home.', 'Tomei a sopa quando fiquei doente. Tinha um recado no fundo, e eu liguei para casa.'),
  '2295': x('It mends whoever is hurt. I have stopped hiding my paper cuts.', 'Ele conserta quem se machuca. Parei de esconder os meus cortes de papel.'),
  '085': x('She waved at me from the paper. I waved back.', 'Ela acenou para mim do papel. Eu acenei de volta.'),
  '1762': x('I kept one of their notes. I do not know if there will be another.', 'Guardei um dos bilhetes deles. Não sei se vem outro.'),
  '4999': x('That one leaves people quiet for a while. I can wait.', 'Essa deixa a gente em silêncio por um tempo. Eu espero.'),
}
export const backFrom = (id: string, L: Lang) => (BACK_FROM[id] ?? GLOBE.other)[L].replace('{n}', id)
