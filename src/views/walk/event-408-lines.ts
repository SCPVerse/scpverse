// Words of the day the butterflies were hungry (event-408.ts). ../../../pesquisa/falas/408.json is made from SAY: change
// a line here and there together. The facts are in SCP-408; the corridor, Nilo and the trolley are ours.
import type { Lang } from '../../i18n'

type Two = [en: string, pt: string]
/** All said by Nilo. */
export const SAY = {
  open: ['Don’t touch anything! They’re all open. All of them!', 'Não encosta em nada! Abriram todas. Todas!'],
  line: ['I count one cat on this floor. One.', 'Eu conto uma gata neste andar. Uma.'],
  flew: ['That was Josie. Was it?', 'Isso aí era a Josie. Era?'],
  hint: ['The feeder on the trolley is empty. Who was supposed to fill it?', 'O bebedouro do carrinho está vazio. Quem devia ter enchido?'],
  after: ['Somebody forgot their sugar. The whole night, that was all it was.', 'Esqueceram o açúcar delas. Era só isso, a noite toda.'],
  coffee: ['And they took mine.', 'E levaram o meu.'],
  ours: ['That one is ours.', 'Essa é a nossa.'],
  sugar: ['The butterflies found the sugar for my coffee. Ate it all and settled down.', 'As borboletas acharam o açúcar do meu café. Comeram tudo e sossegaram.'],
} satisfies Record<string, Two>
export type Key = keyof typeof SAY

export const UI = {
  en: {
    pet: 'Stroke the cat', fill: 'Fill the feeder', sign: 'Sign the sheet',
    /** What the swarm writes with its wings, one word at a time. */
    words: ['HUNGRY', 'BETTER', 'CAT'],
    sheet: ['Sugar water.', 'Every week.', 'We do mean every week.'],
    start: 'The doors look broken open. The wall is changing colour. Grey cats walk by in a line, all exactly alike. Every door still opens as always.',
    again: 'The doors still look broken open, and the grey cats are still walking by. Every door opens as always.',
    flew: 'The cat comes apart into black and yellow butterflies, and comes together again a little further on.',
    wrote: 'The butterflies write in the air: {w}.',
    end: 'The butterflies let go of the doors, the wall and the cats, and fly to the feeder. The doors were never broken. One cat is still sitting there: Josie.',
    calmed: 'The butterflies let go of the doors, the wall and the cats. The doors were never broken. The feeder by the wall is still empty.',
    quiet: 'Butterflies are drinking from the feeder on the trolley.',
    credit: 'Based on “SCP-408” by Dr Kondraki, SCP Wiki, CC BY-SA 3.0. Nilo, this corridor and the trolley are SCPVerse’s own.',
    file: 'Read the file of SCP-408',
  },
  'pt-BR': {
    pet: 'Fazer carinho', fill: 'Encher o bebedouro', sign: 'Assinar a folha',
    words: ['FOME', 'PASSOU', 'GATA'],
    sheet: ['Água com açúcar.', 'Toda semana.', 'Toda semana mesmo.'],
    start: 'As portas parecem arrombadas. A parede muda de cor. Passa uma fila de gatas cinzentas, todas iguais. Todas as portas continuam abrindo como sempre.',
    again: 'As portas ainda parecem arrombadas, e as gatas cinzentas continuam passando. Todas as portas abrem como sempre.',
    flew: 'A gata se desfaz em borboletas pretas e amarelas, que se juntam de novo um pouco adiante.',
    wrote: 'As borboletas escrevem no ar: {w}.',
    end: 'As borboletas largam as portas, a parede e as gatas e voam para o bebedouro. As portas nunca foram arrombadas. Uma gata continua sentada: a Josie.',
    calmed: 'As borboletas largam as portas, a parede e as gatas. As portas nunca foram arrombadas. O bebedouro perto da parede continua vazio.',
    quiet: 'Borboletas bebem no bebedouro do carrinho.',
    credit: 'Baseado em “SCP-408”, de Dr Kondraki, SCP Wiki, CC BY-SA 3.0. O Nilo, este corredor e o carrinho são do SCPVerse.',
    file: 'Ler a ficha do SCP-408',
  },
} satisfies Record<Lang, object>
