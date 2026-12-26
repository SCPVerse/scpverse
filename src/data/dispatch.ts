// S25. The switchboard. The teams and what each one does come from the task force list of the wiki, read on 24/12/2026.
// Calls, places and reports are SCPVerse creations.
import type { Text } from '../ui/scp-page'
import { deep, type Deep } from './dispatch-asks'
export const MTF_PAGE = 'https://scp-wiki.wikidot.com/task-forces'
const t = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export interface Team { id: string; code: string; nick: string; does: Text; miss: Text }
const m = (id: string, code: string, nick: string, does: Text, miss: Text): Team => ({ id, code, nick, does, miss })
/** `miss`: what this team reports when it is sent to the wrong place. */
export const teams: Team[] = [
  m('pi1', 'Pi-1', 'City Slickers', t('big cities', 'cidades grandes'), t('They went round the area as if it were a city block, stopped at three cafés and came back. The second one was very good.', 'Rodaram a região como se fosse um quarteirão, pararam em três padarias e voltaram. A segunda era muito boa.')),
  m('e6', 'Epsilon-6', 'Village Idiots', t('villages and countryside', 'vilarejos e zona rural'), t('They made friends with everyone and were invited to a barbecue. The anomaly was not at the barbecue.', 'Fizeram amizade com todo mundo e foram convidados para um churrasco. A anomalia não estava no churrasco.')),
  m('z9', 'Zeta-9', 'Mole Rats', t('tunnels and closed places', 'túneis e lugares fechados'), t('They found nowhere to go in, so they dug a hole. Now there is a problem and a hole.', 'Não acharam por onde entrar, então cavaram um buraco. Agora há um problema e um buraco.')),
  m('h10', 'Eta-10', 'See No Evil', t('things you must not look at', 'coisas que não se pode olhar'), t('They came in blindfolded, as the manual says. It was not that kind of case. Two sprained ankles.', 'Entraram vendados, como manda o manual. Não era esse tipo de caso. Dois tornozelos torcidos.')),
  m('h11', 'Eta-11', 'Savage Beasts', t('sounds and music', 'sons e música'), t('They wore ear protection the whole time and did not hear anyone shouting that the thing was behind them. They are fine.', 'Usaram protetor de ouvido o tempo todo e não ouviram ninguém gritar que a coisa estava atrás deles. Passam bem.')),
  m('th4', 'Theta-4', 'Gardeners', t('plants', 'plantas'), t('No plant was involved. They pruned the hedge, since they were there.', 'Não havia planta envolvida. Podaram a cerca viva, já que estavam ali.')),
  m('g6', 'Gamma-6', 'Deep Feeders', t('the bottom of the sea', 'o fundo do mar'), t('They arrived with a submarine. The address is a long way from the sea. The submarine is parked on two disabled spaces.', 'Chegaram com um submarino. O endereço fica longe do mar. O submarino está ocupando duas vagas.')),
  m('m4', 'Mu-4', 'Debuggers', t('computers and signals', 'computadores e sinais'), t('They switched everything off and on again. Nothing changed, but the internet is faster.', 'Desligaram tudo e ligaram de novo. Não mudou nada, mas a internet ficou mais rápida.')),
  m('m13', 'Mu-13', 'Ghostbusters', t('what cannot be touched', 'o que não dá para tocar'), t('They spent the night asking if there was anybody there. There was: the family, who wanted to sleep.', 'Passaram a noite perguntando se havia alguém ali. Havia: a família, que queria dormir.')),
  m('b7', 'Beta-7', 'Maz Hatters', t('contamination', 'contaminação'), t('They evacuated the block and washed everyone. Nobody was contaminated. Everybody is very clean.', 'Evacuaram o quarteirão e lavaram todo mundo. Ninguém estava contaminado. Estão todos muito limpos.')),
  m('a4', 'Alpha-4', 'Pony Express', t('post and parcels', 'correio e encomendas'), t('They were not needed, but they delivered three letters that had been lost since 2009.', 'Não eram a equipe certa, mas entregaram três cartas perdidas desde 2009.')),
  m('l12', 'Lambda-12', 'Pest Control', t('pests', 'pragas'), t('They put out traps and caught a neighbour. He has been released, with an apology.', 'Espalharam armadilhas e pegaram um vizinho. Já soltaram, com um pedido de desculpas.')),
  m('u23', 'Upsilon-23', 'Art Critics', t('anomalous art', 'arte anômala'), t('They found the scene derivative and lacking in intention. The scene is still there.', 'Acharam a cena pouco original e sem intenção. A cena continua lá.')),
  m('ph2', 'Phi-2', 'Clever Girls', t('dinosaurs', 'dinossauros'), t('They waited nine hours in the bushes in complete silence. There was no dinosaur. Morale is low.', 'Esperaram nove horas no mato em silêncio total. Não havia dinossauro. O moral está baixo.')),
  m('e9', 'Epsilon-9', 'Fire Eaters', t('fire', 'fogo'), t('They dealt with the thing using a flamethrower. It was not necessary. It was not even close to necessary.', 'Resolveram com lança-chamas. Não era necessário. Não era nem perto de necessário.')),
  m('n7', 'Nu-7', 'Hammer Down', t('disasters that need an army', 'desastres que pedem um exército'), t('A battalion with tanks arrived. Whatever was there has left. So has the street.', 'Chegou um batalhão com tanques. O que quer que estivesse ali foi embora. A rua também.')),
  m('e11', 'Epsilon-11', 'Nine-Tailed Fox', t('escapes inside our Sites', 'fugas dentro dos Sites'), t('They locked every door in the building and searched everyone. Nobody was missing. Two people were late for work.', 'Trancaram todas as portas e revistaram todo mundo. Não faltava ninguém. Duas pessoas perderam a hora do trabalho.')),
  m('ps7', 'Psi-7', 'Home Improvement', t('houses and buildings', 'casas e prédios'), t('They found nothing wrong, but they fixed the gutter and left a quote for the bathroom.', 'Não acharam nada de errado, mas consertaram a calha e deixaram um orçamento para o banheiro.')),
  m('l4', 'Lambda-4', 'Birdwatchers', t('birds and things that fly', 'aves e o que voa'), t('They looked up for six hours. Lovely sky. The problem was on the ground, right behind them.', 'Olharam para cima por seis horas. Céu lindo. O problema estava no chão, logo atrás.')),
  m('d14', 'Delta-14', 'Winter Wonderland', t('cold and snow', 'frio e neve'), t('They arrived in fur coats, with skis. It is 31 degrees. One of them fainted and the other built a snowman from memory.', 'Chegaram de casaco e esqui. Faz 31 graus. Uma pessoa desmaiou e a outra quis voltar para buscar o trenó.')),
  m('c9', 'Chi-9', 'Page Turners', t('books and texts', 'livros e textos'), t('They read every notice on the wall, the fire extinguisher and the manual of the fridge. All well written. Nothing anomalous.', 'Leram os avisos da parede, o extintor e o manual da geladeira. Tudo bem escrito. Nada anômalo.')),
  m('l14', 'Lambda-14', 'One Star Reviewers', t('shops and restaurants', 'lojas e restaurantes'), t('They gave the place one star: “the anomaly did not even say good evening”.', 'Deram uma estrela para o lugar: “a anomalia nem disse boa noite”.')),
  m('or', 'Omicron Rho', 'The Dream Team', t('dreams', 'sonhos'), t('They lay down on the spot and slept for eight hours. They report that they feel much better.', 'Deitaram ali mesmo e dormiram oito horas. Informam que estão muito melhor.')),
  m('e33', 'Epsilon-33', 'Ford Pintos', t('cars on public sale', 'carros à venda por aí'), t('They checked the tyres of every car in the street. Four were flat. That was all there was to find.', 'Conferiram os pneus de todos os carros da rua. Quatro estavam murchos. Era só isso.')),
]

