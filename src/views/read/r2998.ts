// SCP-2998 to read: a film with no picture. The screen is grain from the first line to the last and the story is all in the
// subtitles, so whoever reads does what the prisoner did: follows a plot on top of noise. What is seen never confirms what is read.
// Each voice has its colour, as in subtitles for the deaf: D-398398 is the yellow one. The numbers in data-f are the facts of
// folhas/2998.md, and the photo test counts them. The versions are the file's own; that they come as subtitles is ours.
// Cut whole, and not to be softened back in: how the creature suffers, the family, the prisoners' fits, what three of the captured did,
// every killing order. Not before the last version: that it may be only noise, and the vitamin. Never said: whether he was ill, lied or
// existed, whether the plan worked, or that he was one of the eight.
import './r2998.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { bars, grain, pirate } from './r2998-noise'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
type Who = 'me' | 'doc' | 'maria' | 'boy' | 'whit' | 'shell' | 'pray' | 'david' | 'narr'
const TAG: Partial<Record<Who, Text>> = {
  doc: x('[document]', '[documento]'), boy: x('[D-099238]', '[D-099238]'), whit: x('- [Whitman]', '- [Whitman]'),
  shell: x('- [the captive]', '- [quem foi pego]'), pray: x('[prayer]', '[reza]'), david: x('- [David]', '- [David]'), narr: x('[a narrator]', '[um narrador]'),
}
interface Cap { w: Who; f?: string; t: Text; tag?: Text }
interface Shot { h?: Text; art?: () => string; cls?: string; c: Cap[] }
const cap = (w: Who, f: string, t: Text, tag?: Text): Cap => ({ w, f, t, tag })
const MARIA = x('- [Maria]', '- [Maria]')
const HEAD = x('[Maria Jones, head of the archives]', '[Maria Jones, chefe dos arquivos]')

