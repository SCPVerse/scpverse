// SCP-990: what is said and written outside the eleven dreams.
import type { Text } from '../../ui/scp-page'
import type { Line } from './scp990-dreams'
const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const ln = (k: string, en: string, pt: string): Line => ({ k, t: x(en, pt) })
/** The file has him pick a name and drop it a moment later. */
export const NAMES: [string, Line][] = [
  ['Tony', ln('name.tony', 'Tonight? Let us say Tony. I will change my mind later.', 'Esta noite? Digamos que Tony. Mais tarde eu mudo de ideia.')],
  ['Richard', ln('name.richard', 'Call me Richard. Tony is tired.', 'Pode me chamar de Richard. O Tony está cansado.')],
  ['Walter', ln('name.walter', 'Walter suits me tonight. It goes with the tie.', 'Hoje eu tenho cara de Walter. Combina com a gravata.')],
  ['Frank', ln('name.frank', 'Frank. Write it down before I take it back.', 'Frank. Anote antes que eu desista.')],
  ['Edgar', ln('name.edgar', 'Edgar. Every person has the right to be called what they like, at least until breakfast.', 'Edgar. Toda pessoa tem direito ao nome que quiser, pelo menos até o café.')],
]
export const TALK: Line[] = [
  ln('interview', 'Is this an interview? Go ahead and ask. I will answer something else.', 'Isto é uma entrevista? Pode perguntar. Eu respondo outra coisa.'),
  ln('threat', 'A threat? I only say what comes next. The fright is brought in by whoever is listening.', 'Ameaça? Eu só conto o que vem depois. O susto é por conta de quem escuta.'),
  ln('villain', 'I am not the villain of this story. She has not even been born yet.', 'Eu não sou o vilão desta história. Ela ainda nem nasceu.'),
  ln('body', 'Do I exist out there? They pay well for the answer. If you find me, split it with me.', 'Se eu existo aí fora? Pagam bem pela resposta. Se me encontrar, divida comigo.'),
  ln('cage', 'Do you know how to lock me up? Tell the doctor. They take ideas from anybody.', 'Você sabe como me prender? Conte ao doutor. Aceitam ideia de qualquer um.'),
]
export const RING = ln('ring', 'That ringing is for you. Go on, move, or you will sleep through it.', 'Esse barulho é para você. Vamos, se mexa, senão você perde a hora.')
export const LATE = ln('late', 'Did it come? You do not have to tell me. I was there.', 'Aconteceu? Não precisa me contar. Eu estava lá.')
export const MISSED = ln('missed', 'It did not happen? Good. That is what telling people is for. Nobody ever thanks me for those.', 'Não aconteceu? Ótimo. É para isso que eu aviso. Dessas ninguém me agradece.')

