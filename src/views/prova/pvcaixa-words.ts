// The sealed box (#/prova/caixa): everything that is said. The rules of the five tools and of the bear were checked in the files.
import { tr } from '../../ui/room'
import type { Text } from '../../ui/scp-page'

export type Tool = '063' | '109' | '426' | '500' | '005'
/** What goes through the slit. The key is not one of them. */
export const FEED = ['063', '109', '426', '500'] as const
export const TOOLS: Tool[] = ['063', '109', '426', '500', '005']

/** SCP-426 can only be spoken of in the first person, on the button as well. */
export const NAME: Record<Tool, Text> = {
  '063': tr('Brush', 'Escova'), '109': tr('Canteen', 'Cantil'), '426': tr('Me', 'Eu'), '500': tr('Pill', 'Remédio'), '005': tr('Key', 'Chave'),
}
export const DOES: Record<Tool, Text> = {
  '063': tr('erases what is not alive', 'apaga o que não é vivo'),
  '109': tr('canteen that never runs out', 'cantil que nunca seca'),
  '426': tr('I toast bread', 'eu torro pão'),
  '500': tr('cures any disease', 'cura qualquer doença'),
  '005': tr('opens any lock', 'abre qualquer fechadura'),
}
/** First time and second time. */
export const SAY: Record<Tool, [Text, Text]> = {
  '063': [
    tr('You brush a circle on the steel, and the steel under the bristles is gone. The disc drops inside. A small paw pulls it into the dark.', 'Você escova um círculo na chapa, e o aço some debaixo das cerdas. O disco cai para dentro. Uma patinha o puxa para o escuro.'),
    tr('Another circle, another disc. The paw hands this one back. One was enough.', 'Outro círculo, outro disco. A patinha devolve este. Um bastava.'),
  ],
  '109': [
    tr('You pour until the box runs over, and the canteen is as full as before. The knocking turns into swimming.', 'Você despeja até a caixa transbordar, e o cantil continua cheio. As batidas viram braçadas.'),
    tr('More water. In there, somebody is wringing out paper.', 'Mais água. Lá dentro, alguém está torcendo papel.'),
  ],
  '426': [
    tr('I toast two slices and you push them through the slit. I hear chewing. Then I hear a needle and thread.', 'Eu torro duas fatias e você as empurra pela fresta. Escuto mastigar. Depois escuto agulha e linha.'),
    tr('I make another slice. It comes back out with one bite taken. I try not to take it personally.', 'Faço outra fatia. Ela volta com uma mordida só. Tento não levar para o lado pessoal.'),
  ],
  '500': [
    tr('You drop a red pill through the slit. Nobody in there was ill. The paw takes it all the same, and tries it on.', 'Você solta um comprimido vermelho pela fresta. Ninguém ali estava doente. A patinha pega assim mesmo, e experimenta.'),
    tr('The paw comes out open and waits. You say no: there are only 47 left. It knocks three times, quite hard.', 'A patinha sai aberta e espera. Você diz que não: só restam 47. Ela bate três vezes, com força.'),
  ],
  '005': [
    tr('The key opens any lock, but it tends to fail when nobody has noticed that there is one. All you see is steel, rivets and a flower.', 'A chave abre qualquer fechadura, mas costuma falhar quando ninguém percebeu que ela está ali. Você só vê chapa, rebites e uma flor.'),
    tr('Still nothing to put the key in. Whoever is inside may know. Give them something.', 'Ainda não há onde enfiar a chave. Quem está lá dentro talvez saiba. Dê alguma coisa a ele.'),
  ],
}
/** What is on each drawing, for whoever cannot see it. */
export const DRAWN: Record<string, Text> = {
  '063': tr('A drawing comes out: a little bear with a shield.', 'Sai um desenho: um ursinho com um escudo.'),
  '109': tr('A drawing comes out: a little bear in a boat.', 'Sai um desenho: um ursinho num barco.'),
  '426': tr('A drawing comes out: it is me, with a smile and a heart.', 'Sai um desenho: sou eu, com um sorriso e um coração.'),
  '500': tr('A drawing comes out: a little bear with a big red nose.', 'Sai um desenho: um ursinho de nariz grande e vermelho.'),
  clue: tr('And one more: the flower on the front of the box, with a keyhole in the middle.', 'E mais um: a flor da frente da caixa, com um buraco de chave no meio.'),
}
/** What each thing became. */
export const PART: Record<string, Text> = {
  '063': tr('a steel belly', 'barriga de aço'), '109': tr('a head of wet paper', 'cabeça de papel molhado'), '426': tr('ears made of my toast', 'orelhas das minhas torradas'), '500': tr('a pill for a nose', 'um comprimido no nariz'),
}
export const T = {
  en: {
    h: 'The sealed box', hi: 'A steel box came with no sender. Somebody in there is knocking. What do you try on it?', now: 'Now you know where the lock is. Open it with the key, or send the box back as it is.',
    shut: 'Send it back sealed', tools: 'What is on the bench', papers: 'Drawings that came out', and: 'and',
    open: 'The flower turns and the lid comes up. A teddy bear with a crayon in its paw. Beside it, another bear, which it has just finished with what you gave: {x}.',
    open2: 'This is SCP-1048. It hugs people’s shins, draws for the cleaners and builds other bears out of what it finds. This one waved. The ones in the file attack people.',
    sent: 'You tape the slit and call for the trolley. On the way out, a paw pushes the tape aside and waves. It is not made of plush: there is somebody new in there, with {x}.',
    sent2: 'In there was SCP-1048, a teddy bear that builds other bears out of what it finds. You gave it the parts.',
    read: 'Open the file of SCP-1048', again: 'Another box', ours: 'The box, its drawings and this new bear are SCPVerse creations. In the file SCP-1048 is loose in Site-24, and three of its bears are known.', by: 'The files are by their authors on the SCP Wiki, under CC BY-SA 3.0:', none: 'author unknown',
  },
  'pt-BR': {
    h: 'A caixa lacrada', hi: 'Chegou uma caixa de aço sem remetente. Alguém está batendo lá dentro. O que você tenta nela?', now: 'Agora você sabe onde fica a fechadura. Abra com a chave, ou devolva a caixa do jeito que está.',
    shut: 'Devolver lacrada', tools: 'O que há na bancada', papers: 'Desenhos que saíram', and: 'e',
    open: 'A flor gira e a tampa sobe. Um ursinho de pelúcia com um giz na pata. Ao lado dele, outro urso, que ele acabou de montar com o que você deu: {x}.',
    open2: 'Este é o SCP-1048. Ele abraça canelas, desenha para o pessoal da limpeza e monta outros ursos com o que encontra. Este acenou. Os que estão na ficha atacam as pessoas.',
    sent: 'Você passa fita na fresta e chama o carrinho. Na saída, uma pata empurra a fita e acena. Ela não é de pelúcia: tem alguém novo ali dentro, com {x}.',
    sent2: 'Lá dentro estava o SCP-1048, um ursinho que monta outros ursos com o que encontra. As peças foi você quem deu.',
    read: 'Abrir a ficha do SCP-1048', again: 'Outra caixa', ours: 'A caixa, os desenhos e este urso novo são criação do SCPVerse. Na ficha, o SCP-1048 está solto no Sítio-24, e três dos ursos dele são conhecidos.', by: 'As fichas são dos autores delas na SCP Wiki, em CC BY-SA 3.0:', none: 'autor desconhecido',
  },
}
export const HERE = [
  tr('Choose something on the bench and it is used on the box. Whoever is inside answers.', 'Escolha uma coisa da bancada e ela é usada na caixa. Quem está lá dentro responde.'),
  tr('Look at the drawings that come out of the slit. One of them shows how to open the box.', 'Olhe os desenhos que saem pela fresta. Um deles mostra como abrir a caixa.'),
  tr('What you give changes what you find at the end.', 'O que você der muda o que aparece no final.'),
]
