// SCP-1678: every word on the page. The loudspeakers are written by us; the file's own recordings are never quoted.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export type Who = 'pa' | 'radio' | ''
export interface Line { who: Who; t: Text }
const pa = (en: string, pt: string): Line => ({ who: 'pa', t: x(en, pt) })
const ra = (en: string, pt: string): Line => ({ who: 'radio', t: x(en, pt) })
const eye = (en: string, pt: string): Line => ({ who: '', t: x(en, pt) })

export const WHO: Record<Who, Text | null> = { pa: x('Loudspeaker', 'Alto-falante'), radio: x('Park post, by radio', 'Posto do parque, no rádio'), '': null }

export const SAY = {
  arrive: pa('Citizen, if this reaches you, the world up there is over. You are safe now. Welcome to UnLondon.', 'Cidadão, se isto chegou até você, o mundo lá em cima acabou. Agora você está a salvo. Boas-vindas à UnLondon.'),
  post: ra('The recording says that to everyone. I had dinner up there tonight. Keep the light up and walk.', 'A gravação diz isso para todo mundo. Eu jantei lá em cima hoje. Segure a luz no alto e ande.'),
  lamp: ra('That street lamp still has gas. Touch the top of it with your flame.', 'Esse lampião ainda tem gás. Encoste a chama no alto dele.'),
  eyes: pa('Does the light bother your eyes? A doctor will see you today, free of charge.', 'A luz incomoda os seus olhos? Um médico atende você hoje, de graça.'),
  bank: pa('You are walking towards a bank. Get your papers out. An officer is on the way to you.', 'Você está indo na direção de um banco. Separe os seus papéis. Um guarda já está a caminho.'),
  hide: ra('You have no papers. Let go of the light and keep still.', 'Você não tem papéis. Solte a luz e não se mexa.'),
  past: ra('The guard went by. You can lift the light again.', 'O guarda passou. Pode erguer a luz de novo.'),
  caught: ra('The guard walked you back to our fence. Next time, let go of the light before the lantern gets close.', 'O guarda trouxe você de volta até a nossa cerca. Na próxima, solte a luz antes que a lanterna chegue perto.'),
  map: ra('It was all made at once, starting from Parliament. The further you get from there, the worse it comes out.', 'Fizeram tudo de uma vez, começando pelo Parlamento. Quanto mais longe de lá, pior a cidade sai.'),
  far: ra('Our map ends about here. Tell me what you see.', 'O nosso mapa acaba mais ou menos aí. Me conte o que você vê.'),
  hour: pa('Four o’clock in the morning. The city is at peace.', 'Quatro horas da manhã. A cidade está em paz.'),
  h0: eye('Above, a house with people asleep in it. Below, a copy of the right size, full of empty bunk beds.', 'Em cima, uma casa com gente dormindo. Embaixo, uma cópia do tamanho certo, cheia de beliches vazios.'),
  h1: eye('Above, a glass tower. Below, it is just as tall, in brick, with gas on every floor.', 'Em cima, uma torre de vidro. Embaixo ela tem a mesma altura, em tijolo, com gás em todos os andares.'),
  h2: eye('Above, a bank. Below, the same bank, with its name back to front.', 'Em cima, um banco. Embaixo, o mesmo banco, com o nome de trás para a frente.'),
  h3: eye('Above, a brick house. The one below got the shape right and is made of copper pipes.', 'Em cima, uma casa de tijolo. A de baixo acertou o formato e é feita de canos de cobre.'),
  h4: eye('Above, a house with three floors. This one has none, and its lamp is a rod with a light loose in the air.', 'Em cima, uma casa de três andares. Esta não tem nenhum, e o lampião é uma haste com uma luz solta no ar.'),
  h5: eye('No door, no window, and no lamp to light. Let go, and your light stays here on the ground.', 'Sem porta, sem janela e sem lampião para acender. Solte, e a sua luz fica aqui no chão.'),
} satisfies Record<string, Line>
export type Say = keyof typeof SAY

