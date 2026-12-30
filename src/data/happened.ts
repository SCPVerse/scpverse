// C3: the words of "What happened here?", for the files that stop without explaining. Three parts that never mix:
//   file     only what can be read in the article
//   author   only what the author wrote outside it, or a plain "we found nothing"
//   readers  always told as a theory, two at most, and the two when they disagree
// Everything in our own words. Each claim was read in its source and checked a second time by somebody who had not seen the first
// reading (29/12/2026); what the second did not confirm stayed out. 120 to 180 words for each language.
import type { Text } from '../ui/scp-page'

export interface Part { t: Text[]; from: { name: Text; url: string }[] }
const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const WIKI = 'https://scp-wiki.wikidot.com/', REDDIT = 'https://www.reddit.com/r/'
const file = (n: string) => [{ name: x(`SCP-${n} on the SCP Wiki`, `SCP-${n} na SCP Wiki`), url: `${WIKI}scp-${n}` }]
const talk = (n: string, at: string) => ({ name: x('Discussion on the SCP Wiki', 'Discussão na SCP Wiki'), url: `${WIKI}forum/${at}/scp-${n}` })
const known = (at: string) => ({ name: x('Explanation on r/SCPDeclassified', 'Explicação no r/SCPDeclassified'), url: `${REDDIT}SCPDeclassified/comments/${at}/` })
const chat = (at: string) => ({ name: x('Conversation on r/SCP', 'Conversa no r/SCP'), url: `${REDDIT}SCP/comments/${at}/` })