const SHOTS: Shot[] = [
  { c: [cap('maria', '1', x('This file carries a danger that we have not managed to erase. Before the right version, you will go through the false ones, in order. Sorry for the trouble.', 'Este documento tem um perigo que não conseguimos apagar. Antes da versão certa, você vai passar pelas falsas, em ordem. Desculpe o incômodo.'), HEAD)] },

  { h: x('First version', 'Primeira versão'), c: [cap('doc', '2 5', x('The signal is always at the same frequency, 2485 MHz, and seems to be in every known place in the solar system. They took it for harmless static. In 2011 they managed to decode it.', 'O sinal fica sempre na mesma frequência, 2485 MHz, e parece estar em todo lugar conhecido do sistema solar. Achavam que era chiado sem perigo. Em 2011, conseguiram decodificar.'))] },
  { c: [cap('me', '6 7', x('Inside there was a video, with sound: a dark room and an unknown creature, shaped a little like a person. There is somebody there, and it looks as if it hurts a lot. Nobody else can be seen in the room.', 'Dentro havia um vídeo, com som: uma sala escura e uma criatura desconhecida, de forma parecida com a de gente. Tem alguém lá, e parece que dói muito. Não se vê mais ninguém na sala.'))] },
  { c: [cap('doc', '3 4', x('So that nobody outside picks it up, the Foundation changed factory standards all over the world, watches the internet, radio and newspapers, and hides a listening device in every probe and spacecraft.', 'Para ninguém de fora captar o sinal, a Fundação mudou as normas de fábrica no mundo todo, vigia internet, rádio e jornais e esconde uma escuta em toda sonda e nave.'))] },
  { c: [cap('doc', '8', x('Part of the signal still looks like noise. The researchers think there is more in there.', 'Parte do sinal ainda parece ruído. Os pesquisadores acham que há mais coisa ali.'))] },

  { h: x('Second version', 'Segunda versão'), c: [cap('doc', '9 10', x('The class goes from Safe to Euclid. Two prisoners exposed to the signal felt, as an emotion, what no machine picks up.', 'A classe passa de Safe para Euclid. Dois presos expostos ao sinal sentiram, como emoção, o que nenhuma máquina pega.'))] },

  { h: x('Third version', 'Terceira versão'), c: [cap('doc', '11', x('The signal seems to come out of points about three metres apart, everywhere, perhaps in the whole universe.', 'O sinal parece sair de pontos a uns três metros um do outro, em toda parte, talvez no universo inteiro.'))] },
  { c: [cap('doc', '12', x('Only people with a rare bundle of nerves in the brain notice the hidden part. They call it Rosetta, because the person “translates” the signal.', 'Só percebe a parte escondida quem tem um feixe raro de nervos no cérebro. Chamam de Rosetta, porque a pessoa “traduz” o sinal.'))] },
  { c: [cap('boy', '13 15 19', x('I was sweeping the room of a researcher who was watching television. I got dizzy, like someone with a fever, and everything around me was huge. They say I said things that were not mine.', 'Eu varria a sala de um pesquisador que via televisão. Fiquei tonto, como quem tem febre, e tudo em volta ficou enorme. Dizem que falei coisas que não eram minhas.'))] },
  { c: [cap('boy', '16', x('[slurred, without noticing] Glory to Adidal, all of it. Glory to Adidal.', '[com a voz arrastada, sem perceber] Glória a Adidal, toda ela. Glória a Adidal.'))] },
  { c: [cap('boy', '17', x('I felt something immense looking at the universe, the way you look at the plants on your windowsill: you have a hand in their growing, and they are so small. And I felt like a child who does something cute and sees his father smile.', 'Senti uma coisa imensa olhando o universo, como quem olha as plantas da janela: tem parte no crescimento delas, e elas são tão pequenas. E eu era a criança que faz gracinha e vê o pai sorrir.'))] },
  { c: [cap('boy', '18', x('[slurred again] The creature was called Ruhar, before the crime it committed.', '[a voz arrastada de novo] A criatura se chamava Ruhar, antes do crime que cometeu.'))] },
  { c: [cap('me', '20', x('Now it is me, D-398398. They took me in a group of ten to watch television. It was like getting drunk all at once.', 'Agora sou eu, o D-398398. Me levaram num grupo de dez para ver televisão. Foi como ficar bêbado de uma vez só.'))] },
  { art: pirate, c: [cap('me', '21', x('For me it was a 3D film in a language I don’t speak, with smell and taste. The others were watching the pirate copy: the screen filmed, and then filmed again with a phone. I think only I could see the subtitles.', 'Para mim era um filme 3D numa língua que eu não falo, com cheiro e gosto. Os outros viam a cópia pirata: a tela filmada, e depois filmada de novo com o celular. Acho que só eu via a legenda.'))] },
  { c: [cap('me', '22 23', x('The plot. There was a powerful one, a kind of Al Capone, the crime boss. Another wanted to prove he was bigger. He challenged the boss, and went too far.', 'O enredo. Havia um poderoso, um tipo de Al Capone, o chefão do crime. Outro quis provar que era maior. Desafiou o chefão, e foi longe demais.'))] },
  { c: [cap('me', '24', x('The punishment does not end, and it is shown everywhere, as a message.', 'O castigo não acaba, e passa em todo canto, como recado.'))] },
  { c: [cap('me', '16', x('They asked if the boss was called Adidal. My mouth started praising him by itself.', 'Perguntaram se o chefão se chamava Adidal. Minha boca começou a dar louvor sozinha.'))] },
  { c: [cap('me', '26 14', x('I don’t think it lets go of you once you have seen it. After that, they had me watch it again, every day.', 'Acho que quem viu não se livra mais. Depois, me puseram para ver de novo, todo dia.'))] },

  { h: x('Fourth version', 'Quarta versão'), c: [cap('me', '27', x('[silence]', '[silêncio]'))] },
  { c: [cap('doc', '27 28', x('11 September 2014. The creature goes quiet for too long. The eight prisoners watching the signal fell at the same time. Soon after, the signal stops. In 2016 the case is declared closed.', '11 de setembro de 2014. A criatura fica quieta por tempo demais. Os oito presos que viam o sinal caíram ao mesmo tempo. Pouco depois, o sinal para. Em 2016, dão o caso por encerrado.'))] },
  { c: [cap('doc', '29', x('On the way to the hospital, the eight pretend to be unconscious, overpower the escort and escape, well in step. They had never been allowed to talk to each other.', 'A caminho do hospital, os oito fingem desmaio, vencem a escolta e fogem, combinados. Nunca tinham podido conversar.'))] },

  { h: x('Fifth version', 'Quinta versão'), c: [cap('doc', '30', x('12 December 2016. Something arrives from space and stops at a point on the Moon’s orbit: 512 spheres tied to an axis.', '12 de dezembro de 2016. Uma coisa chega do espaço e para num ponto da órbita da Lua: 512 esferas presas a um eixo.'))] },
  { c: [cap('doc', '31 33', x('It transmits over radio, TV, wi-fi, mobile phones and GPS. Those who listen begin to obey: thousands of people. The Foundation starts to hunt them.', 'Ela transmite por rádio, TV, wi-fi, celular e GPS. Quem escuta passa a obedecer: milhares de pessoas. A Fundação passa a caçar quem escutou.'))] },
  { c: [cap('doc', '32 34', x('Under study is Operation Blackout, a more complete way to block the signals. The details are locked. Lower staff get documents made so that they think they know everything.', 'Estudam a Operação Blackout, o Apagão, uma forma mais completa de barrar os sinais. Os detalhes são trancados. Os de baixo recebem documentos feitos para acharem que sabem tudo.'))] },
  { c: [cap('doc', '35 36', x('They caught five. Only one got to speak. Barbara Whitman asks the questions.', 'Pegaram cinco. Só um chegou a falar. Barbara Whitman faz as perguntas.'))] },
  { cls: 'is-two', c: [cap('whit', '36', x('What is your name?', 'Qual é o seu nome?')), cap('shell', '36', x('Name, no. Shell of body. We, no name. Planet of Adidal. Sun of Adidal. You, of Adidal.', 'Nome, não. Casca de corpo. Nós, sem nome. Planeta de Adidal. Sol de Adidal. Você, de Adidal.'))] },
  { cls: 'is-two', c: [cap('whit', '37', x('Why are you here?', 'Por que vocês estão aqui?')), cap('shell', '37', x('Look for Ruhar. Ruhar ran. Ruhar became idea. Idea is inside one from here.', 'Buscar Ruhar. Ruhar fugiu. Ruhar virou ideia. Ideia está dentro de um daqui.'))] },
  { c: [cap('shell', '38', x('You in the way, we forget. All forget. Until you never were.', 'Você no caminho, nós esquece. Todos esquece. Até você nunca ter sido.'))] },

  { h: x('Sixth version', 'Sexta versão'), c: [cap('doc', '41', x('Years later, the document belongs to a church, the True Foundation, with chaplains and crusaders. The Foundation’s old motto has become a prayer.', 'Anos depois, o documento está com uma igreja, a Fundação Verdadeira, de capelães e cruzados. O antigo lema da Fundação virou reza.'))] },
  { c: [cap('pray', '41 42 43', x('Secure us, contain us, protect us all. The enemy is the one who came from outside, in a hard black shell that no tool of ours can pierce. The enemy is the one who was taken. The enemy is the one left from the old Foundation who does not pray with us.', 'Guardai-nos, segurai-nos, protegei-nos a todos. Inimigo é quem veio de fora, de casca preta e dura, que nenhuma ferramenta nossa fura. Inimigo é quem foi levado. Inimigo é quem sobrou da antiga Fundação e não reza conosco.'))] },
  { c: [cap('pray', '45 46', x('Whoever fails is punished. Of those outside North America, there has been no news since the Darkening.', 'Quem erra é castigado. De quem está fora da América do Norte, não há notícia desde o Escurecimento.'))] },
  { c: [cap('pray', '47', x('On the list of heretics: Maria Jones and David Rosen, who tampered with the records.', 'Na lista dos hereges: Maria Jones e David Rosen, que mexeram nos registros.')), cap('me', '47', x('Maria Jones. The one from the notice.', 'Maria Jones. A do aviso.'))] },

  { h: x('Seventh version', 'Sétima versão'), cls: 'is-mixed', c: [cap('me', '48', x('The same prayer, with its letters shuffled. In the footnotes, two people are talking. It is one of the last channels that work.', 'A mesma reza, com as letras trocadas. Nas notas de rodapé, duas pessoas conversam. É um dos últimos canais que funcionam.'))] },
  { c: [cap('maria', '48', x('This is Maria Jones. If anyone can read this, answer with a note. Please.', 'Aqui é Maria Jones. Se alguém consegue ler isto, responda com uma nota. Por favor.'), MARIA)] },
  { c: [cap('david', '49', x('Maria? You’re alive? It’s David Rosen. I’m hiding in the basement of Site 62C, a Foundation base in the Sonoran Desert. I have food for about two years.', 'Maria? Você está viva? É o David Rosen. Estou escondido no porão do Sítio 62C, uma base da Fundação no deserto de Sonora. Tenho comida para uns dois anos.'))] },
  { c: [cap('maria', '50 51', x('I’m in California, on the move, about twenty of us. The Blackout happened. The Lox, the invaders, landed on Earth, and Site 19 fell. Our network came apart. The church was destroyed last month, and I’m using what is left of its network.', 'Ando pela Califórnia, com umas vinte pessoas. O Blackout aconteceu. Os Lox, os invasores, desceram à Terra, e o Sítio 19 caiu. Nossa rede se desfez. A igreja foi destruída no mês passado, e uso o que sobrou da rede dela.'), MARIA)] },
  { c: [cap('david', '52', x('The Lox took this place too. The anomaly here is looked after by controlled humans, with a single Lox as boss, and they follow our protocol to the letter.', 'Os Lox tomaram isto aqui também. Quem cuida da anomalia são humanos dominados, com um Lox só de chefe, e seguem o nosso protocolo direitinho.'))] },
  { c: [cap('david', '52 53', x('682, one of the worst we had, is no longer on Earth. I think they adopted a whole planet of anomalies by accident. I find that pretty funny.', 'O 682, um dos piores que a gente tinha, já não está na Terra. Acho que adotaram sem querer um planeta cheio de anomalias. Eu acho graça.'))] },
  { cls: 'is-two', c: [cap('david', '54', x('And their fugitive, what happened to him?', 'E o fugitivo deles, o que houve com ele?')), cap('maria', '54', x('Ruhar died. The eight who escaped, we hunted down ourselves, and in three days there were none left. There was no way to negotiate.', 'Ruhar morreu. Os oito que fugiram, nós mesmos caçamos, e em três dias não sobrou nenhum. Não havia como negociar.'), MARIA)] },
  { c: [cap('maria', '55', x('Open a secret file with my password. Look for the sentence about round pegs in square holes.', 'Abra um arquivo secreto com a minha senha. Procure a frase sobre pinos redondos em buracos quadrados.'), MARIA)] },
  { c: [cap('maria', '56', x('The plan was never more than theory: take SCP-055, kept near you, to the other anomaly. The two were put together there for a reason. Fit the peg in the hole.', 'O plano nunca passou de teoria: levar o SCP-055, guardado aí perto, até a outra anomalia. As duas foram postas juntas por um motivo. Encaixe o pino no buraco.'), MARIA)] },
  { cls: 'is-two', c: [cap('maria', '57', x('I wouldn’t ask if there were another way. I don’t even know if this one works.', 'Eu não pediria se houvesse outro jeito. Nem sei se este serve.'), MARIA), cap('david', '57', x('I’ve got the weapons from the basement. I’m going.', 'Peguei as armas do porão. Eu vou.'))] },
  { cls: 'is-two', c: [cap('maria', '58', x('Good luck, David. Go save the world.', 'Boa sorte, David. Vá salvar o mundo.'), MARIA), cap('david', '58', x('Thank you. See you, wherever that is.', 'Obrigado. A gente se vê, seja onde for.'))] },

  { h: x('Eighth version', 'Oitava versão'), cls: 'is-black', art: bars, c: [] },
  { c: [cap('me', '59', x('[static] The same page, all covered in black, with the same 23 notes, covered too. No explanation.', '[chiado] A mesma página, toda coberta de preto, com as mesmas 23 notas, cobertas também. Sem explicação.'))] },

  { h: x('Ninth version', 'Nona versão'), c: [cap('narr', '60', x('The odd happens every day. We decide we are done with the past, and it still has business with us.', 'O estranho acontece todo dia. A gente decide que acabou com o passado, e ele ainda tem assunto com a gente.'))] },

  { h: x('Last version', 'Última versão'), c: [cap('maria', '61', x('Thank you for your patience. This is the final version, and the only correct one.', 'Obrigada pela paciência. Esta é a versão final, e a única correta.'), HEAD)] },
  { c: [cap('doc', '62', x('Static, and it is everywhere. There may be something in it, but to this day there is no way to make anything out.', 'Um chiado, e está em todo lugar. Pode haver algo nele, mas até hoje não há como entender nada.'))] },
  { c: [cap('doc', '63', x('Some people exposed to it become suspicious and anxious, and a vitamin in their brain drops: thiamine. That would explain why they forget, make up memories and see things that are more and more vivid.', 'Algumas pessoas expostas a ele ficam desconfiadas e ansiosas, e cai no cérebro delas uma vitamina, a tiamina. Isso explicaria por que esquecem, inventam lembranças e veem coisas cada vez mais vívidas.'))] },
  { c: [cap('doc', '64 66', x('With the vitamin back, it goes away, and so far it has left no permanent harm. The false versions are still there, for authorised researchers.', 'Com a vitamina de volta, passa, e até agora não deixou dano permanente. As versões falsas continuam lá, para pesquisadores autorizados.'))] },
  { c: [cap('me', '62 63', x('[static] The last version says that, as far as anyone knows, it is only noise, and that those who see more are short of a vitamin. I am not in it.', '[chiado] A última versão diz que, até onde se sabe, é só ruído, e que falta uma vitamina em quem vê mais. Eu não apareço nela.'))] },
]
const OPEN = x('[static] I am the only one reading this down here.', '[chiado] Só eu estou lendo isto aqui embaixo.')
const WHAT = x('It is a radio signal that is everywhere, in your room too. The others look at the screen and see static and a shape.', 'É um sinal de rádio que está em todo lugar, no seu quarto também. Os outros olham para a tela e veem chiado e um vulto.')
const HISS = x('[static]', '[chiado]')
const SOON = x('Within the next three months, they expect to get much further in reading the signal.', 'Nos próximos três meses, eles esperam avançar bastante na leitura do sinal.')
const NAME = x('Anomalous Transmission, 2485 MHz', 'Transmissão Anômala, 2485 MHz')
const MIXED = x('the emeny is the one who cmae form otuside', 'inmiigo é qeum vieo de froa')