export const T = {
  h1: x('UnLondon', 'UnLondon'),
  sub: x('There is another London under this park, one kilometre down.', 'Embaixo deste parque existe outra Londres, a um quilômetro.'),
  back: x('You are back at the rope. The lamps you lit last time have all been put out.', 'Você voltou à corda. Os lampiões que você acendeu da outra vez estão todos apagados.'),
  hold: x('Hold the lantern to go down', 'Segure a lanterna para descer'),
  press: x('Press to go down a stretch', 'Toque na lanterna, um trecho por vez'),
  walk: x('Hold and drag the flame', 'Segure e arraste a chama'),
  key: x('Arrows carry the light. Space lifts it to the lamp.', 'As setas levam a luz. Espaço ergue a chama até o lampião.'),
  stage: x('Your light. Hold Space or the down arrow to go down the rope. In the street, hold the left or right arrow to walk with the light up, press Space to touch a lamp, and let go of everything to hide.', 'A sua luz. Segure Espaço ou a seta para baixo para descer pela corda. Na rua, segure a seta esquerda ou direita para andar com a luz no alto, aperte Espaço para encostar num lampião e solte tudo para se esconder.'),
  bed: x('Bed reserved', 'Cama reservada'),
  bedFor: x('Lower bunk, clean sheet. For whoever lives through the end of the world.', 'Cama de baixo, lençol limpo. Para quem sobreviver ao fim do mundo.'),
  bedName: x('Name', 'Nome'),
  bedUp: x('Up in London the night bus came on time.', 'Lá em cima, em Londres, o ônibus da madrugada passou na hora certa.'),
  again: x('Go down the rope again', 'Descer pela corda de novo'),
}

export const CAP = {
  whistle: x('a whistle, far away', 'um apito, bem longe'),
  steps: x('boots on stone, coming closer', 'botas na pedra, chegando perto'),
  bell: x('a big bell, four times', 'um sino grande, quatro vezes'),
  gas: x('gas catching fire softly', 'o gás pegando fogo de leve'),
}

export const HERE = [
  x('Go down one kilometre, walk the street with a flame and light the lamps. Each house down there has a twin in the London above.', 'Desça um quilômetro, ande pela rua com uma chama e acenda os lampiões. Cada casa de baixo tem um par na Londres de cima.'),
  x('Hold and drag to carry the light. Let go to put it down: in the dark, the patrol does not see you.', 'Segure e arraste para levar a luz. Solte para abaixar: no escuro, a ronda não vê você.'),
  x('On the keyboard: Space goes down the rope and touches a lamp, left and right walk.', 'No teclado: Espaço desce pela corda e encosta no lampião, as setas esquerda e direita andam.'),
]

export const ABOUT = [
  x('A copy of London at full size, back to front, exactly one kilometre under the real one. Every building seen so far stands where its twin stands, with the same size and outline, in Victorian dress. Even the skyscrapers got that treatment.', 'Uma cópia de Londres em tamanho real, espelhada, exatamente um quilômetro embaixo da verdadeira. Cada prédio visto até agora fica no lugar do seu par, com o mesmo tamanho e contorno, em estilo vitoriano. Até os arranha-céus passaram por isso.'),
  x('It seems to have appeared all at once, from the Houses of Parliament outwards. Mistakes multiply with distance: houses of copper pipe, lamps that are a rod and a floating light, buildings with no floors, and at last houses with no doors or windows.', 'Parece ter surgido de uma só vez, a partir do Parlamento. Os erros aumentam com a distância: casas de cano de cobre, lampiões que são uma haste e uma luz flutuando, prédios sem piso e, por fim, casas sem porta nem janela.'),
  x('A recording greets whoever comes in as a survivor of the end of the world. Most buildings are packed with bunk beds. Loudspeakers give the hour, health advice and warnings, copper pigeons with cameras for heads watch the streets, and hostile guards in old police uniforms blow a whistle before they attack.', 'Uma gravação recebe quem entra como sobrevivente do fim do mundo. Quase todos os prédios estão lotados de beliches. Alto-falantes dão a hora, conselhos de saúde e avisos, pombos de cobre com uma câmera na cabeça vigiam as ruas, e guardas hostis com farda antiga de polícia apitam antes de atacar.'),
]
export const CONTAIN = [
  x('Only in part. Two task forces hold the Hyde Park district and are building a base there.', 'Só em parte. Duas forças-tarefa controlam a região do Hyde Park e constroem uma base ali.'),
  x('The next step is the city’s own Natural History Museum. The last one is Parliament, where whoever made all this is thought to live.', 'O próximo passo é o Museu de História Natural da própria cidade. O último é o Parlamento, onde se acredita que more quem fez tudo isso.'),
]
export const OURS = x('An SCPVerse creation: the rope, the flame, the radio, the six houses, the words on the loudspeakers and the bed tag. Hiding by letting go of the light is ours too, and so is the guard who only walks you back: in the file they attack.', 'Criação do SCPVerse: a corda, a chama, o rádio, as seis casas, as palavras dos alto-falantes e a etiqueta da cama. Esconder-se soltando a luz também é nosso, assim como o guarda que só acompanha você de volta: na ficha, eles atacam.')
export const WARN = x('The original describes the guards’ bodies in detail and is unsettling.', 'O original descreve o corpo dos guardas em detalhe e é perturbador.')