export const HAPPENED: Record<string, { file: Part; author: Part; readers: Part }> = {
  '5000': {
    file: {
      t: [x(
        'After a secret vote, the Foundation set out to end mankind. The file does not say why. Pietro Wilson carried a briefcase to SCP-579 and jumped down with it. In his last entry he understands something, and does not say what. The suit turned up in SCP-579’s chamber, with a body identical to Pietro’s inside. But Pietro Wilson is alive, works for the Foundation and remembers none of this.',
        'Depois de uma votação secreta, a Fundação decidiu acabar com a humanidade. A ficha não diz por quê. Pietro Wilson levou uma maleta até o SCP-579 e pulou com ela. Na última anotação ele entende alguma coisa, e não diz o quê. O traje apareceu na câmara do SCP-579, com um corpo idêntico ao de Pietro dentro. Só que Pietro Wilson está vivo, trabalha na Fundação e não se lembra de nada disso.')],
      from: file('5000'),
    },
    author: {
      t: [x(
        'Tanhony wrote that the whole world was reset at the end, except for the Pietro at the centre of it. That is where the body in the suit comes from. They also said that most of the first explanation below is right.',
        'Tanhony escreveu que o mundo inteiro foi reiniciado no fim, menos o Pietro que estava no centro de tudo. É de lá que vem o corpo no traje. Disse também que a maior parte da primeira explicação abaixo está certa.')],
      from: [{ name: x('Tanhony answers readers on r/SCP', 'Tanhony responde a leitores no r/SCP'), url: `${REDDIT}SCP/comments/gvxqx6/hi_im_tanhony_i_wrote_scp5000_scp993_and_around/` }],
    },
    readers: {
      t: [
        x('One theory: the Foundation found something living in the mind that all people share, and pain comes from it. Ending mankind seemed kinder than leaving it to that thing. The thing led Pietro to SCP-579, and the reset saved it too.',
          'Uma teoria: a Fundação achou uma coisa que vive na mente que todas as pessoas dividem, e a dor vem dela. Acabar com a humanidade pareceu mais piedoso do que deixá-la para essa coisa. Foi ela que levou Pietro ao SCP-579, e o reinício a salvou também.'),
        x('On Pietro’s last words, another reader’s guess is that he finally saw why, without feeling that he had made a mistake.',
          'Sobre as últimas palavras de Pietro, o palpite de outro leitor é que ele enfim viu o porquê, sem achar que tinha errado.'),
      ],
      from: [known('f83ylx/scp5000_why'), chat('1gocqus/what_are_your_guys_major_questions_or_theories')],
    },
  },
  '3002': {
    file: {
      t: [x(
        'Lily Veselka lives in memories, and each memory that is told passes her on. By the last version the Foundation believes she is in 78% of people, and finds her in some of its own chiefs. The last proposal is to restart. The vote is one to one, and the space for what came next is blank. The file does not say who cast those two votes, or whether she won.',
        'Lily Veselka vive nas lembranças, e cada lembrança contada passa Lily adiante. Na última versão, a Fundação acredita que ela já está em 78% das pessoas, e a encontra em alguns dos próprios chefes. A última proposta é recomeçar. Dá um a um, e o espaço do que veio depois está em branco. A ficha não diz de quem são esses dois votos, nem se ela venceu.')],
      from: file('3002'),
    },
    author: {
      t: [x(
        'MayD wrote that Lily was waking up, learning what she could do and trying to find out what had happened to her. Project Veselka, made to find who had her, was what infected them. A reader wondered whether the infected chiefs got rid of the others, or the other way round. MayD answered that the doubt was intended.',
        'MayD escreveu que Lily estava acordando, descobrindo o que podia fazer e tentando saber o que tinha acontecido com ela. O Projeto Veselka, feito para achar quem a tinha, era o que contaminava as pessoas. Um leitor ficou em dúvida se os chefes contaminados se livraram dos outros ou se foi o contrário. MayD respondeu que a dúvida era a intenção.')],
      from: [talk('3002', 't-2179866')],
    },
    readers: {
      t: [
        x('One theory: she won, and has the minds of the whole Foundation, council included.', 'Uma teoria: ela venceu e tem a mente da Fundação inteira, com o conselho junto.'),
        x('Another theory: the head of the council calls people infected to hide a part in Project Lethe, which made the world forget.', 'Outra teoria: quem chefia o conselho chama pessoas de contaminadas para esconder sua parte no Projeto Lethe, que fazia o mundo esquecer.'),
      ],
      from: [chat('1qzjhbr/please_can_someone_help_me_understand_scp3002_im')],
    },
  },
  '2998': {
    file: {
      t: [x(
        'The file says its first versions are false, and makes you read them. In them, beings from space take the Earth, and Maria Jones sends David Rosen to carry SCP-055 to another anomaly, at Site 62C. Then come a page all in black, three loose sentences and the last version, which calls itself the only right one. In it the signal is static, and those who see things in it get well with a vitamin. The file does not say whether the plan worked.',
        'A ficha diz que as primeiras versões são falsas, e faz você ler todas. Nelas, seres do espaço tomam a Terra, e Maria Jones manda David Rosen levar o SCP-055 até outra anomalia, no Sítio 62C. Depois vêm uma página toda preta, três frases soltas e a última versão, que se diz a única certa. Nela o sinal é chiado, e quem vê coisas nele melhora com uma vitamina. A ficha não diz se o plano deu certo.')],
      from: file('2998'),
    },
    author: {
      t: [x(
        'Joking about a version that came out broken, Eskobar wrote that everything between the sixth and the ninth is what happens when somebody breaks the universe on purpose, using SCPs. A reader asked how they got to SCP-579, and Eskobar told them to look at which site Rosen is hiding in.',
        'Brincando com uma versão que saiu com defeito, Eskobar escreveu que tudo entre a sexta e a nona é o que acontece quando alguém quebra o universo de propósito, usando SCPs. Um leitor perguntou como chegaram ao SCP-579, e Eskobar mandou reparar em qual sítio Rosen está escondido.')],
      from: [talk('2998', 't-732248')],
    },
    readers: {
      t: [
        x('One theory: the invasion was real. SCP-055 and SCP-579 together restarted the universe, and the last version belongs to the new one.', 'Uma teoria: a invasão aconteceu. O SCP-055 e o SCP-579 juntos reiniciaram o universo, e a última versão já é do novo.'),
        x('Another reader asks whether it happened at all, or was a delusion caused by the signal.', 'Outro leitor pergunta se ela chegou a acontecer ou se foi um delírio causado pelo sinal.'),
      ],
      from: [known('6cgk7f/scp2998_anomalous_transmission_2485_hz'), chat('50nh61/how_much_of_scp2998_actually_happened')],
    },
  },
  '7179': {
    file: {
      t: [x(
        'As far as the Foundation knows, everyone who dies goes to an island like this one. Nobody dies there, and there is no way out. Paul Hiddleston cooks, covers the island with houses, tears them all down and starts again. After a trillion years he stops moving, because nothing is new to him any more. The last line says that one second of eternity has passed. The file does not say whether he is still thinking.',
        'Até onde a Fundação sabe, todo mundo que morre vai para uma ilha como esta. Lá ninguém morre, e não há saída. Paul Hiddleston cozinha, cobre a ilha de casas, derruba todas e recomeça. Depois de um trilhão de anos ele para de se mexer, porque nada mais é novo para ele. A última linha diz que passou um segundo da eternidade. A ficha não diz se ele ainda pensa.')],
      from: file('7179'),
    },
    author: {
      t: [x(
        'Calibold wrote that hell can be seen as a place where nothing moves forward any more. The island looks like paradise, but what it can offer runs out, and the time left never does.',
        'Calibold escreveu que dá para ver o inferno como um lugar onde nada mais avança. A ilha parece o paraíso, mas o que ela pode oferecer acaba, e o tempo que falta nunca acaba.')],
      from: [talk('7179', 't-15275549')],
    },
    readers: {
      t: [
        x('One reader thinks a person would get used to it: forget the old life, live in the moment and be calm.', 'Um leitor acha que a pessoa se acostumaria: esqueceria a vida antiga, viveria o momento e ficaria em paz.'),
        x('Another answers that the calm could come, but could not last for ever. In endless time, chance would break it one day.', 'Outro responde que a paz até viria, mas não duraria para sempre. Num tempo sem fim, um dia o acaso acabaria com ela.'),
      ],
      from: [chat('1r8dwyo/regarding_scp7179_e_is_for_eternity')],
    },
  },
  '2935': {
    file: {
      t: [x(
        'In the world across the cave, all life ended at the same moment, on April 20th, 2016. In a recording, somebody from that world’s Site-81 says they were sent into a cave and saw a dead world. They came home, and theirs was dead too. They think something may have followed them out, or that they are Death. Our team never comes back. Agent Keller asks for the cave to be sealed with them inside, and a nuclear blast follows at Site-19. No cause is given.',
        'No mundo do outro lado da caverna, toda a vida acabou no mesmo instante, em 20 de abril de 2016. Numa gravação, uma pessoa do Site-81 de lá conta que foi mandada a uma caverna e viu um mundo morto. Voltou para casa, e o seu estava morto também. Acha que algo pode ter saído de lá atrás dela, ou que ela mesma é a Morte. A nossa equipe não volta. O agente Keller pede que fechem a caverna com eles dentro, e há uma explosão nuclear no Site-19. A causa não é dita.')],
      from: file('2935'),
    },
    author: {
      t: [x(
        'We found no explanation of the ending by djkaktus. In a note at the top of the file, they say that readers leave it with a lot of questions.',
        'Não achamos nenhuma explicação do final dada por djkaktus. Numa nota no alto da ficha, diz que os leitores saem dela com muitas perguntas.')],
      from: [{ name: x('The note at the top of SCP-2935', 'A nota no alto da SCP-2935'), url: `${WIKI}scp-2935` }],
    },
    readers: {
      t: [
        x('One theory has three worlds. The first was already dead. In the second, Keller went in, came home, and everything there died. Ours is the third, and our Keller set off the bomb so that nothing alive would come back.', 'Uma teoria tem três mundos. O primeiro já estava morto. No segundo, Keller entrou lá, voltou para casa, e tudo morreu. O nosso é o terceiro, e o nosso Keller explodiu a bomba para que nada vivo voltasse.'),
        x('Another reader sees a time loop, with our Keller’s own voice in the recording.', 'Outro leitor vê uma volta no tempo, com a voz do nosso próprio Keller na gravação.'),
      ],
      from: [known('6pbjff/scp2935_o_death'), talk('2935', 't-1762748')],
    },
  },
  // read on 30/12/2026: the article and its discussion by us, the author on Reddit twice, the second time without knowing the first
}
