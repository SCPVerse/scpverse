// A13: what the side-by-side page adds to the general file: the rules of the files that have a page of their own
// (written from their containment procedures), what each class says about containing, and pairs worth a look.
import { shortIds, shortRule } from './short-text'
import type { Lang } from '../i18n'

type Two = [en: string, pt: string]
const RULES: Record<string, Two> = {
  '173': ['Go in with three people or more. Two of them keep their eyes on it the whole time.', 'Entre com três pessoas ou mais. Duas ficam de olho nele o tempo todo.'],
  '914': ['Nothing alive goes in. Every test needs approval and a written list.', 'Nada vivo entra na máquina. Todo teste precisa de aprovação e de uma lista escrita.'],
  '999': ['It wanders around the building by day and sleeps in its pen. Staff on a break may play with it.', 'De dia anda solto pelo prédio, à noite dorme no cercado. Quem está de folga pode brincar com ele.'],
  '087': ['The door is disguised as a cleaning cupboard, and nobody goes down any more.', 'A porta está disfarçada de armário de limpeza, e ninguém desce mais.'],
  '055': ['No guards at the door. Everybody else stays at least 50 metres away.', 'Nada de guardas na porta. Todo o resto do pessoal fica a pelo menos 50 metros.'],
  '426': ['It stays in a room with no windows, and its staff changes every month.', 'Fica numa sala sem janelas, e a equipe é trocada todo mês.'],
  '4666': ['It is not contained. The Foundation listens to police and internet reports and sends whoever is nearest.', 'Não está contido. A Fundação acompanha a polícia e a internet e manda quem estiver mais perto.'],
  '096': ['An airtight steel cube, 5 metres on each side. No cameras inside, and no pictures of it anywhere.', 'Um cubo de aço vedado, com 5 metros de lado. Nenhuma câmera dentro e nenhuma foto dele em lugar nenhum.'],
  '079': ['Never connect it to a phone line, a network or a wall socket.', 'Nunca ligue numa linha telefônica, numa rede ou numa tomada.'],
  '2521': ['Do not write or talk about it. Its own file is made of drawings.', 'Não escreva nem fale sobre ele. A própria ficha é feita de desenhos.'],
  '294': ['Only level 2 or above may use it, with two guards on duty.', 'Só usa quem tem nível 2 ou mais, com dois guardas de plantão.'],
  '1171': ['A Foundation doctor lives in the house under a cover story, behind a high wall.', 'Um doutor da Fundação mora na casa com uma história de fachada, atrás de um muro alto.'],
  '3008': ['Nobody goes in without permission. Whoever comes out is questioned and made to forget.', 'Ninguém entra sem permissão. Quem sai é interrogado e toma remédio para esquecer.'],
  '2317': ['The rule you are shown depends on how much you are allowed to know.', 'A regra que aparece para você depende de quanto você pode saber.'],
}
/** One line on how to contain it, or nothing when we have not read that article. */
export const howTo = (id: string, L: Lang): string => {
  const i = L === 'en' ? 0 : 1
  return RULES[id]?.[i] ?? shortRule(id, L)
}
export const known = () => [...new Set([...Object.keys(RULES), ...shortIds()])]

/** How hard to contain, by class. 0: nothing left to contain. Missing: the class does not say. */
export const RANK: Record<number, number> = { 0: 1, 1: 2, 2: 3, 4: 4, 6: 0, 7: 0, 8: 0 }
/** By index in CLASSES (-1 when the file gives none): a full sentence. */
export const SAYS: Record<number, Two> = {
  0: ['Safe means it stays put if people follow the rules.', 'Safe quer dizer que fica quieto se as regras forem seguidas.'],
  1: ['Euclid means nobody understands it well enough to be sure.', 'Euclid quer dizer que ninguém o entende o bastante para ter certeza.'],
  2: ['Keter means it is very hard to hold, or takes constant work.', 'Keter quer dizer que é muito difícil de segurar ou dá trabalho o tempo todo.'],
  3: ['Thaumiel is what the Foundation uses to contain other things, so it is not on this scale.', 'Thaumiel é o que a Fundação usa para conter outras coisas, então não entra nesta escala.'],
  4: ['Apollyon means it cannot be contained.', 'Apollyon quer dizer que não há como conter.'],
  5: ['Archon means it could be contained, and it is better not to.', 'Archon quer dizer que daria para conter, mas é melhor não fazer isso.'],
  6: ['Neutralized means there is nothing left to contain.', 'Neutralized quer dizer que não sobrou nada para conter.'],
  7: ['Explained means it turned out to have an ordinary explanation.', 'Explained quer dizer que apareceu uma explicação comum.'],
  8: ['Decommissioned means the Foundation itself put an end to it.', 'Decommissioned quer dizer que a própria Fundação acabou com ele.'],
  9: ['Pending means nobody has settled on a class yet.', 'Pending quer dizer que ainda não decidiram a classe.'],
  10: ['Its class was invented for that story alone, so it does not fit the usual scale.', 'A classe foi inventada só para aquela história, então não cabe na escala comum.'],
  [-1]: ['We found no class in its file.', 'Não achamos uma classe na ficha.'],
}
export const PAIRS: [a: string, b: string, en: string, pt: string][] = [
  ['173', '096', 'One you must keep looking at. The other you must never see.', 'Um você precisa encarar. O outro você nunca pode ver.'],
  ['999', '682', 'One hugs everybody. The other hates everything alive.', 'Um abraça todo mundo. O outro odeia tudo que é vivo.'],
  ['049', '2295', 'Two who want to cure you. Pick your doctor with care.', 'Dois que querem curar você. Escolha bem o seu médico.'],
  ['055', '2521', 'One nobody can remember. The other nobody may write about.', 'De um ninguém se lembra. Sobre o outro ninguém pode escrever.'],
  ['3008', '4001', 'An endless shop and a library hundreds of kilometres long.', 'Uma loja sem fim e uma biblioteca de centenas de quilômetros.'],
  ['294', '261', 'Two vending machines. One has drinks, the other has snacks.', 'Duas máquinas de venda. Uma tem bebidas, a outra tem lanches.'],
]
