// SCP-3002 to read: two friends on a park bench, one board for each thing they say. The left end is Susan, the right end is Ruth and
// the middle belongs to a plate with no name on it. The harm of this file is a memory being told, and the page is one being told.
// Kept for the end: who sits in the middle. The bar comes after the last line for the same reason.
// Never written, not even hinted at: what was done to the person of the project, what she did to herself, and every killing.
// Lily is never drawn. No voice but the middle one says that she was the person of the project. The numbers in // are the facts of folhas/3002.md.
import './r3002.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { fallen, seats, wood } from './r3002-wood'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** s, r: the two ends. m: the middle. b: both ends at once. v: a vote, [how many are left, yes, no]. */
interface Say { w: 's' | 'r' | 'm' | 'b'; t: Text[]; v?: [number, number, number]; bare?: true; name?: true }
const s = (...t: Text[]): Say => ({ w: 's', t }), r = (...t: Text[]): Say => ({ w: 'r', t }), m = (...t: Text[]): Say => ({ w: 'm', t })

const TALK: Say[][] = [
  [
    s(x('It was cloudy, remember? Cloudy and warm. We fought over the new girl.', 'Estava nublado, lembra? Nublado e quente. A gente brigou por causa da menina nova.')), // 4 5 18
    r(x('In the woods. We must have been eleven, and all we wanted was to get out of the house.', 'No bosque. A gente devia ter uns onze anos e só queria sair de casa.')), // 4 14
    s(x('Now I am the psychologist at a prison in Indiana, and 85% of the prisoners remember that same day. The woods, the best friend, the fight.', 'Hoje eu sou psicóloga num presídio de Indiana, e 85% dos presos têm a lembrança desse mesmo dia. O bosque, o melhor amigo, a briga.')), // 3 7
    r(x('Funny. That day is ours.', 'Engraçado. Esse dia é nosso.')),
    s(x('And several of them never saw any woods until they were grown up.', 'E vários deles só foram ver um bosque depois de adultos.')), // 6
  ],
  [
    s(x('At first they remembered everything perfectly. With each interview there was less left. I wrote about it on a psychology forum.', 'No começo eles lembravam de tudo com nitidez perfeita. A cada entrevista sobrava menos. Escrevi sobre isso num fórum de psicologia.')), // 8 9
    s(x('Then people from the SCP Foundation came. They kept one prisoner to study. The others and the staff took a drug to forget.', 'Aí veio gente da Fundação SCP. Ficaram com um preso para estudar. Os outros e a equipe tomaram remédio para esquecer.')), // 2
    r(x('And did you take it?', 'E você tomou?')),
    s(x('I must have. What were we talking about?', 'Devo ter tomado. Do que a gente estava falando?')),
    r(x('The fight. You were always nice to everyone, and all of a sudden you were speaking ill of the new girl.', 'Da briga. Você era gentil com todo mundo e, de repente, começou a falar mal da menina nova.')), // 15
    s(x('That was you.', 'Isso foi você.')),
    r(x('Was it? Then it was me.', 'Foi? Então fui eu.')),
    s(x('One prisoner even gave the date, 17 January 1997. He was called John, his friend was called John as well, and he swore that back then he went by Joey. Isn’t that odd, Susan?', 'Um preso deu até a data, 17 de janeiro de 1997. Ele se chama John, o amigo também se chamava John, e ele jurava que na época atendia por Joey. Não é estranho, Susan?')), // 11 12
    r(x('You are Susan.', 'Susan é você.')),
    s(x('So I am.', 'É mesmo.')),
  ],
  [
    r(x('The new girl was called Lily. Lily Veselka. Her hair was so blond it was nearly white, and she looked ill.', 'A menina nova se chamava Lily. Lily Veselka. Tinha o cabelo loiro, quase branco, e um ar doente.')), // 22 23
    s(x('One day Lily found me in the park, put her hands on my shoulders and asked, very seriously, if I remembered her. Then she went on and on about some project.', 'Um dia a Lily me achou no parque, pôs as mãos nos meus ombros e perguntou, muito séria, se eu lembrava dela. Depois falou sem parar de um projeto.')), // 16
    r(x('A school project?', 'Projeto da escola?')), // 23
    s(x('I think so. How could I forget her? She was one of my best friends. She was always… Wait. I can’t remember a thing about her.', 'Acho que sim. Como é que eu ia esquecer? Era uma das minhas melhores amigas. Ela sempre foi… Espera. Não lembro de nada dela.')), // 17
    r(x('She used to sit on a bench, close to us.', 'Ela ficava sentada num banco, perto da gente.')), // 22
    s(x('A bench like this one.', 'Num banco como este.')),
    r(x('It finished a long time ago, I think.', 'Acabou faz tempo, eu acho.')),
    s(x('What did?', 'O que acabou?')),
    r(x('The project. You just asked me.', 'O projeto. Você acabou de perguntar.')),
    s(x('I didn’t ask anything.', 'Eu não perguntei nada.')),
  ],
  [
    m(x('What do you know about me?', 'O que vocês sabem de mim?')), // 35
    s(x('About you, Ruth? That your mother made orange cake on Sundays, and Lily scraped the bowl.', 'De você, Ruth? Que a sua mãe fazia bolo de laranja aos domingos, e a Lily raspava a tigela.')), // 52
    r(x('About you, Susan? That you lived at the end of my street, next door to Lily.', 'De você, Susan? Que você morava no fim da minha rua, do lado da casa da Lily.')),
    s(x('Lily wasn’t on that street.', 'A Lily não era dessa rua.')),
    r(x('She was. My mother used to comb her hair on the porch.', 'Era. Minha mãe penteava o cabelo dela na varanda.')),
    s(x('Every time I tell something, she is already in it. And I can no longer find the way it was before.', 'Toda vez que eu conto uma coisa, ela já está lá dentro. E não acho mais o jeito que era antes.')), // 52
    r(x('Then it spreads by telling. You told me about the day in the woods, and now I have it.', 'Então passa contando. Você me contou o dia no bosque, e agora ele é meu.')), // 21
    s(x('At first it was only that day, spoken or written. Now any memory will do. It goes in speech, in a text, in a sum, even in a thought.', 'No começo era só aquele dia, falado ou escrito. Agora serve qualquer lembrança. Vai numa fala, num texto, numa conta, até num pensamento.')), // 34
    r(x('And the drug?', 'E o remédio?')),
    s(x('The drug doesn’t work any more. Only an operation takes the memories out. Whoever caught it was taken away, and there was no more news of them.', 'O remédio não pega mais. Só uma operação tira as lembranças. Quem pegava era levado, e ninguém mais tinha notícia.')), // 31 32
    s(x('It is believed that much of the prison staff caught it and was passing it on without knowing. Perhaps a good part of the American Midwest too.', 'Acreditam que boa parte da equipe do presídio pegou e ia passando sem saber. Talvez muita gente do Meio-Oeste americano também.')), // 37
    r(x('You were on that staff.', 'Você era da equipe.')),
    s(x('I was on that staff.', 'Eu era da equipe.')),
  ],
  [
    m(x('Is the project over?', 'O projeto acabou?')), // 35
    s(x('Remember when I took the number out and put her name in? It said SCP-3002, and I wrote Lily Veselka. I also cut the line that called her Slovak.', 'Lembra quando eu troquei o número pelo nome dela? Estava escrito SCP-3002, e eu pus Lily Veselka. Tirei também a linha que dizia que ela era eslovaca.')), // 26
    r(x('You never worked there. That was Dr. Damian Vanderbilt, a researcher at the Foundation.', 'Você nunca trabalhou lá. Isso foi com o Dr. Damian Vanderbilt, pesquisador da Fundação.')),
    s(x('I was only fixing mistakes. I have known her since I was a child, I know very well she comes from… I don’t know where she comes from.', 'Eu só estava corrigindo erros. Conheço a Lily desde criança, sei muito bem que ela veio de… Não sei de onde ela veio.')), // 27
    r(x('A janitor and an agent also tried to open that same text about Lily on the same day, and had no reason to. For Vanderbilt it was the first time. It was never found out how he caught it.', 'Um faxineiro e um agente também tentaram abrir aquele mesmo texto sobre a Lily no mesmo dia, sem motivo. Para o Vanderbilt era a primeira vez. Nunca descobriram como ele pegou.')), // 25 28
    r(x('And remember when my car went off the road, on holiday? Three cars that had nothing to do with one another pushed me out together.', 'E lembra quando o meu carro saiu da estrada, nas férias? Três carros que não tinham nada a ver um com o outro me empurraram juntos.')), // 38 41
    s(x('That was Whitley, the officer who questioned Vanderbilt. Badly hurt, but alive.', 'Isso foi com Whitley, oficial que interrogou o Vanderbilt. Se machucou muito, mas não morreu.')), // 38
    r(x('I had felt like looking things up. I found mentions of a being like her, and of a project called Lethe.', 'Eu tinha sentido vontade de pesquisar. Achei menções a um ser parecido com ela e a um projeto chamado Lethe.')), // 40
    s(x('Dr. Loyd, who was studying the case, went to the hospital to ask about it. He calls her Lily too. He said she doesn’t like to be thought of when she doesn’t want to be.', 'O Dr. Loyd, que estudava o caso, foi ao hospital perguntar. Ele também a chama de Lily. Disse que ela não gosta que pensem nela quando não quer.')), // 39
    r(x('I didn’t trust Loyd, so I kept quiet.', 'Não confiei no Loyd e me calei.')), // 42
    s(x('Whitley never went back to work.', 'Whitley não voltou ao trabalho.')), // 42
  ],
  [
    s(x('“Has she come back?” Remember when I wrote that? “Or is it only what is left of her memories? Could it be an effect of Project Lethe?”', '“Será que ela voltou?” Lembra quando eu escrevi isso? “Ou são só restos das lembranças dela? Será que é efeito do Projeto Lethe?”')), // 19
    r(x('Veles wrote that, one of the Foundation’s top chiefs. I am Perun, another of them. I wrote that she goes after those who know about Lethe, and that I had what was left cleaned up.', 'Quem escreveu foi Veles, um dos chefes mais altos da Fundação. Eu sou Perun, outro deles. Escrevi que ela procura quem sabe do Lethe e que mandei limpar o que restava.')), // 30
    s(x('She does choose. She goes for people who put out a lot of information, and for people who study Eastern Europe.', 'Ela escolhe mesmo. Vai atrás de quem produz muita informação e de quem estuda a Europa Oriental.')), // 36
    r(x('Remember the laboratory? Under the ground, in a park in Ukraine, abandoned since 2013. The Foundation says it has no record of it.', 'Lembra do laboratório? Debaixo da terra, num parque da Ucrânia, abandonado desde 2013. A Fundação diz que não conhece.')), // 43
    s(x('I remember. We were agents. Someone had got there first and burnt the papers. Someone came through here and wiped out what was left.', 'Lembro. Nós éramos agentes. Alguém chegou antes e queimou os papéis. Alguém passou aqui e apagou o que restava.')), // 44 44b
    r(x('One letter could still be read. Project Lethe made the world forget what it was not supposed to have seen, and it depended on one person alone.', 'Uma carta ainda dava para ler. O Projeto Lethe fazia o mundo esquecer o que não devia ter visto, e dependia de uma pessoa só.')), // 45
    s(x('The trigger the project used was already in nearly everyone. Perun wanted to go on using it without needing that person.', 'O gatilho que o projeto usava já estava em quase todo mundo. Perun queria continuar usando sem precisar dessa pessoa.')), // 49
    r(x('Wasn’t I Perun?', 'Perun não era eu?')),
    m(x('I liked reading. And photography. I made the others forget. Nobody asked me if I wanted to.', 'Eu gostava de ler. E de fotografia. Eu fazia os outros esquecerem. Ninguém perguntou se eu queria.')), // 45 46 47 48 50
  ],
  [
    r(x('Yesterday everyone in the street stopped and came to tell me a memory.', 'Ontem todo mundo na rua parou e veio me contar uma lembrança.')), // 54
    s(x('I think I was one of those who stopped.', 'Acho que eu era uma das que pararam.')),
    r(x('Lily has no shape. She lives in anything that is known or remembered. She can take a memory out, change it or make one up, and people change along with their memories.', 'A Lily não tem forma. Mora em qualquer informação, em qualquer lembrança. Pode tirar, trocar ou inventar uma, e a pessoa vai mudando junto.')), // 33 51
    s(x('And when she has taken everything?', 'E quando ela já tomou tudo?')),
    r(x('The person no longer commands their own body. They almost always go on living as before. They work, make dinner, talk to a friend on a bench.', 'A pessoa não manda mais no próprio corpo. Quase sempre continua vivendo como antes. Trabalha, faz o jantar, conversa com uma amiga num banco.')), // 53
    s(x('They believe she is already in 78% of people, and in 84% of what has been written since 2014.', 'Acreditam que ela já esteja em 78% das pessoas e em 84% do que se escreveu desde 2014.')), // 56
    r(x('Inside the Foundation, important people had been hers since the beginning. That is how she kept getting away.', 'Dentro da Fundação, gente importante já era dela desde o começo. Por isso ela escapava tanto.')), // 57
    m(x('I am after everyone who was part of the project. This time they will remember.', 'Estou atrás de todos os que fizeram parte do projeto. Desta vez eles vão lembrar.')), // 55
  ],
  [
    s(x('Remember when there was no way left to hold her? The few of us still there put forward ideas and voted.', 'Lembra quando já não dava para conter a Lily? Os poucos que restavam propunham saídas e votavam.')), // 59
    { ...r(x('Asking the other groups for help. Nine to four, yes. Seven of them never answered. One, the Serpent’s Hand, could not help: it feared she was already among them. Another, which signs as “Nobody”, sent a note: “You ought to have expected this.”', 'Pedir ajuda aos outros grupos. Nove a quatro, sim. Sete deles não responderam. Um, a Mão da Serpente, não podia ajudar: temia que ela já estivesse no meio deles. Outro, que assina “Nobody”, mandou um bilhete: “Vocês deviam ter esperado por isso.”')), v: [13, 9, 4] }, // 60 61 62
    { ...s(x('Starting over with other people, using SCP-2000, a machine that rebuilds mankind. Two to eight, no. They no longer trusted whoever was in there.', 'Começar de novo com outras pessoas, usando o SCP-2000, uma máquina que refaz a humanidade. Dois a oito, não. Já não confiavam em quem estava lá.')), v: [10, 2, 8] }, // 64
    { ...r(x('Making an idea that would hide her. Five to four, yes. It didn’t work, and they found more than six people taken without knowing it, with chiefs among them.', 'Fazer uma ideia que a escondesse. Cinco a quatro, sim. Não funcionou, e descobriram mais de seis tomados sem saber, com chefes entre eles.')), v: [9, 5, 4] }, // 65
    { ...s(x('A plan called Ganymede, to begin again from nothing. Two to six, no.', 'Um plano chamado Ganymede, para começar do zero. Dois a seis, não.')), v: [8, 2, 6] }, // 66
    { ...r(x('Studying Lethe, to find a way of stopping her. One to three, no. Veles said there was nothing to find there. Dr. Teach, who had asked, was accused of already being hers.', 'Pesquisar o Lethe, para achar um jeito de parar a Lily. Um a três, não. Veles disse que não havia o que achar ali. O Dr. Teach, que pediu, foi acusado de já ser dela.')), v: [4, 1, 3] }, // 67
    { ...s(x('The last proposal had a single word: restart. A tie, one to one.', 'A última proposta tinha uma palavra só: recomeçar. Deu empate, um a um.')), v: [2, 1, 1] }, // 68
    r(x('And what did they decide?', 'E o que decidiram?')),
    s(x('The space for the result was left blank.', 'O espaço do resultado ficou em branco.')), // 68
  ],
  [
    { w: 'b', t: [x('It was cloudy, remember? Cloudy and warm.', 'Estava nublado, lembra? Nublado e quente.')] },
    { ...r(x('This is embarrassing. What is my name again?', 'Que vergonha. Como é mesmo o meu nome?')), bare: true }, // 53
    { ...m(x('Lily.', 'Lily.')), name: true },
    { w: 'b', t: [], bare: true },
    { ...m(x('Tell me another one.', 'Me conta outra.')), name: true },
  ],
]
const WHO = { mid: x('A voice in the middle:', 'Uma voz no meio:'), side: x('One end of the bench, with no name:', 'Uma ponta do banco, sem nome:'), both: x('Both at once:', 'As duas ao mesmo tempo:'), empty: x('Both ends of the bench are empty.', 'As duas pontas do banco estão vazias.') }