export const view = () => readPage({
  id: '2998',
  name: x('Anomalous Transmission, 2485 MHz', 'Transmissão Anômala, 2485 MHz'),
  hook: x('A radio signal that is everywhere, and a prisoner who reads subtitles on top of the static. Go down the page with him, version by version.', 'Um sinal de rádio que está em todo lugar, e um preso que lê legendas em cima do chiado. Desça a página com ele, versão por versão.'),
  author: 'Eskobar',
  acs: {
    contain: 'safe', origin: 'ours',
    why: {
      disrupt: x('The signal seems to be everywhere, on Earth and off it. What is kept under control is the equipment that could turn it into sound or picture.', 'O sinal parece estar em todo lugar, na Terra e fora dela. O que fica sob controle são os aparelhos que o transformariam em som ou imagem.'),
      risk: x('Some people become very anxious and see what is not there. With the vitamin it passes, and so far it has left no permanent harm.', 'Algumas pessoas ficam muito ansiosas e veem o que não está lá. Com a vitamina passa, e até agora não deixou dano permanente.'),
    },
  },
  ours: x('That D-398398 loves films, that he knows the other versions and that they come as subtitles are SCPVerse’s creation, and so are the colours of the voices. The versions, the names and what each one says come from the file, in our words.', 'O gosto de D-398398 por cinema, ele conhecer as outras versões e elas virem como legenda são criação do SCPVerse, e as cores das vozes também. As versões, os nomes e o que cada um diz vêm da ficha, com as nossas palavras.'),
  left: [
    x('The two whole interviews, with the questions of agent Nissentra. They are much harder to read than here.', 'As duas entrevistas inteiras, com as perguntas do agente Nissentra. São bem mais pesadas do que aqui.'),
    x('The class each false version gives: Euclid, Neutralized, Keter and, in the hands of the church, Nehemoth.', 'A classe que cada versão falsa dá: Euclid, Neutralized, Keter e, nas mãos da igreja, Nehemoth.'),
    x('The rules of the church, all of them, first readable and then with the letters shuffled.', 'As regras da igreja, todas, primeiro legíveis e depois com as letras trocadas.'),
    x('The titles of four documents that nobody without permission can open.', 'Os títulos de quatro documentos que só abre quem tem permissão.'),
  ],
  kin: [
    { id: '055', name: x('[unknown]', '[desconhecido]'), why: x('The peg in Maria and David’s plan.', 'O pino do plano de Maria e David.') },
    { id: '579', name: x('[DATA EXPUNGED]', '[DADOS EXPURGADOS]'), why: x('Its own file puts it at Site 62C, where David is hiding. Whether it is the other anomaly of the plan is our guess.', 'A ficha dele o põe no Sítio 62C, onde David se esconde. Se é a outra anomalia do plano, é palpite nosso.') },
    { id: '140', name: x('An Incomplete Chronicle', 'Um Registro Incompleto'), why: x('A book whose text changes when ink touches it.', 'Um livro cujo texto muda quando encosta em tinta.') },
  ],
  next: { id: '055', name: x('[unknown]', '[desconhecido]'), why: x('The one Maria sent David to fetch.', 'O que Maria mandou David buscar.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L]).replace(/\[[^\]]+\]/g, (m) => `<i>${m}</i>`)
    let last = ''
    const line = (c: Cap) => {
      const tag = c.tag ?? TAG[c.w]
      const name = tag && (last !== c.w || tag[L].startsWith('-')) ? `${t(tag)} ` : ''
      last = c.w
      return `<p class="is-${c.w}" data-f="${c.f}">${name}${t(c.t)}</p>`
    }
    const shot = (s: Shot) => `<section class="c-shot${s.cls ? ` ${s.cls}` : ''}">
      <div class="c-pic">${s.h ? `<h2>${t(s.h)}</h2>` : ''}${s.art ? s.art() : ''}${s.cls === 'is-mixed' ? `<p class="c-mix" aria-hidden="true">${t(MIXED)}</p>` : ''}</div>
      <div class="c-band">${s.c.map(line).join('')}</div></section>`
    return `<div class="c-film"><div class="c-grain" aria-hidden="true"><i></i><i></i></div>
      <section class="c-shot is-first"><div class="c-pic"><h1><span>SCP-2998</span> ${t(NAME)}</h1></div>
        <div class="c-band"><p class="is-me">${t(OPEN)}</p><p class="is-me c-what" data-f="2">${t(WHAT)}</p></div></section>
      ${SHOTS.map(shot).join('')}
      <section class="c-shot is-last"><div class="c-pic"></div><div class="c-band"><p class="is-me">${t(HISS)}</p><p class="c-soon" data-f="65">${t(SOON)}</p></div></section>
      <footer class="c-roll">${p.bar}${p.left}<div class="c-cred"><p>${p.credit}</p><p>${p.ours}</p><p class="c-li">${p.source}${p.licence}</p></div>${p.next}</footer>
    </div>`
  },
  mount: ({ root }) => {
    root.querySelector<HTMLElement>('.c-film')?.style.setProperty('--grain', grain())
  },
  // the hiss, very low, and it does not stop at "[silence]": what is heard does not confirm what is read either
  scene: (c, out, noise) => {
    const n = noise()
    const f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 2485
    f.Q.value = 0.5
    const v = c.createGain()
    v.gain.value = 0.035
    n.connect(f).connect(v).connect(out)
    return { nodes: [n] }
  },
})