export const T = {
  en: {
    stage: 'Your bed, at night', h: 'Dream Man', lamp: 'Turn off the lamp', lead: 'Turn off the lamp and lie still. He is probably there already.', idle: 'The light is still on. Nobody sleeps like this.',
    still: 'Lie still. Not the mouse, not a finger.', on: ['Lie still. Not the mouse, not a finger.', 'That is it.', 'Your breathing knows the way.', 'Whose chair is that?'], moved: ['You moved. It is all right. Breathe out.', 'Still awake. Let the hand rest.', 'The eyes opened again.'], shut: 'Just close my eyes',
    him: 'Speak to the man in the chair', wake: 'Wake up', ring: 'Switch off the alarm clock', early: 'I woke up before he had finished. He was looking at his watch.', name: 'Tonight he said his name was {n}.', name2: 'He said his name was {n}. Then he changed his mind: {m}.', nameless: 'I forgot to ask his name.', said: 'Before the alarm went off, he said:',
    book: 'The notebook by the bed', open: 'Open the notebook', shutBook: 'Close the notebook', prev: 'The night before', next: 'The night after', tear: 'Tear out every page', torn: 'The notebook is blank. He will not mind.', mine: 'This notebook stays in this browser. Nobody else reads it.',
    gone: 'The chair is empty', goneP: 'It is closer to the bed than it was. He comes once a night, so he is not coming back today.', again: 'Lie down again', nobody: 'There is nobody in the chair.', nobody2: 'It is still warm.', file: 'Read the file', poster: ['DREAMT OF HIM?', 'REPORT IT'], drawing: 'Drawing of the dream: {p}', dreamt: 'Last night',
  },
  'pt-BR': {
    stage: 'Sua cama, à noite', h: 'O Homem Dentro dos Sonhos', lamp: 'Apagar o abajur', lead: 'Apague o abajur e fique sem se mexer. Ele já deve estar lá.', idle: 'A luz ainda está acesa. Assim ninguém dorme.',
    still: 'Fique sem se mexer. Nem o mouse, nem o dedo.', on: ['Fique sem se mexer. Nem o mouse, nem o dedo.', 'Isso.', 'A respiração sabe o caminho.', 'De quem é aquela cadeira?'], moved: ['Você se mexeu. Tudo bem. Solte o ar.', 'Ainda não dormiu. Deixe a mão descansar.', 'Os olhos abriram de novo.'], shut: 'Só fechar os olhos',
    him: 'Falar com o homem da cadeira', wake: 'Acordar', ring: 'Desligar o despertador', early: 'Acordei antes de ele terminar. Ele estava olhando o relógio.', name: 'Hoje ele disse que se chamava {n}.', name2: 'Ele disse que se chamava {n}. Depois mudou de ideia: {m}.', nameless: 'Esqueci de perguntar o nome dele.', said: 'Antes de tocar o despertador, ele disse:',
    book: 'O caderno ao lado da cama', open: 'Abrir o caderno', shutBook: 'Fechar o caderno', prev: 'Noite anterior', next: 'Noite seguinte', tear: 'Arrancar todas as folhas', torn: 'O caderno está em branco. Ele não vai se importar.', mine: 'Este caderno fica só neste navegador. Mais ninguém lê.',
    gone: 'A cadeira está vazia', goneP: 'Ela está mais perto da cama do que antes. Ele vem uma vez por noite, então hoje não volta mais.', again: 'Deitar de novo', nobody: 'Não tem ninguém na cadeira.', nobody2: 'Ela ainda está quente.', file: 'Ler a ficha', poster: ['SONHOU COM ELE?', 'AVISE'], drawing: 'Desenho do sonho: {p}', dreamt: 'Esta noite',
  },
}
export const HERE: Text[] = [
  x('You turn off the lamp and keep still until you fall asleep. In the dream, touch the thing that looks out of place and listen to the man in the chair. When the clock rings, move to wake up.', 'Você apaga o abajur e fica sem se mexer até dormir. No sonho, toque no que parece fora do lugar e escute o homem da cadeira. Quando o relógio tocar, se mexa para acordar.'),
  x('There is one dream a night, by the date on your device. The notebook keeps them. With the keyboard: Tab goes from one thing to the next, Enter touches it, the arrows move your hand, Esc wakes you.', 'É um sonho por noite, pela data do seu aparelho. O caderno guarda todos. No teclado: Tab passa de uma coisa para outra, Enter toca, as setas mexem a sua mão, Esc acorda.'),
]
export const FILE = {
  about: [
    x('A man in a business suit from the Cold War years who turns up in the dreams of Foundation staff. Nobody has ever met him awake, and nobody knows if he has a body anywhere.', 'Um homem com um terno dos anos da Guerra Fria que aparece nos sonhos de quem trabalha na Fundação. Ninguém nunca o encontrou acordado, e não se sabe se ele tem um corpo em algum lugar.'),
    x('He was noticed when several agents compared their dreams and found the same person in them. He tells people what is going to happen, and some of it has happened: deaths, the loss of a watch station.', 'Repararam nele quando vários agentes compararam os sonhos e acharam a mesma pessoa em todos. Ele conta o que vai acontecer, e parte disso já aconteceu: mortes, a perda de um posto de vigia.'),
    x('An agent who slept for over 40 hours woke up with a detailed account, given by him, of how a nuclear war would begin. A task force stopped the first link of the chain. The agent did not survive.', 'Um agente que dormiu mais de 40 horas acordou sabendo por ele, em detalhes, como começaria uma guerra nuclear. Uma força-tarefa impediu o primeiro passo. O agente não resistiu.'),
    x('In the one interview on file he changes his name halfway through, denies that he threatens anyone, and says the real danger has not been born yet. It was written down from memory, after the alarm clock ended it.', 'Na única entrevista da ficha ele troca de nome no meio, diz que não ameaça ninguém e avisa que o verdadeiro perigo ainda nem nasceu. Ela foi escrita de memória, depois que o despertador a interrompeu.'),
  ],
  contain: [
    x('There is no way to contain him. Anyone with an idea may bring it, whatever their post.', 'Não existe como contê-lo. Quem tiver uma ideia pode levar, seja qual for o cargo.'),
    x('Every threat he makes must be reported, however small it seems. Staff may talk to him freely, and should try to learn something about who he is.', 'Toda ameaça que ele fizer deve ser informada, por menor que pareça. A equipe pode conversar com ele à vontade e deve tentar descobrir quem ele é.'),
  ],
}
