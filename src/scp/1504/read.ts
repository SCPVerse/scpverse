// SCP-1504 to read: a dull printed form. What the staff believed is filled in large; what he really says is printed in the places
// the eye skips, the line under a box and the foot of a sheet, from the first screen on. The page never points at it.
// Before the last sheet his small lines only repeat facts 46, 48 and 51 of folhas/1504.md. The last sheet is the interview again,
// in the same boxes, with the sizes swapped: he is large and Dr. Loyd is small. LOYD is one list for both, so his words are the same.
// Left out on purpose (part 9 of the sheet): what he threatens, what he wants for himself, who set the warhead off. No hint of them.
import './style.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { behind, body as outline, cell, him, locks, smudge } from './art'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

const LOYD = {
  name: x('What is your name?', 'Qual é o seu nome?'),
  year: x('All right. And what year were you born?', 'Certo. E em que ano você nasceu?'),
  day: x('Thank you for the year. Do you know the exact date?', 'Obrigado pelo ano. Você sabe a data exata?'),
  nose: x('Oh, excuse me. My nose is bleeding.', 'Ah, com licença. Meu nariz está sangrando.'),
  odd: x('Sorry about that. How strange. I don’t get nosebleeds for no reason.', 'Desculpe. Que estranho. Meu nariz não é de sangrar à toa.'),
  why: x('Maybe. Do you know why nothing can hurt you?', 'Talvez. Você sabe por que nada consegue ferir você?'),
  end: x('That’s fine. Thank you for your help with today’s interview. You can go back to your room.', 'Tudo bem. Obrigado pela ajuda na entrevista de hoje. Pode voltar para o seu quarto.'),
}
const OUT = x('Dr. Loyd leaves the room and comes back a few minutes later.', 'O Dr. Loyd sai da sala e volta alguns minutos depois.')
/** What he says in the small print, before the last sheet. Facts 46, 48 and 51 and nothing else. */
const LOW = {
  name: x('I’m not going to tell you. You’ll only ignore me.', 'Não vou dizer. Você vai me ignorar.'),
  year: x('I didn’t give you a year.', 'Eu não dei ano nenhum.'),
  any: x('I could say anything. I could do anything.', 'Eu poderia dizer qualquer coisa. Eu poderia fazer qualquer coisa.'),
  ignore: x('You’ll only ignore me.', 'Você vai me ignorar.'),
  say: x('I could say anything.', 'Eu poderia dizer qualquer coisa.'),
}
/** The question printed beside each entry of Loyd's, and the box that is ticked. */
const EVENTS: [Text, Text][] = [
  [x('The automatic security began to have “hiccups”. One thing got loose here, another there.', 'A segurança automática começou a ter “soluços”. Uma coisa escapava aqui, outra ali.'), x('Did the staff find it strange?', 'Os funcionários estranharam?')],
  [x('Our Keter got out. It is another anomaly, one of the hardest to hold. Only about half of the staff noticed. The other half died. We managed to lock it up again.', 'Nosso Keter escapou. É outra anomalia, das mais difíceis de segurar. Só cerca de metade dos funcionários percebeu. A outra metade morreu. Conseguimos prender de novo.'), x('Did everyone notice?', 'Todos perceberam?')],
  [x('We asked for more people. Later, with little left in the stores, we asked for supplies. It was as if our Site did not exist.', 'Pedimos mais gente. Depois, com o estoque no fim, pedimos mantimentos. Era como se o nosso Sítio não existisse.'), x('Did an answer come?', 'Veio resposta?')],
  [x('More escapes, more deaths. I can’t explain why we let them go by like that.', 'Mais fugas, mais mortes. Não sei explicar por que deixamos passar assim.'), x('Did the staff ask why?', 'Os funcionários perguntaram por quê?')],
]