export const view = () => readPage({
  id: '3002',
  name: x('Attempts to Assassinate Thought', 'Tentativas de Assassinar o Pensamento'),
  hook: x('Two friends on a bench remember a day from when they were children. In one prison, 85% of the prisoners remember that very same day.', 'Duas amigas lembram, num banco, de um dia de quando eram crianças. Num presídio, 85% dos presos lembram desse mesmo dia.'),
  author: 'MayD',
  acs: {
    contain: 'keter', origin: 'ours',
    why: {
      disrupt: x('It passes through any information or memory that is told. Those who are left believe it is already in 78% of people.', 'Passa por qualquer informação ou lembrança contada. Os que restaram acreditam que já esteja em 78% das pessoas.'),
      risk: x('Memories are swapped for others with Lily in them, until the person no longer commands their own body.', 'As lembranças vão sendo trocadas por outras, com Lily dentro, até a pessoa não mandar mais no próprio corpo.'),
    },
  },
  ours: x('Ruth, this conversation, what Lily says about herself, and the two friends remembering what other people lived through are SCPVerse creations. Dr. Susan Fairbank is in the original, which does not say that she caught it, only that much of the prison staff is thought to have. Nor does it state outright that Lily is the person of Project Lethe.', 'Ruth, esta conversa, o que Lily fala de si e as duas amigas lembrarem do que outras pessoas viveram são criação do SCPVerse. A Dra. Susan Fairbank está no original, que não diz que ela pegou, só que boa parte da equipe do presídio teria pegado. Ele também não afirma com todas as letras que Lily seja a pessoa do Projeto Lethe.'),
  left: [
    x('The four versions of the text, from 2014 to 2017, and the messages to a reader known only as R.', 'As quatro versões do texto, de 2014 a 2017, e os recados para um leitor chamado só de R.'),
    x('John’s friend, who really exists and lives in Michigan, with nothing strange about him.', 'O amigo de John, que existe mesmo e mora no Michigan, sem nada de estranho.'),
    x('Project Veselka, meant to find who had caught it without having to ask.', 'O Projeto Veselka, feito para achar quem tinha pegado sem precisar perguntar.'),
    x('The other replies to the call for help, such as a recording that made no sense and a box of works of art.', 'As outras respostas ao pedido de ajuda, como uma gravação sem sentido e uma caixa de obras de arte.'),
  ],
  kin: [
    { id: '2000', name: x('Deus Ex Machina', 'Deus Ex Machina'), why: x('The machine they voted not to use.', 'A máquina que eles votaram por não usar.') },
    { id: '2439', name: x('[SLOT UNALLOCATED]', '[VAGA NÃO ALOCADA]'), why: x('An idea that settles in whoever hears of it.', 'Uma ideia que se instala em quem fica sabendo dela.') },
  ],
  next: { id: '055', name: x('[unknown]', '[desconhecido]'), why: x('Try to describe this one afterwards.', 'Tente descrever este depois.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L]).replace(/SCP-\d+/g, '<span class="b-w">$&</span>'), sr = (k: Text) => `<span class="sr-only">${t(k)} </span>`
    const plate = (q: Say) => q.w === 'm' ? `<b class="b-n${q.name ? '' : ' is-bare'}">${q.name ? 'Lily' : sr(WHO.mid)}</b>` : q.w === 'b' ? '' : q.bare ? `<b class="b-n is-bare">${sr(WHO.side)}</b>` : `<b class="b-n">${q.w === 's' ? 'Susan' : 'Ruth'}</b>`
    const say = (q: Say, i: number) => {
      const ps = q.t.map((k) => `<p>${t(k)}</p>`).join('')
      if (q.w === 'b') return q.t.length
        ? `<div class="b-b is-b">${sr(WHO.both)}<div class="b-t"><b class="b-n">Susan</b>${ps}</div><div class="b-t is-2" aria-hidden="true"><b class="b-n">Ruth</b>${ps}</div></div>`
        : `<div class="b-b is-b is-empty">${sr(WHO.empty)}<b class="b-n is-bare"></b><b class="b-n is-bare"></b></div>`
      return `<div class="b-b is-${q.w}">${q.v ? seats(...q.v) : ''}<div class="b-t">${plate(q)}${ps}</div>${q.w !== 'm' && !q.v && i % 3 === 1 ? fallen(i) : ''}</div>`
    }
    return `
    <header class="b-ch is-0">${wood(0)}<div class="b-b is-top"><h1>${t(x('Attempts to Assassinate Thought', 'Tentativas de Assassinar o Pensamento'))}</h1><p>${t(x('SCP-3002. Two friends talk about a day from when they were children. In one prison, 85% of the prisoners swear they lived that same day.', 'SCP-3002. Duas amigas conversam sobre um dia de quando eram crianças. Num presídio, 85% dos presos juram que viveram esse mesmo dia.'))}</p></div></header>
    ${TALK.map((c, k) => `<section class="b-ch is-${k}">${k ? wood(k) : ''}${c.map((q, i) => say(q, i) + (k === 7 && !i ? `<p class="b-key">${t(x('Green leaf, yes. Dry leaf, no.', 'Folha verde, sim. Folha seca, não.'))}</p>` : '')).join('')}</section>`).join('')}
    <footer class="b-foot"><div class="b-bar">${p.bar}</div><div class="b-low"><div>${p.left}</div><div class="b-cr"><p>${p.credit}</p><p>${p.ours}</p><p class="b-li">${p.source}${p.licence}</p></div></div>${p.next}</footer>`
  },
})
