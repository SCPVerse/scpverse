// Every word of the game of SCP-3125. Nobody speaks in it: these are captions, and nothing here is to be recorded.
// The game never says what the rule is (the cover does), and never says anything about the street.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export const T = {
  h: x('SCP-3125, the sheets', 'SCP-3125, as folhas'),
  sheet: x('Loose sheet', 'Folha solta'), stuckOn: x('Sheet on the glass', 'Folha presa no vidro'), jar: x('Forget', 'Esquecer'), jarAria: x('Bottle labelled “Forget”', 'Frasco com a palavra “Esquecer”'),
  box: x('Box of sheets', 'Caixa de folhas'), all: x('The five sheets, joined', 'As cinco folhas, juntas'), stack: x('The sheets in your hands', 'As folhas nas suas mãos'),
  lab: x('A laboratory like any other. There were more than 400 groups doing this kind of research.', 'Um laboratório qualquer. Havia mais de 400 grupos fazendo este tipo de pesquisa.'),
  hint: x('Slide the loose sheet until its strokes join the others.', 'Arraste a folha solta até os riscos dela se juntarem aos outros.'),
  dark: x('The people at the next desks thought alike. Their lamps went out too.', 'O pessoal das mesas ao lado pensava parecido. As luzes deles também apagaram.'),
  nobody: x('Almost nobody in the world noticed that this laboratory is gone.', 'Quase ninguém no mundo reparou que este laboratório sumiu.'),
  toDesk: x('Go to another desk', 'Ir para outra mesa'),
  desk: x('The Foundation’s Antimemetics Division, 2015. One sheet is missing.', 'Divisão de Antimemética da Fundação, 2015. Falta uma folha.'),
  seen: x('It has seen the desk. Whoever forgets quickly may still escape.', 'Ela viu a mesa. Quem esquecer depressa ainda pode escapar.'),
  lost: x('This desk went dark, and so did the ones beside it.', 'Esta mesa apagou, e as do lado também.'),
  other: x('Another desk of the Division. The same sheet is missing.', 'Outra mesa da Divisão. Falta a mesma folha.'),
  saved: x('This time there was time to forget.', 'Desta vez deu tempo de esquecer.'),
  early: x('The sheets went blank before the last one was in place.', 'As folhas ficaram brancas antes de a última entrar no lugar.'),
  toOrder: x('Look at the visiting order', 'Olhar a ordem de visita'),
  order: x('Visiting order', 'Ordem de visita'),
  boxSay: x('Sheets that might help in there', 'Folhas que talvez sirvam lá dentro'),
  unknowing: x('Whoever reads this no longer knows what is in there.', 'Quem lê isto já não sabe o que há lá dentro.'),
  door: x('One person goes in at a time. The door shuts behind them.', 'Entra uma pessoa por vez. A porta fecha atrás dela.'),
  still: x('Nothing turns. In here it can be looked at.', 'Nada se vira. Aqui dentro dá para olhar.'),
  allGone: x('Every one of those groups found it, and it did away with them.', 'Todos aqueles grupos a encontraram, e ela acabou com eles.'),
  building: x('The building.', 'O prédio.'), city: x('The city.', 'A cidade.'), rest: x('And all the rest.', 'E todo o resto.'),
  size: x('10 × 15 metres', '10 × 15 metros'),
  every: x('It is everywhere, except inside this room.', 'Ela está em toda parte, menos dentro desta sala.'),
  back: x('Go back inside', 'Voltar para dentro'),
  hands: x('The sheets stay on the table. Nothing read in here may leave.', 'As folhas ficam na mesa. Nada do que se lê aqui pode sair.'),
  gas: x('Three minutes of gas on the way out. Whoever leaves does not remember what they saw.', 'Três minutos de gás na saída. Quem sai não se lembra do que viu.'),
  leave: x('Go out', 'Sair'),
  same: x('The same desk, on the same afternoon. Whoever sits here remembers none of it.', 'A mesma mesa, na mesma tarde. Quem está sentado aqui não se lembra de nada disso.'),
  read: x('Read the story', 'Ler a história'), again: x('Back to the first desk', 'Voltar à primeira mesa'),
}
/** The file anybody at the Foundation may read, whole: it stops where it says it stops. */
export const FILE: Text[] = [
  x('SCP-3125 is kept in Containment Unit 3125, on the first floor of Site 41. The room is 10 metres by 15, and 3 metres high. It is lined with lead, soundproofing and a shield against telepathy.', 'O SCP-3125 fica na Unidade de Contenção 3125, no primeiro andar do Sítio 41. A sala tem 10 metros por 15, e 3 de altura. É forrada de chumbo, com isolamento de som e proteção contra telepatia.'),
  x('One person goes in at a time, and the door stays locked until they come out.', 'Entra uma pessoa por vez, e a porta fica trancada até ela sair.'),
  x('Nothing that makes sense may leave: no note, photograph, recording, sound or signal. On the way out, three minutes of gas erase the memory of whoever went in.', 'Nada que faça sentido pode sair dali: nota, foto, gravação, som ou sinal. Na saída, três minutos de gás apagam a memória de quem entrou.'),
  x('A senior member of the Antimemetics Division must go there every six weeks.', 'Alguém experiente da Divisão de Antimemética tem de ir lá a cada seis semanas.'),
]
export const END_FILE = x('End of file', 'Fim da ficha')
/** What the visitors before had put together, one thing on each sheet: A, B, C, D and the one in the middle. */
export const TAGS: Text[] = [
  x('Mid-2008: more than 400 groups in the world researched this kind of thing.', 'Meados de 2008: mais de 400 grupos no mundo pesquisavam coisas assim.'),
  x('Today: none, except for the Antimemetics Division.', 'Hoje: nenhum, fora a Divisão de Antimemética.'),
  x('September 2015: 125 people in the Division.', 'Setembro de 2015: 125 pessoas na Divisão.'),
  x('2012: well over 4,000 people in the Division.', '2012: bem mais de 4.000 pessoas na Divisão.'),
  x('Site 167 was its headquarters. Nobody in the Division remembers it.', 'O Sítio 167 era a sede. Ninguém da Divisão se lembra dele.'),
]
export const HERE: Text[] = [
  x('Drag the loose sheet until its strokes meet the ones beside it.', 'Arraste a folha solta até os riscos dela encontrarem os da vizinha.'),
  x('Everything here is dragged: a sheet, a bottle, a box. On the keyboard, Tab picks a thing, the arrows move it and Enter takes it to its place.', 'Tudo aqui se arrasta: folha, frasco, caixa. No teclado, Tab escolhe a coisa, as setas movem e Enter leva até o lugar.'),
  x('Nothing runs while you are holding something. If you only watch, it goes on by itself.', 'Nada corre enquanto você segura alguma coisa. Se só olhar, a cena anda sozinha.'),
]
export const OURS = x('The window, the sheets, the strokes and their drawing, the laboratory, the desk of the Division, the bottle, the box, the sheets that go blank, the keypad on the door, the lights of the houses and that afternoon are SCPVerse creations. The article describes no shape and no scene, only what it does and the room.', 'A janela, as folhas, os riscos e o desenho deles, o laboratório, a mesa da Divisão, o frasco, a caixa, as folhas que ficam brancas, o teclado na porta, as luzes das casas e aquela tarde são criação do SCPVerse. A ficha não descreve forma nem cena, só o que ela faz e a sala.')
