// Everything somebody says when the intercom of the Site rings. ../pesquisa/falas/rooms.json is made from this list
// (key, voice, both languages): change a line here and there together. The facts are each file's; the people are ours.
import type { Lang } from '../../i18n'

export type Say = [who: string, en: string, pt: string]
/** Who speaks: the name on the screen. */
export const WHO: Record<string, Record<Lang, string>> = {
  bia: { en: 'Bia', 'pt-BR': 'Bia' }, nei: { en: 'Nei', 'pt-BR': 'Nei' }, nilo: { en: 'Nilo', 'pt-BR': 'Nilo' }, teo: { en: 'Teo', 'pt-BR': 'Teo' }, ines: { en: 'Inês', 'pt-BR': 'Inês' }, rosa: { en: 'Rosa', 'pt-BR': 'Rosa' }, magda: { en: 'Magda', 'pt-BR': 'Magda' },
  abel: { en: 'Abel', 'pt-BR': 'Abel' }, caio: { en: 'Caio', 'pt-BR': 'Caio' }, davi: { en: 'Behind the door', 'pt-BR': 'Atrás da porta' }, roman: { en: 'SCP-2006', 'pt-BR': 'SCP-2006' }, dragons: { en: 'On the lid', 'pt-BR': 'Na tampa' },
}
export const LINES: Record<string, Say> = {
  // three people or nobody; two keep looking; it is cleaned every two weeks; it scrapes when nobody is in there
  '173.ring': ['bia', 'SCP-173’s cell. Cleaning day, and we are one short.', 'Cela do 173. É dia de limpeza e falta uma pessoa.'],
  '173.pick': ['bia', 'Nobody goes in with fewer than three. One scrubs, two keep looking at it. Send me somebody who can keep their eyes open.', 'Com menos de três, ninguém entra. Um esfrega e dois ficam olhando para ela. Mande alguém que consiga ficar de olho aberto.'],
  '173.teo': ['bia', 'Teo did the night shift. He blinks for two. Somebody else.', 'O Teo fez o plantão da noite. Ele pisca por dois. Outra pessoa.'],
  '173.ines': ['bia', 'You sneeze, you close your eyes. Not her, not today.', 'Quem espirra fecha o olho. Ela, hoje não.'],
  '173.nei': ['nei', 'I slept eight hours. You can lock the door behind us.', 'Dormi oito horas. Pode trancar a porta depois da gente.'],
  '173.blink': ['nei', 'I am going to blink.', 'Vou piscar.'],
  '173.hold': ['bia', 'Go on. I have it.', 'Pode. Eu seguro.'],
  '173.out': ['bia', 'One, two, three out. Locked. Hear that scraping? It moves now that nobody is looking.', 'Um, dois, três para fora. Trancada. Ouviu arrastar? É ela, agora que ninguém está olhando.'],

  // corrosion within two hundred metres is reported at once; it comes out of any wall; obedience is a trick
  '106.ring': ['rosa', 'There is a stain on the wall at minus five. It is not damp.', 'Tem uma mancha na parede do menos cinco. E não é infiltração.'],
  '106.clear': ['rosa', 'Rust outside the cell means 106 is inside that wall. Send everybody out, whoever is nearest to the stain first.', 'Ferrugem fora da cela quer dizer que o 106 está dentro daquela parede. Mande todo mundo embora, primeiro quem estiver mais perto da mancha.'],
  '106.shoe': ['rosa', 'He only got the shoe. Watch the stain: it goes to whoever is closest.', 'Ele só levou o sapato. Olhe a mancha: ela vai para quem está mais perto.'],
  '106.hush': ['rosa', 'The hall is empty. Now, quiet.', 'Corredor vazio. Agora, silêncio.'],
  '106.none': ['rosa', 'He came for somebody and there was nobody.', 'Ele veio buscar alguém e não tinha ninguém.'],
  '106.end': ['rosa', 'He is back in his cell, all by himself. When he behaves is when I worry. Do not touch the rust, it bites for another six hours.', 'Voltou para a cela sozinho. Quando ele se comporta é que eu me preocupo. Não encoste na ferrugem, ela ainda come por umas seis horas.'],

  // whoever speaks of it says I; two months beside it and a person thinks they are a toaster; the door wears another name
  '426.ring': ['nilo', 'I need a hand at my door. I am the toaster.', 'Preciso de ajuda na minha porta. Eu sou a torradeira.'],
  '426.drag': ['nilo', 'Abel has spent more than two months beside me. I toast bread, and now he thinks he does too. Take him by the arm to the lift. Gently.', 'O Abel passou mais de dois meses do meu lado. Eu torro pão, e agora ele acha que torra também. Leve o Abel pelo braço até o elevador. Com jeito.'],
  '426.a': ['abel', 'Not yet. I am almost warm.', 'Ainda não. Estou quase quente.'],
  '426.b': ['abel', 'Careful with my cord.', 'Cuidado com o meu fio.'],
  '426.c': ['abel', 'And who is going to pop up at seven?', 'E quem é que vai pular às sete?'],
  '426.d': ['abel', 'Two slices. I only wanted two slices.', 'Duas fatias. Eu só queria duas fatias.'],
  '426.bye': ['nilo', 'There he goes. Something to make him forget, and another Site, far from me.', 'Lá vai ele. Um remédio para esquecer e outro Sítio, bem longe de mim.'],
  '426.end': ['nilo', 'And I changed the plate. The rule is that my door says something that has nothing to do with me.', 'E troquei a placa. A regra é a minha porta dizer uma coisa que não tenha nada a ver comigo.'],

  // paper dragons, playful, not allowed out of the room; they go home when the box smokes; sometimes a message on the lid
  '1762.ring': ['ines', 'Who left the door of 1762 open? Five dragons are missing.', 'Quem deixou a porta do 1762 aberta? Faltam cinco dragões.'],
  '1762.lead': ['ines', 'They are made of paper and they only want to play. But the box is smoking: it is time to go home. Take this sheet, they will follow it.', 'Eles são de papel e só querem brincar. Mas a caixa já está soltando fumaça: é hora de voltar. Pegue esta folha, que eles vão atrás.'],
  '1762.some': ['ines', 'That is it. Past the rim, they are home.', 'Isso. Passou da borda, já está em casa.'],
  '1762.all': ['ines', 'All five. The box closed by itself, and there is a note on the lid. I think it is for you.', 'Os cinco. A caixa fechou sozinha e deixou um bilhete na tampa. Acho que é para você.'],
  '1762.note': ['dragons', 'The sky is low in your house. We had a lovely time anyway.', 'O céu da sua casa é baixo. Mesmo assim, a gente se divertiu.'],

  // the exits do not stay put; few people ever came out; they are told a story and made to forget
  '3008.ring': ['nei', 'There is a man near the way out of 3008. On the inside.', 'Tem um homem perto da saída do 3008. Do lado de dentro.'],
  '3008.sign': ['nei', 'All he sees is shelves. We can see the door from here. That sign on the ceiling turns: touch it and point him to the light.', 'Ele só enxerga prateleira. Daqui a gente vê a porta. A placa do teto gira: toque nela e aponte para a luz.'],
  '3008.gone': ['nei', 'Gone, right under his nose. The way out never stays put. Look again.', 'Sumiu na cara dele. A saída não para quieta. Olhe de novo.'],
  '3008.out': ['caio', 'I only came for a bookcase. What day is it?', 'Eu só vim comprar uma estante. Que dia é hoje?'],
  '3008.first': ['nei', 'The sky first. Then the calendar.', 'Primeiro o céu. Depois o calendário.'],
  '3008.sky': ['caio', 'There is no ceiling.', 'Não tem teto.'],
  '3008.end': ['nei', 'By tomorrow he will not remember the shop. Let him look a little longer.', 'Amanhã ele não vai mais lembrar da loja. Deixe ele olhar mais um pouco.'],

  // no eyes. Bright light holds some of them back, not all (the old note about a hall lamp is struck out in the file). They call with the voices of people they killed
  '939.ring': ['rosa', 'The lamps at minus five are failing. Right by the door of 939.', 'As lâmpadas do menos cinco estão falhando. Bem na porta do 939.'],
  '939.lamps': ['rosa', 'They have no eyes, but they do not like bright light. It holds some of them back, not all. Tap the ones that fail and I will walk to the door.', 'Eles não têm olhos, mas não gostam de luz forte. Segura um pouco, não segura todos. Bata nas que falharem, que eu vou andando até a porta.'],
  '939.call': ['davi', 'Rosa? It is me, Davi. Turn that light off. It hurts.', 'Rosa? Sou eu, o Davi. Apaga essa luz. Está doendo.'],
  '939.years': ['rosa', 'Davi has not worked here for eleven years. Only the voice stayed.', 'Faz onze anos que o Davi não trabalha mais aqui. Só a voz ficou.'],
  '939.lost': ['davi', 'Please. I lost my team.', 'Por favor. Eu me perdi da equipe.'],
  '939.end': ['rosa', 'Locked. None of them got past the light. Good night, Davi.', 'Trancada. Nenhum passou da luz. Boa noite, Davi.'],

  // staff take an acting course; it cannot tell a real fright from a bad one; nobody laughs, and there is a reason
  '2006.ring': ['magda', 'Magda here, from the acting course. Somebody laughed at 2006.', 'Aqui é a Magda, do curso de teatro. Alguém riu do 2006.'],
  '2006.how': ['magda', 'He rehearsed his fright all week. When he jumps, hold the button and scream for the doctors. About three seconds, from the belly!', 'Ele ensaiou o susto a semana inteira. Quando ele pular, segure o botão e grite pelos doutores. Uns três segundos, do fundo da barriga!'],
  '2006.short': ['magda', 'That was a hiccup, darling. He believes anything, but give him more.', 'Isso foi um soluço, meu bem. Ele acredita em tudo, mas capriche.'],
  '2006.again': ['magda', 'He wants another one. Get ready.', 'Ele quer mais um. Prepare-se.'],
  '2006.end': ['magda', 'Bravo. Nobody laughs until he turns around. The day he finds out what really frightens us, the course is over.', 'Bravo. Ninguém ri até ele virar de costas. No dia em que ele descobrir do que a gente tem medo de verdade, acabou o curso.'],

  // a man in an old suit, only in dreams, and only with staff. What he says is written down, whatever it is
  '990.ring': ['teo', 'I was not asleep. All right, I was. It is urgent.', 'Eu não estava dormindo. Tá, eu estava. É urgente.'],
  '990.dream': ['teo', 'There was a man in a suit. He said: today the lift stops between minus two and minus three, with two people inside.', 'Tinha um homem de terno no sonho. Ele disse: hoje o elevador para entre o menos dois e o menos três, com duas pessoas dentro.'],
  '990.now': ['teo', 'Two people have just got in! Press minus one or minus two on the panel, before it is too late!', 'Duas pessoas acabaram de entrar! Aperte o menos um ou o menos dois no painel, antes que passe!'],
  '990.off': ['teo', 'They got out. The lift goes on without anybody.', 'Desceram. O elevador seguiu sem ninguém.'],
  '990.right': ['teo', 'It stopped. Between two and three, as he said. He only missed the people.', 'Parou. Entre o dois e o três, como ele disse. Só errou as pessoas.'],
  '990.late': ['teo', 'It stopped, just as he said. They are fine. Nilo is turning the crank.', 'Parou, igualzinho. Eles estão bem. O Nilo já está girando a manivela.'],
  '990.end': ['teo', 'It goes in the report. Everything he says goes in the report.', 'Vai para o relatório. Tudo o que ele diz vai para o relatório.'],
}
/** What the button on the intercom says when it is not just "answer". */
export const UI = {
  en: { ic: 'Intercom', floor: 'Floor', answer: 'Answer', later: 'Later', kept: 'It is in the mail of your folder.', off: 'Hang up', hold: 'Hold and scream', send: ['Send Teo, who is yawning', 'Send Inês, who is sneezing', 'Send Nei, who is standing still'], away: 'Send away', walk: 'Take Abel by the arm. The arrow keys work too', sheet: 'A sheet of coloured paper. Drag it, or use the arrow keys', sign: 'Turn the exit sign', lamp: 'Tap the lamp', yawn: 'aaah…', sneeze: 'atchoo!', brooms: 'Brooms', person: 'person' },
  'pt-BR': { ic: 'Interfone', floor: 'Andar', answer: 'Atender', later: 'Depois', kept: 'Está no correio da sua pasta.', off: 'Desligar', hold: 'Segure e grite', send: ['Mandar o Teo, que está bocejando', 'Mandar a Inês, que está espirrando', 'Mandar o Nei, que está parado'], away: 'Mandar embora', walk: 'Leve o Abel pelo braço. As setas também funcionam', sheet: 'Uma folha de papel colorido. Arraste, ou use as setas', sign: 'Virar a placa da saída', lamp: 'Bater na lâmpada', yawn: 'aaah…', sneeze: 'atchim!', brooms: 'Vassouras', person: 'pessoa' },
}