export const view = () => readPage({
  id: '1504',
  name: x('Joe Schmo', 'Joe Schmo'),
  hook: x('A man nothing can hurt. Everything else about him passed as normal.', 'Um homem que nada consegue ferir. Todo o resto passou por normal.'),
  author: 'MayD',
  acs: {
    contain: 'keter', origin: 'ours',
    why: {
      disrupt: x('He misled a whole Site, and even the calls for help sent from there went unanswered.', 'Confundiu um Sítio inteiro, e nem os pedidos de ajuda que saíram dali tiveram resposta.'),
      risk: x('They find everything he does normal, even when they come out of it hurt.', 'Acha normal tudo o que ele faz, mesmo quando sai machucado.'),
    },
  },
  ours: x('The form, its boxes and its questions, the photographs, and his small lines before the last sheet are SCPVerse’s creation. Those lines only bring forward what he says in the corrected interview.', 'O formulário, com os campos e as perguntas, as fotografias e as linhas miúdas dele antes da última folha são criação do SCPVerse. Essas linhas só adiantam o que ele diz na entrevista corrigida.'),
  left: [
    x('Numbers, dates and places under black ink, such as how many anomalies were destroyed and how many were recovered.', 'Números, datas e lugares cobertos de preto, como quantas anomalias foram destruídas e quantas foram recuperadas.'),
    x('What is asked of anyone who works at Area 114: a gift for parapsychology, or a mind that is hard to fool.', 'O que se pede a quem trabalha na Área 114: jeito para parapsicologia ou uma cabeça difícil de enganar.'),
  ],
  kin: [
    { id: '055', name: x('[unknown]', '[desconhecido]'), why: x('People meet it and cannot keep hold of what it is.', 'Quem encontra não consegue guardar o que ele é.') },
    { id: '426', name: x('I am a Toaster', 'Eu Sou uma Torradeira'), why: x('It changes the way people talk, and they do not notice.', 'Muda o jeito como as pessoas falam, e elas não percebem.') },
  ],
  next: { id: '073', name: x('“Cain”', '“Caim”'), why: x('Another man who is hard to hurt. With him, it is the attacker who ends up injured.', 'Outro homem difícil de ferir. Com ele, quem ataca é que sai machucado.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L]).replace(/\b(?:SCP|Eta)-\d+|\b\d[.,]\d+ m\b/g, (m) => `<span class="j-nb">${m}</span>`).replace(/Joe (something|alguma coisa)/, '<span class="j-nb">$&</span>')
    const lab = (k: Text) => `<p class="j-lab">${t(k)}</p>`
    const big = (k: Text, c = '') => `<p class="j-big ${c}">${t(k)}</p>`
    const mid = (k: Text) => `<p class="j-mid">${t(k)}</p>`
    const low = (k: Text, his = true) => `<p class="j-low"${his ? ' data-his' : ''}>${t(k)}</p>`
    const act = (k: Text) => `<p class="j-act">${t(k)}</p>`
    const box = (span: number, inner: string, c = '') => `<div class="j-box ${c}" style="--n:${span}">${inner}</div>`
    const head = (n: number, title: Text) => box(12, `<h2>${t(title)}</h2><p class="j-no">${L === 'en' ? 'Sheet' : 'Folha'} ${n}</p>`, 'is-head')
    /** Sheet 2: Loyd and the answer everybody heard, both large. */
    const heard = (n: number, span: number, q: Text, a = '', c = '') => box(span, `<p class="j-lab">${n}. Dr. Loyd</p><p class="j-q">${t(q)}</p>${a}`, c)
    /** Sheet 5: the same box. Loyd is the small line, and he is what fills it. */
    const real = (n: number, span: number, q: Text, a = '', c = '') => box(span, `<p class="j-low is-loyd"><span>${n}. Dr. Loyd</span> ${t(q)}</p>${a}`, c)
    const his = (k: Text, c = '') => `<p class="j-his ${c}">${t(k)}</p>`
    const tick = (q: Text) => `<div class="j-tick"><p class="j-lab">${t(q)}</p><p class="j-yn"><span><i></i>${L === 'en' ? 'Yes' : 'Sim'}</span> <span class="is-on"><i></i>${L === 'en' ? 'No' : 'Não'}<em class="sr-only"> ${L === 'en' ? '(ticked)' : '(marcado)'}</em></span></p></div>`
    const room = Array.from({ length: 20 }, (_, i) => (i === 13 ? him() : behind(i))).join('')

    return `<div class="j-form">
    <section class="j-sheet is-1">
      ${box(4, lab(x('Kind of record', 'Tipo de registro')) + mid(x('Anomalous object', 'Objeto anômalo')), 'is-k')}
      ${box(5, `${lab(x('Filed as', 'Arquivado como'))}<h1>Joe Schmo</h1>${low(x('An American way of saying “just some guy”.', 'Um jeito americano de dizer “um fulano qualquer”.'), false)}`, 'is-t')}
      ${box(3, lab(x('SCP number', 'Número de SCP')) + mid(x('None yet', 'Ainda não tem')), 'is-u')}
      ${box(2, `${lab(x('Photograph', 'Fotografia'))}<div class="j-photo" role="img" aria-label="${L === 'en' ? 'An ordinary man with short hair, facing the camera.' : 'Um homem comum de cabelo curto, de frente para a câmera.'}">${him()}</div>`, 'is-photo')}
      ${box(10, lab(x('Name', 'Nome')) + big(x('He does not remember. Joe something.', 'Ele não lembra. Joe alguma coisa.'), 'is-xl') + low(LOW.name), 'is-name')}
      ${box(6, lab(x('Description', 'Descrição')) + big(x('Nothing can hurt this man. Apart from that, nobody noticed anything strange.', 'Nada consegue ferir este homem. Fora isso, ninguém notou nada de estranho.')), 'is-what')}
      ${box(4, `${lab(x('Where he is', 'Onde ele está'))}<p class="j-big"><s>${t(x('In an ordinary cell for people.', 'Numa cela comum para gente.'))}</s><span class="sr-only"> ${L === 'en' ? '(crossed out)' : '(riscado)'}</span> ${t(x('Missing.', 'Desaparecido.'))}</p>`, 'is-where')}
      ${box(12, lab(x('Where this record was found', 'Onde este registro foi achado')) + mid(x('In a Site’s vault for precious documents. The number of the Site is blacked out, and so are the day and the place where the man was found.', 'No cofre de documentos preciosos de um Sítio. O número do Sítio está coberto de preto, e também o dia e o lugar em que o homem foi achado.')), 'is-from')}
    </section>

    <section class="j-sheet is-2">
      ${head(2, x('Interview about his past', 'Entrevista sobre o passado dele'))}
      ${heard(1, 6, LOYD.name, big(x('“I don’t remember. Joe… something.”', '“Não lembro. Joe… alguma coisa.”')))}
      ${heard(2, 6, LOYD.year, big(x('“1982.”', '“1982.”')))}
      ${heard(3, 7, LOYD.day, big(x('“No. I never knew when I was born.”', '“Não. Eu nunca soube quando nasci.”')) + low(LOW.year))}
      ${box(5, act(x('Dr. Loyd’s nose starts to bleed.', 'O nariz do Dr. Loyd começa a sangrar.')), 'is-act')}
      ${heard(4, 5, LOYD.nose, act(OUT))}
      ${heard(5, 7, LOYD.odd, big(x('“It’s all right. Maybe there’s a storm coming. They say a change in the air pressure can make your nose bleed.”', '“Tudo bem. Talvez venha uma tempestade. Dizem que a pressão do ar, quando muda, faz o nariz sangrar.”')))}
      ${heard(6, 12, LOYD.why, act(x('He is silent for a few seconds, and then he cries.', 'Ele fica quieto por alguns segundos e depois chora.')) + big(x('“I don’t really want to talk about it.”', '“Não quero muito falar disso.”')) + low(LOW.any))}
      ${heard(7, 12, LOYD.end)}
    </section>

    <section class="j-sheet is-3">
      ${head(3, x('Incidents at the Site, by hand', 'Ocorrências no Sítio, à mão'))}
      ${box(12, lab(x('Filled in by', 'Preenchido por')) + `<p class="j-hand">${t(x('Darryl Loyd, researcher. We did not know what this man could really do. I suppose he affects computers too.', 'Darryl Loyd, pesquisador. A gente não sabia o que este homem fazia de verdade. Acho que ele mexe com computador também.'))}</p>`)}
      ${EVENTS.map(([a, q]) => box(9, `<p class="j-hand">${t(a)}</p>`, 'is-ev') + box(3, tick(q), 'is-yn')).join('')}
      ${box(9, `<p class="j-hand">${t(x('Today those hiccups opened every door in the Site. Most of us who were left are dead.', 'Hoje esses soluços abriram todas as portas do Sítio. A maioria dos que restavam morreu.'))}</p>`, 'is-ev')}
      ${box(3, lab(x('What will the other Sites say?', 'O que os outros Sítios vão dizer?')) + `<p class="j-hand">${t(x('That it is completely normal. And they will ignore it.', 'Que é completamente normal. E vão ignorar.'))}</p>`, 'is-yn')}
      ${box(12, `${lab(x('Remarks', 'Observações'))}<p class="j-hand is-l">${t(x('Whoever finds this, tell my wife that I love her, and that I am sorry I spent so much time at work. Tell her I said goodbye. Tell her I am thinking of her.', 'Quem achar isto, diga à minha esposa que eu a amo e que sinto muito por ter passado tanto tempo no trabalho. Diga que eu mandei adeus. Diga a ela que estou pensando nela.'))}</p>${smudge()}${low(LOW.ignore)}`, 'is-rem')}
      ${box(6, lab(x('State of the paper', 'Estado do papel')) + mid(x('Dr. Loyd was already badly hurt when he put it in the vault. Parts of it are smeared and cannot be read.', 'O Dr. Loyd já estava muito ferido quando guardou o papel no cofre. Partes estão borradas e não dá para ler.')))}
      ${box(6, lab(x('State of the Site', 'Estado do Sítio')) + mid(x('After that, the Site’s nuclear warhead was set off to contain the escape. Foundation staff died there. Some anomalies were destroyed, some were recovered and some went missing. This man is one of the missing.', 'Depois, a ogiva nuclear do Sítio foi detonada para conter a fuga. Morreu gente da Fundação ali. Algumas anomalias foram destruídas, outras recuperadas e outras sumiram. Este homem está entre as que sumiram.')))}
    </section>

    <section class="j-sheet is-4">
      ${head(4, x('Record brought up to date', 'Registro atualizado'))}
      ${box(4, lab(x('SCP number', 'Número de SCP')) + big(x('SCP-1504', 'SCP-1504')))}
      ${box(3, lab(x('Class', 'Classe')) + big(x('Keter', 'Keter')))}
      ${box(5, lab(x('Where he is', 'Onde ele está')) + mid(x('Not contained. Anyone at the Foundation who sees him must tell the head of the project.', 'Não está contido. Quem for da Fundação e o vir deve avisar o chefe do projeto.')))}
      ${box(4, `${lab(x('Marks on the body', 'Marcas no corpo'))}${outline()}${mid(x('1.95 m tall, and he looks ordinary. A small birthmark on the right shoulder. He cannot be hurt or killed.', '1,95 m de altura e aparência comum. Um sinal de nascença pequeno no ombro direito. Não pode ser ferido nem morto.'))}`, 'is-body')}
      ${box(8, lab(x('What he does', 'O que ele faz')) + big(x('Whatever he does, the people around him take it for what they expected.', 'O que quer que ele faça, quem está em volta acha que é o esperado.')) + mid(x('He has attacked staff, and they blamed chance or themselves. He affects electronic and automatic systems too. The Foundation had only taken him in because nothing hurt him.', 'Já atacou funcionários, que puseram a culpa no acaso ou em si mesmos. Mexe também com aparelhos eletrônicos e automáticos. A Fundação só o tinha recolhido porque nada o feria.')), 'is-does')}
      ${box(8, `${lab(x('If he is found', 'Se ele for achado'))}<div class="j-two">${cell()}<div>${mid(x('He goes to Area 114, which deals with whatever deceives the senses. The cell is 3 metres long, 3 wide and 3 high. He is to be kept tied up and unconscious the whole time.', 'Vai para a Área 114, que cuida do que engana os sentidos. A cela tem 3 metros de comprimento, 3 de largura e 3 de altura. Ele deve ficar amarrado e desacordado o tempo todo.'))}</div></div>`, 'is-cell')}
      ${box(8, `${lab(x('Doors', 'Portas'))}<div class="j-two">${locks()}<div>${mid(x('Nothing automatic in all of Area 114. Only plain padlocks and combination locks.', 'Nada automático em toda a Área 114. Só cadeado comum e tranca de segredo.'))}${mid(x('Two people open the locks at the same moment, with at least four guards, and one of the two goes in. Two more people wait in the control room. If something goes wrong, they fill the cell and the area around it with halothane, a vapour that puts people to sleep.', 'Duas pessoas abrem as trancas ao mesmo tempo, com pelo menos quatro guardas, e uma das duas entra. Outras duas esperam na sala de controle. Se algo der errado, elas soltam halotano, um vapor que faz dormir, na cela e em tudo em volta.'))}</div></div>`, 'is-door')}
      ${box(12, lab(x('Search', 'Busca')) + mid(x('They went through what was left of the Site and found no proof that he had died, so he was declared missing. At first there was no hurry to find him. Then Dr. Loyd’s paper turned up. The search became urgent, and a team was formed just for it: Eta-6, the “Awareness Filters”.', 'Procuraram no que restou do Sítio e não acharam prova de que ele tivesse morrido. Foi dado como desaparecido. No começo, a busca não tinha pressa. Aí apareceu o papel do Dr. Loyd. A busca virou urgente, e criaram uma equipe só para isso: a Eta-6, “Filtros de Consciência”.')) + low(LOW.say), 'is-search')}
    </section>

    <section class="j-sheet is-5">
      ${head(5, x('Interview about his past, corrected', 'Entrevista sobre o passado dele, corrigida'))}
      ${box(12, mid(x('The interview was put through several filters. They showed that his answers were not the ones written down. Here are the ones he gave.', 'A entrevista passou por vários filtros. Eles mostraram que as respostas dele não eram as anotadas. Estas são as que ele deu.')), 'is-turn')}
      ${real(1, 6, LOYD.name, his(x('I’m not going to tell you. You’ll only ignore me.', 'Não vou dizer. Você vai me ignorar.')))}
      ${real(2, 6, LOYD.year, his(x('I told you. You wouldn’t notice if I punched you in the nose.', 'Eu falei. Você não notaria nem se eu desse um soco no seu nariz.')))}
      ${real(3, 7, LOYD.day, his(x('I didn’t give you a year! Hey! Hey! Doctor, watch this.', 'Eu não dei ano nenhum! Ei! Ei! Doutor, olhe só.'), 'is-loud'))}
      ${box(5, act(x('He gets up, punches Dr. Loyd and goes back to his chair.', 'Ele se levanta, dá um soco no Dr. Loyd e volta para a cadeira.')), 'is-act')}
      ${real(4, 5, LOYD.nose, act(OUT))}
      ${real(5, 7, LOYD.odd, his(x('It’s because I punched you.', 'É porque eu dei um soco em você.')))}
      ${real(6, 12, LOYD.why, his(x('I could say anything. I could do anything. And nothing, nothing at all, is going to happen.', 'Eu poderia dizer qualquer coisa. Eu poderia fazer qualquer coisa. E nada, nada mesmo, vai acontecer.'), 'is-loud') + act(x('He seems to be crying.', 'Ele parece estar chorando.')), 'is-any')}
      ${box(12, `<div class="j-room" role="img" aria-label="${L === 'en' ? 'Twenty photographs. Nineteen people have their backs to you. He is the only one facing you.' : 'Vinte fotografias. Dezenove pessoas estão de costas. Só ele está de frente.'}">${room}</div>${his(x('Do you know what it’s like to be in a room full of people, and they all ignore you? Do you know that my life is hell?', 'Você sabe como é estar numa sala cheia de gente, e todos ignoram você? Sabe que a minha vida é um inferno?'), 'is-last')}`, 'is-crowd')}
      ${real(7, 12, LOYD.end, '', 'is-end')}
    </section>

    <footer class="j-sheet j-foot">
      ${box(7, p.bar, 'is-bar')}
      ${box(5, p.next.replace('<b>', `<span class="j-then">${L === 'en' ? 'Next file to read' : 'Próxima ficha para ler'}</span><b>`), 'is-next')}
      ${box(6, p.left)}
      ${box(6, `<p>${p.credit}</p><p>${p.ours}</p><p class="j-li">${p.source}${p.licence}</p>`, 'is-cred')}
    </footer></div>`.replace(/ {2,}/g, ' ')
  },
})