export interface Call {
  /** Team plus its position in the list below: h110, h111. Keep the order, visitors have these saved. */
  id: string
  ok: string
  from: Text
  clues: [Text, Text, Text]
  good: Text
  bad?: Record<string, Text>
  /** Teams that would also be a fair answer: they get the night off. */
  not?: string[]
}
const LIST: Omit<Call, 'id'>[] = [
  { ok: 'h11', not: ['ps7'], from: t('Hotel, night porter', 'Hotel, porteiro da noite'), clues: [
    t('Hello? It is the lift. It will not stop on any floor.', 'Alô? É o elevador. Ele não para em andar nenhum.'),
    t('There are six guests inside. They are not asking to come out. They are humming.', 'Tem seis hóspedes lá dentro. Eles não pedem para sair. Estão cantarolando.'),
    t('It is that lift tune, you know? I have been… hmm hmm hmm. Sorry. What was I saying?', 'É aquela musiquinha de elevador, sabe? Eu também já… hum hum hum. Desculpa. O que eu estava falando?')],
    good: t('They cut the speaker wire. The guests came out asking what day it was. One of ours whistled in the van and had to get out and walk.', 'Cortaram o fio do alto-falante. Os hóspedes saíram perguntando que dia era. Um dos nossos assobiou na van e teve que voltar a pé.'),
    bad: { z9: t('They went in through the shaft, by rope. All five are humming now. It sounds good, in five voices.', 'Entraram pelo poço, de corda. Os cinco agora estão cantarolando. Em cinco vozes fica bonito.') } },
  { ok: 'th4', from: t('Primary school, caretaker', 'Escola primária, zelador'), clues: [
    t('I opened the school and cannot get into room 3. The door is stuck from inside.', 'Abri a escola e não consigo entrar na sala 3. A porta está presa por dentro.'),
    t('On Friday the children put beans in cotton wool. All normal.', 'Na sexta as crianças plantaram feijão no algodão. Tudo normal.'),
    t('Now it is coming out of the keyhole. And when I talk, it comes towards me.', 'Agora está saindo pela fechadura. E quando eu falo, ele vem na minha direção.')],
    good: t('Contained by whispering. It was 34 beans; now it is only one, and it is in Site-103. The children got a new bean and a good mark.', 'Contido aos sussurros. Eram 34 feijões, agora é um só, e está no Site-103. As crianças ganharam outro feijão e nota boa.'),
    bad: { e9: t('They burned the beans. The smell of food spread over the neighbourhood and forty people showed up for lunch.', 'Queimaram o feijoeiro. O cheiro de comida se espalhou pelo bairro e quarenta pessoas apareceram para almoçar.') } },
  { ok: 'z9', not: ['ps7'], from: t('Terraced house, new owner', 'Sobrado, dono novo'), clues: [
    t('We bought the house last month. The basement is bigger than the house.', 'Compramos a casa mês passado. O porão é maior que a casa.'),
    t('My husband went to measure it. The tape is thirty metres long and it ran out.', 'Meu marido foi medir. A trena tem trinta metros e acabou.'),
    t('He is calling me from there. He says he can see our kitchen, from below. We do not have a glass floor.', 'Ele está me chamando de lá. Diz que está vendo a nossa cozinha, por baixo. O nosso piso não é de vidro.')],
    good: t('They brought the husband back after four hours; he thought it had been ten minutes. The basement is 1.2 km long and ends in another basement.', 'Trouxeram o marido depois de quatro horas; para ele foram dez minutos. O porão tem 1,2 km e termina em outro porão.'),
    bad: { pi1: t('They arrested the estate agent. He confessed to everything, including three other basements.', 'Prenderam o corretor. Ele confessou tudo, inclusive outros três porões.') } },
  { ok: 'a4', from: t('Block of flats, doorkeeper', 'Condomínio, portaria'), clues: [
    t('There is a parcel here with no owner. It has the name of flat 12, who swears they bought nothing.', 'Tem uma encomenda aqui sem dono. Está no nome do 12, que jura que não comprou nada.'),
    t('I sent it back. The next day it was here again. In the name of flat 13.', 'Devolvi. No dia seguinte estava aqui de novo. No nome do 13.'),
    t('Today it is in my name. And it is heavier. It gets heavier every time somebody signs.', 'Hoje está no meu nome. E está mais pesada. Fica mais pesada cada vez que alguém assina.')],
    good: t('An agent dressed as a courier refused to deliver it. It was the first time anybody had done that. The box went quiet.', 'Uma pessoa nossa, com uniforme dos correios, se recusou a entregar. Foi a primeira vez que alguém fez isso. A caixa sossegou.'),
    bad: { b7: t('They signed for it, in seven copies. It now weighs four tonnes and is on the ground floor. It was on the third.', 'Assinaram o recebimento, em sete vias. Agora pesa quatro toneladas e está no térreo. Estava no terceiro andar.') } },
  { ok: 'm4', from: t('Bank branch, trainee', 'Agência de banco, estagiário'), clues: [
    t('The cash machine is printing the wrong statement.', 'O caixa eletrônico está imprimindo o extrato errado.'),
    t('It is not the wrong amount. It is the wrong date. Next Thursday’s.', 'Não é o valor que está errado. É a data. É a de quinta que vem.'),
    t('A lady saw hers and went out running. Mine says “account closed: holder”. Just that. Holder what?', 'Uma senhora viu o dela e saiu correndo. O meu diz “conta encerrada: titular”. Só isso. Titular o quê?')],
    good: t('Machine disconnected and collected. The trainee’s statement had a second page: “holder changed bank”. He is calmer now.', 'Máquina desligada e recolhida. O extrato do estagiário tinha segunda página: “titular mudou de banco”. Está mais calmo.'),
    bad: { m13: t('They tried to talk to the spirit of the machine. It asked for the password.', 'Tentaram conversar com o espírito da máquina. Ele pediu a senha.') } },
  { ok: 'h10', from: t('Museum, security', 'Museu, segurança'), clues: [
    t('There is a queue at picture 41. The museum closed two hours ago.', 'Tem fila no quadro 41. O museu fechou faz duas horas.'),
    t('They look at it, go to the end of the queue and look again. I ask what it is and nobody can say.', 'A pessoa olha, vai para o fim da fila e olha de novo. Eu pergunto o que é e ninguém sabe dizer.'),
    t('I am talking to you facing the wall. I have not looked yet. It is my turn next.', 'Estou falando com você virado para a parede. Ainda não olhei. Eu sou o próximo da fila.')],
    good: t('They came in backwards, with a mirror and a blanket. The picture is covered. Eighteen people went home without knowing why they were hungry.', 'Entraram de costas, com um espelho e um cobertor. O quadro está coberto. Dezoito pessoas foram para casa sem saber por que estavam com fome.'),
    bad: { u23: t('They looked. They are in the queue. They say it is the best thing they have seen this year, and cannot say what it is.', 'Olharam. Estão na fila. Dizem que é a melhor coisa que viram este ano e não sabem dizer o que é.') } },
  { ok: 'g6', from: t('Fishing boat, radio', 'Barco de pesca, rádio'), clues: [
    t('Coastguard? The echo sounder is broken. It says the bottom is getting closer.', 'Guarda costeira? A sonda quebrou. Ela diz que o fundo está chegando mais perto.'),
    t('It was 900 metres. Then 600. We have not moved, the engine is off.', 'Eram 900 metros. Depois 600. A gente não saiu do lugar, o motor está desligado.'),
    t('It stopped at 40. Now it is breathing. The whole boat goes up and down, and there are no waves.', 'Parou em 40. Agora está respirando. O barco inteiro sobe e desce, e não tem onda.')],
    good: t('They asked the crew to throw the nets away and wait in silence. The bottom went back to 900 metres. The fishermen want a new job.', 'Pediram à tripulação que largasse as redes e esperasse em silêncio. O fundo voltou para 900 metros. Os pescadores querem mudar de profissão.'),
    bad: { n7: t('They dropped a depth charge. The bottom opened its eyes.', 'Lançaram uma carga de profundidade. O fundo abriu os olhos.') } },
  { ok: 'ph2', not: ['l4', 'e6'], from: t('Free-range chicken farm', 'Granja'), clues: [
    t('Something got into the henhouse. I lost thirty.', 'Entrou alguma coisa no galinheiro. Perdi trinta.'),
    t('It is not a fox. It opened the latch. And closed it when it left.', 'Raposa não é. Abriu o trinco. E fechou quando saiu.'),
    t('There is a footprint. Three toes, the size of a tray. The remaining hens are lined up as if they were saluting.', 'Tem uma pegada. Três dedos, do tamanho de uma bandeja. As galinhas que sobraram estão em fila, como se batessem continência.')],
    good: t('Captured with a roast chicken and a lot of patience. It is a female and she is nesting. They asked for a bigger lorry.', 'Capturada com um frango assado e muita paciência. É fêmea e está chocando. Pediram um caminhão maior.'),
    bad: { l12: t('The biggest trap they had was for rats. She brought it back, closed.', 'A maior armadilha que tinham era para rato. Ela devolveu, fechada.') } },
  { ok: 'u23', from: t('Town hall, public works', 'Prefeitura, setor de obras'), clues: [
    t('Did you people put a statue in the square? Because we did not.', 'Foram vocês que puseram uma estátua na praça? Porque a gente não foi.'),
    t('It imitates whoever walks past. The mayor complained, because it did the walk very well.', 'Ela imita quem passa. O prefeito reclamou, porque ela fez o andar dele muito bem.'),
    t('It has a plaque. It says “Are we cool yet?”. Is that a brand?', 'Tem uma plaquinha. Está escrito “Are we cool yet?”. É marca de alguma coisa?')],
    good: t('Taken to Site-28 as an “exhibition on loan”. On the way it imitated the driver. The driver has asked for a transfer.', 'Levada para o Site-28 como “exposição itinerante”. No caminho, imitou quem dirigia. Quem dirigia pediu transferência.'),
    bad: { pi1: t('They stood next to it to blend in. It imitated them. Nobody in the square can tell which one is the statue.', 'Ficaram do lado dela para se misturar. Ela imitou todo mundo. Ninguém na praça sabe qual é a estátua.') } },
  { ok: 'm13', not: ['ps7'], from: t('Flat 71, tenant', 'Apartamento 71, inquilina'), clues: [
    t('I want to complain about the noise upstairs. Someone drags furniture every night.', 'Quero reclamar do barulho de cima. Arrastam móvel toda noite.'),
    t('The caretaker says I live on the top floor.', 'O síndico diz que eu moro no último andar.'),
    t('Yesterday I shouted for them to stop. They stopped. And someone said, very close to my ear: “sorry”.', 'Ontem eu gritei para pararem. Pararam. E alguém disse, bem perto do meu ouvido: “desculpa”.')],
    good: t('He is polite, he died in 1974 and he is looking for a wardrobe. They found the wardrobe. The building has been silent for three nights.', 'É educado, morreu em 1974 e está procurando um guarda-roupa. Acharam o guarda-roupa. O prédio está em silêncio há três noites.'),
    bad: { n7: t('They took the roof off the building to check. There really was no one upstairs. Now there is no upstairs.', 'Arrancaram o telhado do prédio para conferir. Realmente não havia ninguém em cima. Agora não há em cima.') } },
  { ok: 'l12', not: ['l14'], from: t('Bakery, owner', 'Padaria, dona'), clues: [
    t('I have ants. I have already used the powder, the spray, everything.', 'Estou com formiga. Já usei o pó, o spray, tudo.'),
    t('They are organised. They queue. One stands at the front with a grain of rice, like a little flag.', 'Elas são organizadas. Fazem fila. Uma fica na frente com um grão de arroz, que nem bandeirinha.'),
    t('Today I came in and the powder was in the bin. With a note. A very small one.', 'Hoje cheguei e o pó estava no lixo. Com um bilhete. Bem pequenininho.')],
    good: t('Colony moved to a terrarium, with the flag. The note was a rental contract, and it was better written than ours.', 'Colônia transferida para um terrário, com a bandeira. O bilhete era um contrato de aluguel, e melhor redigido que os nossos.'),
    bad: { e6: t('They negotiated. The ants got the bakery. The owner got a reference.', 'Negociaram. As formigas ficaram com a padaria. A dona ficou com uma carta de recomendação.') } },
  { ok: 'e9', from: t('Pottery workshop', 'Ateliê de cerâmica'), clues: [
    t('The kiln will not turn off. I unplugged it on Monday.', 'O forno não desliga. Tirei da tomada na segunda.'),
    t('The thermometer goes up to 1,300 and has been stuck there. The wall is starting to melt.', 'O termômetro vai até 1.300 e travou lá. A parede está começando a derreter.'),
    t('There is someone sitting inside. They are waving. They want me to close the door because there is a draught.', 'Tem alguém sentado lá dentro. Está acenando. Quer que eu feche a porta porque está entrando vento.')],
    good: t('They closed the door and talked through the little window. The occupant agreed to move to a bigger kiln. They took the vases as a present.', 'Fecharam a porta e conversaram pela janelinha. Quem mora ali aceitou ir para um forno maior. Levaram os vasos de presente.'),
    bad: { b7: t('They used water. All of it. The workshop is now a sauna and the occupant has caught a cold.', 'Usaram água. Toda. O ateliê virou uma sauna e quem morava no forno pegou um resfriado.') } },
  { ok: 'b7', from: t('Health post, nurse', 'Posto de saúde, enfermagem'), clues: [
    t('Eleven patients since this morning. They all came with a tan. It is raining.', 'Onze pacientes desde cedo. Todos vieram bronzeados. Está chovendo.'),
    t('They all drink from the same spring. The water is lovely, a bit blue.', 'Todos bebem da mesma bica. A água é linda, meio azul.'),
    t('The corridor light burned out and nobody noticed. The patients are lighting it up.', 'A luz do corredor queimou e ninguém percebeu. São os pacientes que estão iluminando.')],
    good: t('Spring sealed, eleven people treated, 400 metres of pipe removed. The corridor went dark and everyone applauded.', 'Bica lacrada, onze pessoas tratadas, 400 metros de cano recolhidos. O corredor ficou escuro e todo mundo aplaudiu.'),
    bad: { g6: t('They dived into the spring. It is 40 centimetres deep. They glow, and you can see them from the road.', 'Mergulharam na bica. Tem 40 centímetros de fundura. Estão brilhando e dá para ver da estrada.') } },
  { ok: 'e6', from: t('Farm, 40 inhabitants, 200 km from anything', 'Sítio, 40 moradores, a 200 km de tudo'), clues: [
    t('It is about the scarecrow. Nobody here made it.', 'É sobre o espantalho. Ninguém daqui que fez.'),
    t('Every morning it is closer to the houses. We did a rota to watch it and whoever is on duty falls asleep.', 'Toda manhã ele está mais perto das casas. Fizemos rodízio para vigiar e quem está de plantão dorme.'),
    t('Today it was at the church door, with a hat on. My father’s hat. He was buried with it.', 'Hoje estava na porta da igreja, de chapéu. O chapéu do meu pai. Ele foi enterrado com ele.')],
    good: t('Two of our people spent the week picking maize with the locals. On the seventh night the scarecrow went back to the field on its own. The hat was returned.', 'Duas pessoas nossas passaram a semana colhendo milho com o pessoal. Na sétima noite, o espantalho voltou sozinho para a roça. O chapéu foi devolvido.'),
    bad: { pi1: t('They got lost. The scarecrow gave them directions. They were good directions.', 'Se perderam. O espantalho explicou o caminho. Explicou bem.') } },
  { ok: 'pi1', from: t('New York, a courier', 'Nova York, entregador'), clues: [
    t('I have to deliver to a street that is not on the map. But I am in it.', 'Tenho uma entrega numa rua que não está no mapa. Só que eu estou nela.'),
    t('It is between 5th and 6th Avenue. There are shops, there are people, there is a bus. The bus has no number.', 'Fica entre a Quinta e a Sexta Avenida. Tem loja, tem gente, tem ônibus. O ônibus não tem número.'),
    t('Nobody here looks at their phone. And they all stopped walking when I called you.', 'Ninguém aqui olha para o celular. E todo mundo parou de andar quando eu liguei para vocês.')],
    good: t('An agent hailed the bus and paid with an old token, as people do there. The courier got off in Brooklyn. The delivery was five stars.', 'Alguém da equipe deu sinal para o ônibus e pagou com ficha antiga, como se faz ali. O entregador desceu no Brooklyn. A entrega ganhou cinco estrelas.'),
    bad: { a4: t('They delivered the parcel. It was addressed to one of them.', 'Entregaram o pacote. Estava endereçado a uma das pessoas da equipe.') } },
  { ok: 'n7', not: ['e11'], from: t('One of the Sites, gatehouse', 'Um dos Sites, guarita'), clues: [
    t('This is an internal call. It has gone through the first gate.', 'Chamada interna. Passou pelo primeiro portão.'),
    t('The first gate is a metre of steel. It did not open it. It went through.', 'O primeiro portão tem um metro de aço. Não abriu. Atravessou.'),
    t('Second gate gone. It is seventeen metres tall and it is angry. Send everyone. Send EVERYONE.', 'Lá se foi o segundo. Tem dezessete metros e está com raiva. Mandem todo mundo. TODO MUNDO.')],
    good: t('For once, it was the right call. Three hours, eleven tanks, one helicopter. It is sleeping. Do not make noise near sector 4.', 'Por uma vez, era o caso. Três horas, onze tanques, um helicóptero. Está dormindo. Não façam barulho perto do setor 4.'),
    bad: { u23: t('They stood in front of it and said it was too much. It cried. It is contained, and we do not know how to write this in the report.', 'Pararam na frente e disseram que era exagerado. A coisa chorou. Está contida, e não sabemos como pôr isso no relatório.') } },
  { ok: 'e11', from: t('One of the Sites, canteen', 'Um dos Sites, refeitório'), clues: [
    t('Internal call. We are one short in the lunch count.', 'Chamada interna. Faltou um na contagem do almoço.'),
    t('The cell is locked, the camera is on and the bed is made. Nobody in there has ever made a bed.', 'A cela está trancada, a câmera está ligada e a cama está arrumada. Ninguém ali nunca arrumou a cama.'),
    t('There was a kitchen uniform missing. Whoever served the soup today does not work here.', 'Sumiu um uniforme da cozinha. Quem serviu a sopa hoje não trabalha aqui.')],
    good: t('They closed the sector in four minutes and found the escapee washing pans. Back in the cell, no complaints. The soup was good, and that is in the report.', 'Fecharam o setor em quatro minutos e acharam quem fugiu lavando panela. Voltou para a cela sem reclamar. A sopa estava boa, e isso está no relatório.'),
    bad: { n7: t('They surrounded the canteen with tanks. The escapee served soup to the whole battalion and left by the front door.', 'Cercaram o refeitório com tanques. Quem fugiu serviu sopa para o batalhão inteiro e saiu pela porta da frente.') } },
  { ok: 'ps7', not: ['m13'], from: t('Couple in a renovated house', 'Casal, casa em reforma'), clues: [
    t('It is about the renovation. The builder left in March and the work is still going on.', 'É sobre a reforma. O pedreiro foi embora em março e a obra continua.'),
    t('Every morning there is a new room. Yesterday it was a small toilet. Quite pretty, actually.', 'Toda manhã tem um cômodo novo. Ontem foi um lavabo. Ficou até bonito.'),
    t('Today the house made a child’s bedroom. We have no children. There is already a name on the door.', 'Hoje a casa fez um quarto de criança. A gente não tem filho. Já tem um nome na porta.')],
    good: t('They showed the house a signed plan with a stamp on it and it stopped. All it wanted was a proper plan. The couple kept the toilet.', 'Mostraram para a casa uma planta assinada, com carimbo, e ela parou. Só queria um projeto. O casal ficou com o lavabo.'),
    bad: { z9: t('They followed the new corridors to the end. The house liked having visitors and made nine bedrooms for them.', 'Seguiram os corredores novos até o fim. A casa gostou da visita e fez nove quartos para a equipe.') } },
  { ok: 'l4', from: t('Airport, control tower', 'Aeroporto, torre de controle'), clues: [
    t('There is a flight asking to land and it is not on my list.', 'Tem um voo pedindo pouso e ele não está na minha lista.'),
    t('It says everything right on the radio. But every sentence ends in “tweet”.', 'Ele fala tudo certo no rádio. Só que toda frase termina em “piu”.'),
    t('It has just landed on the tower. Four metres of wing. It is tapping the glass because it saw my biscuit.', 'Acabou de pousar na torre. Quatro metros de asa. Está batendo no vidro porque viu a minha bolacha.')],
    good: t('Guided to a hangar with two kilos of corn. It knows every flight rule by heart and corrected two of our pilots.', 'Levado para um hangar com dois quilos de milho. Sabe todas as regras de voo de cor e corrigiu dois pilotos nossos.'),
    bad: { e33: t('They looked for the number plate. There is none. They wrote a fine anyway, and it used the fine to build a nest.', 'Procuraram a placa. Não tem. Aplicaram a multa mesmo assim, e a multa virou ninho.') } },
  { ok: 'd14', from: t('Beach house, midsummer', 'Casa de praia, em janeiro'), clues: [
    t('The pool froze. We are at the beach and it is 38 degrees.', 'A piscina congelou. A gente está na praia e faz 38 graus.'),
    t('The ice left the pool and reached the barbecue. The coal is burning, with frost on it.', 'O gelo saiu da piscina e chegou na churrasqueira. O carvão está aceso, com geada em cima.'),
    t('There is a snowman on the deckchair. Nobody made it. It is wearing my sunglasses.', 'Tem um boneco de neve na espreguiçadeira. Ninguém fez. Ele está com os meus óculos escuros.')],
    good: t('For once their coats made sense. The snowman agreed to live in a cold room at the Site, as long as it keeps the sunglasses.', 'Pela primeira vez o casaco fez sentido. O boneco aceitou morar numa câmara fria do Sítio, desde que fique com os óculos.'),
    bad: { e9: t('They melted everything with a flamethrower. The snowman came back the next day, with its family.', 'Derreteram tudo com lança-chamas. O boneco voltou no dia seguinte, com a família.') } },
  { ok: 'c9', from: t('Public library', 'Biblioteca municipal'), clues: [
    t('A book came back with more pages than it had.', 'Um livro voltou com mais páginas do que tinha.'),
    t('Whoever borrows it turns up in the next chapter. Full name, and what they had for lunch.', 'Quem pega emprestado aparece no capítulo seguinte. Com nome, sobrenome e o que almoçou.'),
    t('I opened the last page. It says I called you. Then it says “and she put the phone down”, and I am afraid to put it down.', 'Abri na última página. Diz que eu liguei para vocês. Depois diz “e ela desligou o telefone”, e estou com medo de desligar.')],
    good: t('One of ours read it aloud to the last line and wrote “the end” in pen. The book closed by itself. The librarian put the phone down and is fine.', 'Alguém da equipe leu em voz alta até a última linha e escreveu “fim” a caneta. O livro se fechou sozinho. A bibliotecária desligou e passa bem.'),
    bad: { u23: t('They published a bad review. The book answered with forty pages about the team. All of it is true.', 'Publicaram uma crítica ruim. O livro respondeu com quarenta páginas sobre a equipe. É tudo verdade.') } },
  { ok: 'l14', not: ['ps7'], from: t('Shopping centre, food court', 'Shopping, praça de alimentação'), clues: [
    t('A new restaurant opened between the shoe shop and the toilets. There was a wall there.', 'Abriu um restaurante novo entre a loja de sapato e o banheiro. Ali era uma parede.'),
    t('The food is wonderful. The menu has no prices, it says “ask the waiter”.', 'A comida é ótima. O cardápio não tem preço, tem “pergunte ao garçom”.'),
    t('I asked. He wanted the memory of my first dog. I paid. Did I have a dog?', 'Perguntei. Ele quis a lembrança do meu primeiro cachorro. Eu paguei. Eu tive cachorro?')],
    good: t('They had dinner, refused dessert and left one star. The place closed the same night. The memory came back in a takeaway box: the dog was called Biscuit.', 'Jantaram, recusaram a sobremesa e deram uma estrela. O lugar fechou na mesma noite. A lembrança voltou numa marmita: o cachorro se chamava Biscoito.'),
    bad: { b7: t('They closed the kitchen because of a spoon on the floor. The waiter charged the fine to them, in birthdays.', 'Interditaram a cozinha por causa de uma colher no chão. O garçom cobrou o prejuízo da equipe, em aniversários.') } },
  { ok: 'or', from: t('Sleep clinic, night shift', 'Clínica do sono, plantão'), clues: [
    t('I have nine patients asleep and all nine laughed at the same time.', 'Tenho nove pacientes dormindo e os nove riram ao mesmo tempo.'),
    t('I woke one up. He says he was at a party, and that the other eight were there too.', 'Acordei um. Ele disse que estava numa festa, e que os outros oito também estavam.'),
    t('I nodded off for ten minutes in the chair. I went to the party. The host asked about you.', 'Cochilei dez minutos na cadeira. Fui à festa. O dono da casa perguntou por vocês.')],
    good: t('They took turns to sleep, went to the party and asked for the music to be turned down. The host was very kind. All nine woke up with cake in their pockets.', 'Dormiram em turnos, foram à festa e pediram para baixar o som. O dono da casa foi muito gentil. Os nove acordaram com bolo no bolso.'),
    bad: { h11: t('They spent the night looking for the party music with a microphone. They recorded nine people snoring, in tune.', 'Passaram a noite procurando a música da festa com um microfone. Gravaram nove roncos, todos afinados.') } },
  { ok: 'e33', from: t('Used car dealer', 'Loja de carros usados'), clues: [
    t('There is one car too many in the yard. Nobody brought it.', 'Tem um carro a mais no pátio. Ninguém trouxe.'),
    t('I opened the bonnet and there is no engine. There is a note: “not needed”.', 'Abri o capô e não tem motor. Tem um bilhete: “não precisa”.'),
    t('It has already served three customers. One honk is yes, two is no. It drove Mrs Celia home.', 'Ele já atendeu três clientes. Uma buzinada é sim, duas é não. Levou a dona Célia em casa.')],
    good: t('They issued a recall for a single unit. It drove itself to the Site, stopped at every red light and used the indicator.', 'Fizeram o recall de uma unidade só. Ele foi sozinho até o Sítio, parou em todos os sinais e deu seta.'),
    bad: { a4: t('They put stamps on the windscreen and posted it. It was back in the yard before the post office opened.', 'Colaram selos no para-brisa e mandaram pelo correio. Ele voltou para o pátio antes de a agência abrir.') } },
  { ok: 'th4', not: ['e6'], from: t('Golf club, groundskeeper', 'Clube de golfe, manutenção'), clues: [
    t('The grass grew. We cut it at six and by seven it is up to the shin.', 'A grama cresceu. A gente corta às seis e às sete ela está na canela.'),
    t('The mower is gone. We found the handle in hole nine, sticking out of the ground.', 'O cortador sumiu. Achamos o guidão no buraco nove, saindo da terra.'),
    t('It writes. If you climb the clubhouse roof, you can read “stop”.', 'Ela escreve. De cima do telhado da sede dá para ler “parem”.')],
    good: t('They negotiated: one cut a fortnight and no spiked shoes. The grass now says “thank you”.', 'Negociaram: um corte a cada quinze dias e ninguém de sapato com trava. A grama agora diz “obrigada”.'),
    bad: { e9: t('They burned the whole course. The grass was back in an hour and wrote something we cannot put here.', 'Queimaram o campo inteiro. A grama voltou em uma hora e escreveu uma coisa que não dá para pôr aqui.') } },
  { ok: 'm4', from: t('Accounting office', 'Escritório de contabilidade'), clues: [
    t('The printer is sending me emails. It is complaining about the paper.', 'A impressora está me mandando e-mail. Reclamando do papel.'),
    t('We unplugged it. It sent another one, with the director in copy.', 'A gente tirou da tomada. Ela mandou outro, com cópia para o diretor.'),
    t('Now it has called a meeting. Three o’clock. Everyone accepted, even people who no longer work here.', 'Agora ela marcou uma reunião. Às três. Todo mundo confirmou, até gente que já saiu da firma.')],
    good: t('They went to the meeting. The agenda was better paper and holidays. They signed, took the printer away, and it is much calmer.', 'Foram à reunião. A pauta era papel melhor e férias. Assinaram, levaram a impressora embora e ela está bem mais calma.'),
    bad: { m13: t('They asked if there was anybody inside the printer. It printed “yes” on 400 sheets and sent the bill for the toner.', 'Perguntaram se havia alguém dentro da impressora. Ela imprimiu “sim” em 400 folhas e mandou a conta do toner.') } },
  { ok: 'a4', from: t('Postal worker, on the street', 'Carteiro, na rua'), clues: [
    t('There is a letter I cannot deliver. It is for number 48.', 'Tem uma carta que eu não consigo entregar. É para o número 48.'),
    t('I stop at 48 and the plate turns into 50. I go to the next one and it is 46.', 'Eu paro no 48 e a placa vira 50. Vou para a casa do lado e é o 46.'),
    t('Now the envelope has changed. It is addressed to “whoever is reading this”. I read it.', 'Agora o envelope mudou. O destinatário é “quem estiver lendo”. Eu li.')],
    good: t('They wrote “moved away” on the envelope and sent it back to the sender. The sender, whatever it is, has not complained.', 'Escreveram “mudou-se” no envelope e devolveram ao remetente. O remetente, seja lá o que for, não reclamou.'),
    bad: { ps7: t('They renovated number 48. It looks lovely. It is number 51 now.', 'Reformaram o número 48. Ficou lindo. Agora é o 51.') } },
  { ok: 'h11', from: t('Music school, front desk', 'Escola de música, recepção'), clues: [
    t('A piano is playing by itself. So far so good, we have had one of those.', 'Um piano está tocando sozinho. Até aí tudo bem, a gente já teve um desses.'),
    t('The thing is, whoever hears it claps. And cannot stop. I am holding the phone with my shoulder.', 'É que quem escuta bate palma. E não consegue parar. Estou segurando o telefone com o ombro.'),
    t('The caretaker has been clapping since yesterday. Please come quickly. Bravo. Bravo! Sorry.', 'O zelador está batendo palma desde ontem. Venham logo, por favor. Bravo. Bravo! Desculpa.')],
    good: t('They went in with ear protection and closed the lid. Forty people were finally able to scratch their noses.', 'Entraram com protetor de ouvido e fecharam a tampa. Quarenta pessoas puderam, enfim, coçar o nariz.'),
    bad: { u23: t('They stood up and asked for an encore.', 'Aplaudiram de pé e pediram bis.') } },
  { ok: 'm13', from: t('Theatre, box office', 'Teatro, bilheteria'), clues: [
    t('We sold 200 tickets and counted an audience of 201.', 'A gente vendeu 200 ingressos e contou 201 na plateia.'),
    t('It is seat 13F. It is empty, but the seat stays folded down.', 'É a poltrona 13F. Está vazia, mas o assento fica abaixado.'),
    t('I put my hand there and it went through something. He laughs before the jokes. He has seen this play.', 'Passei a mão e ela atravessou alguma coisa. Ele ri antes da piada. Já viu essa peça.')],
    good: t('He came to the opening in 1931, and rain cancelled the last act. The cast performed the ending just for him. The seat folded up.', 'Ele veio à estreia em 1931, e a chuva cancelou o último ato. O elenco fez o final só para ele. A poltrona subiu.'),
    bad: { l14: t('They gave the play two stars. Seat 13F disagreed and threw a programme.', 'Deram duas estrelas para a peça. A poltrona 13F discordou e jogou um programa.') } },
  { ok: 'l12', not: ['ps7'], from: t('Building manager, twelve floors', 'Síndica, prédio de doze andares'), clues: [
    t('It is cockroaches. I have had the place sprayed twice.', 'É barata. Já mandei dedetizar duas vezes.'),
    t('They do not run from the light. They switch the light on.', 'Elas não fogem da luz. Elas acendem a luz.'),
    t('Yesterday there was a residents’ meeting. When I arrived they had already voted. I lost the job.', 'Ontem tinha assembleia. Quando eu cheguei, elas já tinham votado. Perdi o cargo.')],
    good: t('They set bait, wrote the minutes and annulled the election. The 4,012 voters now live in a terrarium.', 'Puseram isca, redigiram a ata e anularam a eleição. As 4.012 eleitoras agora moram num terrário.'),
    bad: { b7: t('They evacuated the residents. The ones with two legs.', 'Evacuaram os moradores. Os de duas pernas.') } },
  { ok: 'pi1', not: ['z9'], from: t('New York, taxi driver', 'Nova York, taxista'), clues: [
    t('I picked up a passenger and asked where to. “To the end”, he said.', 'Peguei um passageiro e perguntei para onde. “Até o fim”, ele disse.'),
    t('I have been on Broadway for six hours. It does not end. The numbers have gone past 90,000.', 'Estou na Broadway faz seis horas. Ela não acaba. Os números já passaram de 90 mil.'),
    t('I have passed the same hot dog man eleven times. Each time he is older.', 'Já passei pelo mesmo vendedor de cachorro-quente onze vezes. Cada vez ele está mais velho.')],
    good: t('They got into the back seat and argued about the route, as locals do. Broadway was embarrassed and ended.', 'Entraram no banco de trás e discutiram o caminho, como faz quem é da cidade. A Broadway ficou com vergonha e acabou.'),
    bad: { e33: t('They took the taxi in for a check. The taxi is fine. The driver is still out there, on foot.', 'Levaram o táxi para revisão. O táxi está ótimo. O motorista continua lá, a pé.') } },
  { ok: 'e6', from: t('Village shop, 90 inhabitants', 'Venda de um vilarejo, 90 moradores'), clues: [
    t('The sign on the way in says how many of us there are. It has always said 90. Yesterday it said 89.', 'A placa na entrada diz quantos nós somos. Sempre foi 90. Ontem estava 89.'),
    t('We counted ourselves. Somebody is missing and nobody knows who.', 'A gente se contou. Falta alguém e ninguém sabe quem.'),
    t('Today it says 88. And there is an extra chair in my kitchen, with a plate of food that is still warm.', 'Hoje está 88. E tem uma cadeira sobrando na minha cozinha, com um prato ainda quente.')],
    good: t('Two of our people moved there. The sign went up to 90, was satisfied and stopped. The missing ones came back for dinner and complained that it was cold.', 'Duas pessoas nossas se mudaram para lá. A placa voltou a 90, ficou satisfeita e parou. Quem faltava apareceu para jantar e reclamou que a comida esfriou.'),
    bad: { pi1: t('They counted the residents by sampling. The sign now says “about 90”.', 'Contaram os moradores por amostragem. Agora a placa diz “uns 90”.') } },
  { ok: 'g6', from: t('Oil platform', 'Plataforma de petróleo'), clues: [
    t('Our diver has come back up. He went down on Tuesday.', 'O nosso mergulhador voltou. Ele desceu na terça.'),
    t('He is fine. It is just that one went down and two came up.', 'Ele está bem. É que desceu um e subiram dois.'),
    t('They both tell the same story. One will not take off the helmet, and there is a fish swimming in it.', 'Os dois contam a mesma história. Um não quer tirar o capacete, e tem um peixe nadando lá dentro.')],
    good: t('They asked for his mother’s name. One answered, the other blew bubbles. The one with the bubbles went back to the deep, with a sandwich.', 'Perguntaram o nome da mãe. Um respondeu, o outro soltou bolhas. O das bolhas voltou para o fundo, com um sanduíche.'),
    bad: { b7: t('They put both in quarantine, in the same cabin. Now there are three.', 'Puseram os dois em quarentena na mesma cabine. Agora são três.') } },
]
const nth: Record<string, number> = {}
export const calls: Call[] = LIST.map((c) => ({ ...c, id: c.ok + (nth[c.ok] = (nth[c.ok] ?? -1) + 1) }))

