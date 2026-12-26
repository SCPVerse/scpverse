// The house you filled: the words of the page and the one line each resident is introduced with. Two languages, always together.
import type { Id, Room } from './pvcasa-rules'

export const T = {
  en: {
    h: 'The house you filled', or: 'or',
    ask: { next: 'Who would you rather have in the room next to yours?', kitchen: 'Who would you rather find in the kitchen?', living: 'Who would you rather share the living room with?', hall: 'Who would you rather meet in the corridor at night?' } as Record<Exclude<Room, 'mine'>, string>,
    on: { next: 'Open the kitchen', kitchen: 'Open the living room', living: 'Turn on the light in the corridor', hall: 'Go to bed' } as Record<Exclude<Room, 'mine'>, string>,
    night: 'You can only look at one room at a time. Where will you spend the night?', move: 'Tap a room to go there, or drag yourself.',
    stay: { mine: 'Close your eyes and sleep', next: 'Sleep in the room next door', hall: 'Stay in the corridor until dawn', living: 'Sleep on the sofa', kitchen: 'Sit in the kitchen until dawn' } as Record<Room, string>,
    rooms: { mine: 'Your room', next: 'The room next to yours', hall: 'The corridor', living: 'The living room', kitchen: 'The kitchen' } as Record<Room, string>,
    here: 'you are here', dawn: 'The next morning', dead: 'The next morning, your bed is empty', file: 'In the file', open: 'Open the file of SCP-{id}',
    see: { mine: 'See your room', next: 'See the room next to yours', hall: 'See the corridor', living: 'See the living room', kitchen: 'See the kitchen' } as Record<Room, string>,
    table: 'Compare two files side by side', again: 'Ask in the ones who stayed outside', same: 'Live this night again', house: 'The house, cut open', empty: 'empty', who: 'Who lives here',
    hint: 'The two of them are waiting in the garden. Drag one into the house, or tap it.', hintN: 'Go to another room and come back. Some things move while you are not there.',
    ours: 'The house and the night are SCPVerse’s own. What each resident is like comes from its file on the SCP Wiki: {x}. CC BY-SA 3.0.', by: 'SCP-{id}, by {a}', none: 'an unknown author',
    clock: ['Eleven o’clock', 'One o’clock', 'Three o’clock', 'Five o’clock'],
  },
  'pt-BR': {
    h: 'A casa que você montou', or: 'ou',
    ask: { next: 'Quem você prefere no quarto ao lado do seu?', kitchen: 'Quem você prefere encontrar na cozinha?', living: 'Com quem você prefere dividir a sala?', hall: 'Quem você prefere encontrar no corredor, de madrugada?' },
    on: { next: 'Abrir a cozinha', kitchen: 'Abrir a sala', living: 'Acender a luz do corredor', hall: 'Ir dormir' },
    night: 'Você só consegue olhar um cômodo por vez. Onde vai passar a noite?', move: 'Toque num cômodo para ir até lá, ou arraste você.',
    stay: { mine: 'Fechar os olhos e dormir', next: 'Dormir no quarto ao lado', hall: 'Ficar no corredor até amanhecer', living: 'Dormir no sofá', kitchen: 'Ficar na cozinha até amanhecer' },
    rooms: { mine: 'O seu quarto', next: 'O quarto ao lado', hall: 'O corredor', living: 'A sala', kitchen: 'A cozinha' },
    here: 'você está aqui', dawn: 'A manhã seguinte', dead: 'Na manhã seguinte, a sua cama está vazia', file: 'Na ficha', open: 'Abrir a ficha do SCP-{id}',
    see: { mine: 'Ver o seu quarto', next: 'Ver o quarto ao lado', hall: 'Ver o corredor', living: 'Ver a sala', kitchen: 'Ver a cozinha' },
    table: 'Comparar duas fichas lado a lado', again: 'Chamar quem ficou do lado de fora', same: 'Viver esta noite de novo', house: 'A casa em corte', empty: 'vazio', who: 'Quem mora aqui',
    hint: 'Os dois estão esperando no jardim. Arraste um para dentro da casa, ou toque nele.', hintN: 'Vá a outro cômodo e volte. Algumas coisas se mexem enquanto você não está.',
    ours: 'A casa e a noite são criação do SCPVerse. O jeito de cada morador vem da ficha dele na SCP Wiki: {x}. CC BY-SA 3.0.', by: 'SCP-{id}, de {a}', none: 'autor desconhecido',
    clock: ['Onze horas', 'Uma hora', 'Três horas', 'Cinco horas'],
  },
}
/** What the visitor knows of each one before choosing. */
export const LINE: Record<Id, [string, string]> = {
  '999': ['54 kilos of orange slime. It eats sweets and hugs whoever is unhappy.', '54 quilos de gosma laranja. Come doce e abraça quem está triste.'],
  '2006': ['It turns into anything and badly wants to scare you. It learned from bad films.', 'Vira qualquer coisa e quer muito assustar você. Aprendeu com filme ruim.'],
  '1370': ['A metre of tools and wires. It threatens everybody and cannot hurt a fly.', 'Um metro de ferramentas e fios. Ameaça todo mundo e não machuca nem uma mosca.'],
  '5031': ['It cooks very well. When you look at it, it stops existing.', 'Cozinha muito bem. Quando olham para ele, deixa de existir.'],
  '426': ['I am a toaster like any other. Whoever talks about me ends up talking like this.', 'Sou uma torradeira como as outras. Quem fala de mim acaba falando assim.'],
  '871': ['A cheesecake. Unless a person eats all of it, tomorrow there will be two.', 'Um cheesecake. Se uma pessoa não comer tudo, amanhã serão dois.'],
  '131': ['Two of them, about 30 centimetres tall, with one eye each. They have never been seen to blink.', 'São dois, com uns 30 centímetros de altura e um olho cada. Nunca foram vistos piscando.'],
  '529': ['A grey cat who ends at the ribs. She walks as if the rest were there.', 'Uma gata cinza que acaba nas costelas. Anda como se o resto estivesse ali.'],
  '066': ['A ball of yarn that says “Eric” in a deep voice. Near people, it does things.', 'Um novelo que diz “Eric” com voz grossa. Perto de gente, ele apronta.'],
  '173': ['A concrete statue. It only moves when nobody is looking.', 'Uma estátua de concreto. Só anda quando param de olhar.'],
  '650': ['A black statue with no face. When nobody looks, it turns up behind you.', 'Uma estátua preta, sem rosto. Quando param de olhar, aparece atrás de você.'],
  '096': ['Nearly two and a half metres tall, and docile. His face must not be seen.', 'Quase dois metros e meio, e manso. O rosto dele não pode ser visto.'],
}