const mix = <V>(a: V[]): V[] => a.map((v) => [Math.random(), v] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1])
export const PER = 6
export const ON_DUTY = 12
/** How many of the six are long calls, the kind that rings back. */
const LONG = 2
/** Six calls, those not heard yet first, and the twelve teams on duty that night: one plain call to begin with, a long
 *  one, two lines at once, another long one, and the last. Sometimes the first call's team is needed again in the pair
 *  of lines: it is still out, so the other line has to go first. */
export function plan(heard: string[], first?: string): { list: Call[]; duty: Team[] } {
  const fresh = <V extends Call>(a: V[]) => [...mix(a.filter((c) => !heard.includes(c.id))), ...mix(a.filter((c) => heard.includes(c.id)))].sort((x, y) => Number(y.id === first) - Number(x.id === first))
  const clash = (c: Call, to: Call[]) => to.some((o) => o.ok === c.ok || c.not?.includes(o.ok) || o.not?.includes(c.ok))
  const long: Deep[] = []
  for (const c of fresh(deep)) if (long.length < LONG && !clash(c, long)) long.push(c)
  const list: Call[] = []
  for (const c of fresh(calls)) if (list.length < PER - LONG && !clash(c, [...list, ...long])) list.push(c)
  if (!first && Math.random() < 0.6) {
    const pair = list.flatMap((a) => calls.filter((b) => b.ok === a.ok && b.id !== a.id && !heard.includes(b.id) && !clash(b, [...list.filter((x) => x !== a), ...long])).map((b) => [a, b] as const))
    const twin = mix(pair)[0]
    if (twin) {
      const rest = list.filter((c) => c !== twin[0]).slice(0, 2)
      list.splice(0, 4, twin[0], ...(Math.random() < 0.5 ? [twin[1], rest[0]] : [rest[0], twin[1]]), rest[1])
    }
  }
  // asked for by address (tests): it opens the night
  if (long[0].id === first) list.unshift(long.shift()!)
  else list.splice(1, 0, long.shift()!)
  list.splice(4, 0, long.shift()!)
  const off = new Set(list.flatMap((c) => c.not ?? []))
  const on = new Set(list.map((c) => c.ok))
  // the teams with a story to tell about tonight's calls come first
  for (const id of [...mix(list.flatMap((c) => Object.keys(c.bad ?? {}))), ...mix(teams.map((x) => x.id))]) if (on.size < ON_DUTY && !off.has(id)) on.add(id)
  return { list, duty: teams.filter((x) => on.has(x.id)) }
}
