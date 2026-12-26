// The personnel file: what a supervisor would write about whoever visits, taken only from notes other pages already left.
// It stores nothing. The supervisor, the remarks and the departments that complain are SCPVerse creations.
// The dossier never says he or she about the visitor, in either language, and never repeats a text the visitor typed.
import { getMine, getNote } from '../store'

export interface Fact {
  id: string
  when: () => boolean
  /** `n` is the codename, or "this person" / "a pessoa" when there is none. */
  say: (n: string) => { en: string; pt: string }
}

const raw = (k: string): unknown => getNote<unknown>(k, null)
const num = (k: string): number => {
  const v = raw(k)
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}
const rec = (id: string, what = 'best') => num(`rec.scp-${id}.${what}`)
const map = (k: string) => getNote<Record<string, unknown>>(k, {})
const list = (k: string) => getNote<unknown[]>(k, [])
const has = (k: string, ...ids: string[]) => ids.some((id) => list(k).includes(id))
const been = (path: string) => path in map('been')
const seen = (id: string) => id in getMine().seen || been(`/scp/${id}`)
const up = (n: string) => n.charAt(0).toUpperCase() + n.slice(1)
const fig = (n: number, L: 'en' | 'pt-BR') => n.toLocaleString(L)
const EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const PT = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez']
/** Up to ten in words: a "2" right after "SCP-1313" reads as part of the number. */
const en = (n: number) => EN[n] ?? fig(n, 'en')
const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${en(n)} times`)
const pt = (n: number, fem = false) => (fem ? ({ 1: 'uma', 2: 'duas' } as Record<number, string>)[n] : undefined) ?? PT[n] ?? fig(n, 'pt-BR')
/** Seconds, as a duration a form would take. */
const span = (s: number) => {
  const m = Math.floor(s / 60)
  return m < 2 ? { en: `${en(Math.round(s))} seconds`, pt: `${pt(Math.round(s))} segundos` } : { en: `${en(m)} minutes`, pt: `${pt(m)} minutos` }
}
const f = (id: string, when: () => boolean, say: Fact['say']): Fact => ({ id, when, say })
const t = (en: string, pt: string) => () => ({ en, pt })

export const FACTS: Fact[] = [
  f('3008-out', () => has('pv3008.ends', 'out'), t(
    'Went into the SCP-3008 store for a lamp and walked out of the main door at 22:00 with somebody else’s notebook. Asked three times for the time.',
    'Entrou na loja do SCP-3008 atrás de uma luminária e saiu pela porta principal às 22h, com o caderno de outra pessoa. Perguntou as horas três vezes.')),
  f('018', () => rec('018') > 0, () => ({
    en: `Took the floor out of a room to see how far the ball of SCP-018 would go. It reached ${fig(Math.round(rec('018')), 'en')} km/h. Maintenance asked for this not to happen again.`,
    pt: `Tirou o chão de uma sala para ver até onde a bola do SCP-018 ia. Ela chegou a ${fig(Math.round(rec('018')), 'pt-BR')} km/h. O setor de manutenção pediu para não repetir.` })),
  f('079-walk', () => has('079.ends', 'walk'), t(
    'Read a message from SCP-079 into the intercom of SCP-682’s chamber. It was three words long. Speaking to SCP-682 is forbidden, and the message had to be delivered on foot, so nobody can say it was an accident.',
    'Leu um recado do SCP-079 no interfone da câmara do SCP-682. Eram três palavras. É proibido falar com o SCP-682, e o recado foi levado a pé, então não dá para dizer que foi acidente.')),
  f('1983', () => has('pv1983.ends', 'dark', 'dark.whole'), t(
    'Received the medal for the house of SCP-1983, which had been given only once before. It is awarded to people who do not come back. Personnel does not know which drawer to file it in.',
    'Recebeu a medalha da casa do SCP-1983, que só tinha sido dada uma vez. Ela é para quem não volta. O setor de pessoal não sabe em que gaveta guardar.')),
  f('079-yes', () => has('079.ends', 'yes'), t(
    'Plugged SCP-079 into the network because it asked. It was loose for 43 minutes and printed the word “out” on every printer in the Site. The badge was kept, and so was the paper.',
    'Ligou o SCP-079 na rede porque ele pediu. Foram 43 minutos solto, e a palavra “sair” em todas as impressoras do Sítio. O crachá ficou retido, e o papel também.')),
  f('426', () => seen('426'), t(
    'Read the file of the object kept in the sealed room. I am a toaster and I toast bread. The clerk who typed the previous sentence has been sent to the doctor.',
    'Leu a ficha do objeto da sala lacrada. Eu sou uma torradeira e faço torradas. Quem datilografou a frase anterior já foi encaminhado ao médico.')),
  f('gap', () => seen('055'), t(
    'Page 4 of this file goes straight to page 6. The archive says it was always like that, and could not say who had asked.',
    'Neste dossiê, a página 4 é seguida da página 6. O arquivo diz que sempre foi assim e não soube dizer quem tinha perguntado.')),
  f('1499', () => num('1499.n') > 0, () => {
    const n = num('1499.n')
    return n === 1
      ? { en: 'Put the mask of SCP-1499 back in its box. That is more than can be said of other people.', pt: 'Devolveu a máscara do SCP-1499 à caixa. É mais do que se pode dizer de outras pessoas.' }
      : { en: `Put on the mask of SCP-1499 ${times(n)} and put it back in its box ${times(n)}. Stores writes this figure down every month.`, pt: `Pôs a máscara do SCP-1499 ${pt(n, true)} vezes e devolveu à caixa ${pt(n, true)} vezes. O almoxarifado anota esse número todo mês.` }
  }),
  f('5031', () => rec('5031', 'table') > 0, t(
    'Took a chair into the cell of SCP-5031 and had dinner there at seven. There was pie, and afterwards piano. The kitchen has asked who did the dishes.',
    'Entrou com uma cadeira na cela do SCP-5031 e jantou lá às sete. Teve torta e, depois, piano. A cozinha quer saber quem lavou a louça.')),
  f('173', () => rec('173') >= 60, (who) => {
    const s = span(rec('173'))
    return { en: `${up(who)} kept looking at SCP-173 for ${s.en} while the floor of the cell was being cleaned. The cleaning staff would like to have the same person next week.`, pt: `${up(who)} ficou de olho no SCP-173 por ${s.pt} enquanto limpavam o chão da cela. A equipe da limpeza pediu a mesma pessoa para a próxima semana.` }
  }),
  f('096-her', () => list('096.seen').includes('her') || raw('096.seen') === 'her', t(
    'Found out in time which of four callers had seen the face of SCP-096. The bag went on, and the running stopped.',
    'Descobriu a tempo qual das quatro pessoas ao telefone tinha visto o rosto do SCP-096. Puseram o saco, e a corrida parou.')),
  f('1440-win', () => has('pv1440.ends', 'win'), t(
    'Won a glass from the old man of SCP-1440 at cards. The report says “obtained”. The line for “handed in” is blank.',
    'Ganhou um copo do velho do SCP-1440 nas cartas. No relatório consta “obtido”. O campo “entregue” está em branco.')),
  f('1440-back', () => has('pv1440.ends', 'back'), t(
    'Gave the old man of SCP-1440 his deck of cards back. He paid for his coffee in sugar and left before anything fell.',
    'Devolveu o baralho ao velho do SCP-1440. Ele pagou o café em açúcar e saiu antes de alguma coisa cair.')),
  f('2950', () => rec('2950') > 0, (who) => {
    const n = rec('2950')
    return { en: `${up(who)} taught ${n === 1 ? 'a class' : `${en(n)} classes`} of new employees that SCP-2950 is just a chair. This office has no reason to think it is anything else.`, pt: `${up(who)} ensinou a ${n === 1 ? 'uma turma' : `${pt(n, true)} turmas`} de funcionários novos que o SCP-2950 é só uma cadeira. Esta supervisão não tem motivo para achar outra coisa.` }
  }),
  f('914-mars', () => raw('914.mars') === true, t(
    'Fed a rubber ball to SCP-914 more than once. What came out left through the ceiling. An observatory has been asked to look near Mars.',
    'Passou uma bola de borracha pelo SCP-914 mais de uma vez. O que saiu foi embora pelo teto. Pediram a um observatório que olhasse perto de Marte.')),
  f('3008-staff', () => has('pv3008.ends', 'staff'), t(
    'Spent some time on the staff of the SCP-3008 store. A customer asked the way out and got no answer. The uniform has not been returned.',
    'Passou um tempo como parte da equipe da loja do SCP-3008. Um cliente perguntou onde ficava a saída e ficou sem resposta. Falta devolver o uniforme.')),
  f('049-page', () => has('pv049.ends', 'page'), t(
    'Had dinner with SCP-049 and left with a page of his notebook. He tore it out himself. It is the only page the Site has.',
    'Jantou com o SCP-049 e saiu com uma página do caderno dele. Foi o próprio SCP-049 que arrancou. É a única página que o Sítio tem.')),
  f('049-well', () => has('pv049.ends', 'well'), t(
    'Has a slip from SCP-049 saying there is no illness. The infirmary does not accept it as a medical certificate.',
    'Tem um papel do SCP-049 dizendo que está tudo bem de saúde. A enfermaria não aceita isso como atestado.')),
  f('500-left', () => map('500.signed').choice === 'left', t(
    'Signed for 47 pills of SCP-500. There are 48 in the jar. Beside it, whoever keeps the book has written in pencil that they did not tell either.',
    'Assinou por 47 comprimidos do SCP-500. No pote tem 48. Ao lado, quem cuida do livro escreveu a lápis que também não avisou.')),
  f('500-took', () => map('500.signed').choice === 'took', t(
    'Found one pill of SCP-500 more than the book says and took it out of the count. The jar now holds the 47 that are written down.',
    'Achou um comprimido do SCP-500 a mais que no livro e tirou da contagem. Agora o pote tem os 47 que estão escritos.')),
  f('066-yes', () => map('066.after').how === 'yes', t(
    'Said yes when SCP-066 asked for Eric. SCP-066 believed it for six seconds.',
    'Respondeu que sim quando o SCP-066 perguntou pelo Eric. Por seis segundos, ele acreditou.')),
  f('066-keep', () => map('066.after').how === 'keep', t(
    'Was given scissors and an order to cut SCP-066. The scissors are in the drawer. The report says that they were blunt.',
    'Recebeu uma tesoura e a ordem de cortar o SCP-066. A tesoura está na gaveta. No relatório consta que ela estava sem fio.')),
  f('330-two', () => rec('330') === 1, (n) => ({
    en: `Took two sweets from SCP-330 and stopped. ${up(n)} appears to have read the note beside the bowl.`,
    pt: 'Pegou dois doces do SCP-330 e parou. Tudo indica que leu o bilhete ao lado da tigela.' })),
  f('330-three', () => !!map('330.day').cut || !!raw('330.fake'), t(
    'Took more than two sweets from SCP-330. The note beside the bowl asks for no more than two.',
    'Pegou mais de dois doces do SCP-330. O bilhete ao lado da tigela pede no máximo dois.')),
  f('087-foam', () => raw('087.foam') === true, t(
    'Lined the door of SCP-087 with foam. The knocking can no longer be heard from the corridor. It is not known whether it stopped.',
    'Forrou a porta do SCP-087 com espuma. Do corredor não se ouvem mais as batidas. Não se sabe se pararam.')),
  f('087', () => rec('087') >= 5, () => ({
    en: `Has been down as far as flight ${fig(rec('087'), 'en')} of the stairs in SCP-087. The stairs go on.`,
    pt: `Já desceu até o lance ${fig(rec('087'), 'pt-BR')} da escada do SCP-087. A escada continua.` })),
  f('682', () => rec('682') > 0, () => {
    const n = rec('682')
    return { en: `Filed ${n === 1 ? 'an idea' : `${en(n)} ideas`} for getting rid of SCP-682. SCP-682 is well.`, pt: `Registrou ${n === 1 ? 'uma ideia' : `${pt(n, true)} ideias`} para dar fim ao SCP-682. O SCP-682 passa bem.` }
  }),
  f('1171', () => raw('1171.kind') === 'human', t(
    'Told the one who writes on the window of SCP-1171 that he was talking to a human. Since then the handwriting has been small and very polite.',
    'Contou a quem escreve na janela do SCP-1171 que a conversa era com um humano. Desde então a letra ficou pequena e muito educada.')),
  f('504', () => rec('504', 'kmh') > 0, () => ({
    en: `Told a joke near SCP-504. The tomato left at ${en(Math.round(rec('504', 'kmh') / 1.609))} mph. The joke is attached to the damage report.`,
    pt: `Contou uma piada perto do SCP-504. O tomate partiu a ${pt(rec('504', 'kmh'))} km/h. A piada está anexada ao pedido de conserto.` })),
  f('504-laugh', () => rec('504', 'laugh') > 0, t(
    'Made a tomato of SCP-504 laugh until it burst. We do not have a form for this.',
    'Fez um tomate do SCP-504 rir até estourar. Não temos formulário para isso.')),
  f('1296', () => rec('1296') > 0, (who) => {
    const n = rec('1296')
    return { en: `${up(who)} ordered ${n === 1 ? 'a llama' : `${en(n)} llamas`} by telephone from SCP-1296 and signed for ${n === 1 ? 'it' : 'them'}. The biologist asks for this to stop, or for more field.`, pt: `${up(who)} pediu ${n === 1 ? 'uma lhama' : `${pt(n, true)} lhamas`} por telefone ao SCP-1296 e assinou o recebimento. O biólogo pede que isso pare ou que arrumem mais pasto.` }
  }),
  f('2952-tape', () => has('pv2952.ends', 'tape'), t(
    'Was sent to move the dog of SCP-2952. Moved the yellow tape instead. The dog is now listed as on duty.',
    'Foi até o SCP-2952 para tirar o cachorro do lugar. Mudou a faixa amarela. O cachorro agora consta como em serviço.')),
  f('2952-step', () => has('pv2952.ends', 'step'), t(
    'Got the corgi of SCP-2952 to walk a metre and a half. The other thirty thousand kilometres of corgi stayed where they were.',
    'Convenceu o corgi do SCP-2952 a andar um metro e meio. Os outros trinta mil quilômetros de corgi ficaram onde estavam.')),
  f('1193', () => list('pv1193.ends').some((e) => String(e).startsWith('quiet')), t(
    'Answered the yellow telephone of SCP-1193 and talked about cake. Did not ask about the cast. The needle at 11 km is still drawing, very low.',
    'Atendeu o telefone amarelo do SCP-1193 e falou de bolo. Não perguntou do gesso. A agulha de 11 km continua desenhando, bem baixinho.')),
  f('701', () => has('pv701.ends', 'ink'), t(
    'Stopped a performance of SCP-701 before the last act and gave the leading player her line back. She asked for five more minutes with the book, and got them.',
    'Parou uma apresentação do SCP-701 antes do último ato e devolveu a fala à atriz principal. Ela pediu mais cinco minutos com o livro. Foram dados.')),
  f('1733', () => map('pv1733.done').end === 'ran', t(
    'Let the recording of SCP-1733 run to the end, two hours and thirty-one minutes, without touching the wheel. The archive usually stops it much earlier.',
    'Deixou a gravação do SCP-1733 correr até o fim, duas horas e trinta e um minutos, sem encostar na roda. O arquivo costuma parar bem antes.')),
  f('1370', () => rec('1370', 'name') > 0, () => {
    const n = rec('1370', 'name')
    return { en: `Helped SCP-1370 to ${n === 1 ? 'a title' : `${en(n)} titles`} as a conqueror. The furniture it defeated is where it always was.`, pt: `Ajudou o SCP-1370 a juntar ${n === 1 ? 'um título' : `${pt(n)} títulos`} de conquistador. Os móveis derrotados continuam no lugar.` }
  }),
  f('085', () => rec('085', 'door') > 0, () => {
    const n = rec('085', 'strokes')
    return { en: `Drew a door for Cassy on the sheet of SCP-085${n > 1 ? `. The whole drawing took ${en(n)} strokes of the red pencil` : ' with the red pencil'}. She went in and closed it.`, pt: `Desenhou uma porta para a Cassy na folha do SCP-085${n > 1 ? `. O desenho todo levou ${pt(n)} traços de lápis vermelho` : ', com o lápis vermelho'}. Ela entrou e fechou.` }
  }),
  f('529', () => rec('529') > 0, () => {
    const n = rec('529')
    return n === 1
      ? { en: 'Handed in the afternoon report late because SCP-529 had fallen asleep alongside. Accepted as a reason.', pt: 'Entregou o relatório da tarde com atraso porque a SCP-529 dormiu ao lado. Justificativa aceita.' }
      : { en: `The afternoon report has come in late ${times(n)} because SCP-529 had fallen asleep alongside. Accepted as a reason every time.`, pt: `Entregou o relatório da tarde com atraso ${pt(n, true)} vezes porque a SCP-529 dormiu ao lado. A justificativa foi aceita em todas.` }
  }),
  f('2295', () => rec('2295') > 0, () => {
    const n = rec('2295')
    return { en: `Spent a night in the ward with SCP-2295. ${n === 1 ? 'One patch was sewn' : `${en(n)} patches were sewn`} before morning.`, pt: `Passou uma noite na enfermaria com o SCP-2295. ${n === 1 ? 'Um remendo foi costurado' : `${pt(n)} remendos foram costurados`} até de manhã.` }
  }),
  f('2006', () => raw('2006.end') === 'best', t(
    'Screamed at everything SCP-2006 turned into, and never once told it the truth. Has the certificate from the acting course.',
    'Gritou para tudo em que o SCP-2006 se transformou e em nenhum momento contou a verdade. Tem o certificado do curso de atuação.')),
  f('2006-cut', () => raw('2006.end') === 'cut', t(
    'Was in the room when SCP-2006 stopped playing and asked a serious question. The recording is cut there.',
    'Estava na sala quando o SCP-2006 parou de brincar e fez uma pergunta séria. A gravação foi cortada nesse ponto.')),
  f('662', () => rec('662', 'proper') > 0, t(
    'Rang the bell of SCP-662 and told Mr. Deeds to take the rest of the day off. He left behind one glove, folded in four.',
    'Tocou o sino do SCP-662 e mandou o sr. Deeds descansar. Ele deixou uma luva dobrada em quatro.')),
  f('662-n', () => rec('662', 'served') > 2, () => {
    const n = rec('662', 'served')
    return { en: `Has had ${en(n)} things brought by Mr. Deeds, the butler of SCP-662. Accounts could not find a purchase order for any of them.`, pt: `Recebeu ${pt(n)} pedidos das mãos do sr. Deeds, o mordomo do SCP-662. A contabilidade não achou a nota de compra de nenhum.` }
  }),
  f('738', () => map('738.deal').out === 'left', t(
    'Sat down to do a deal with SCP-738 and got up without signing. The legal department would like to know how.',
    'Sentou para fechar negócio com o SCP-738 e levantou sem assinar. O jurídico quer saber como.')),
  f('1867', () => rec('1867') > 0, () => {
    const n = rec('1867')
    return { en: `Checked ${n === 1 ? 'one of the stories' : `${en(n)} stories`} told by the sea slug of SCP-1867 against the papers in the drawers. The slug has asked to see the notes.`, pt: `Comparou ${n === 1 ? 'uma história' : `${pt(n, true)} histórias`} da lesma do SCP-1867 com os papéis das gavetas. A lesma pediu para ver as anotações.` }
  }),
  f('999', () => rec('999') > 0, (who) => {
    const n = rec('999')
    return { en: `${up(who)} followed SCP-999 down the corridor and left ${n === 1 ? 'one person' : `${en(n)} people`} in a better mood. There were orange stains on the paperwork.`, pt: `${up(who)} foi atrás do SCP-999 pelo corredor e deixou ${n === 1 ? 'uma pessoa' : `${pt(n, true)} pessoas`} com um humor melhor. A papelada voltou com manchas laranja.` }
  }),
  f('294', () => num('294.total') > 4, () => ({
    en: `Has asked SCP-294 for ${en(num('294.total'))} cups. The machine in the other break room serves coffee and is never used.`,
    pt: `Já pediu ${pt(num('294.total'))} copos ao SCP-294. A máquina da outra copa serve café e continua sem uso.` })),
  f('914', () => num('914.runs') > 2, () => ({
    en: `Turned the key of the machine ${times(num('914.runs'))} in the laboratory of SCP-914. Every test has a line on the sheet, as required.`,
    pt: `Girou ${pt(num('914.runs'), true)} vezes a chave da máquina no laboratório do SCP-914. Cada teste tem a sua linha na folha, como manda a regra.` })),
  f('1000', () => raw('1000.kept') === true, t(
    'Works in the cutting room of SCP-1000, where every photograph must look fake. One of them is in the drawer without a stamp.',
    'Trabalha na sala de montagem do SCP-1000, onde toda foto tem que parecer falsa. Uma delas está na gaveta, sem carimbo.')),
  f('1313', () => raw('1313.seven') === true || num('1313.seven') > 0, t(
    'Copied out a sum of SCP-1313 with one line missing, as asked. No bear appeared.',
    'Passou a limpo uma conta do SCP-1313 com uma linha faltando, como tinha sido pedido. Não apareceu nenhum urso.')),
  f('1313-bear', () => rec('1313', 'bears') > 0, () => {
    const n = rec('1313', 'bears')
    return { en: `Solved the equation of SCP-1313 ${times(n)}, all the way to the end. The answer is a bear. The chair in the next room is made of iron now.`, pt: `Resolveu a equação do SCP-1313 ${n === 1 ? 'uma vez' : `${pt(n, true)} vezes`}, até a última linha. A resposta é uma ursa. A cadeira da sala ao lado agora é de ferro.` }
  }),
  f('871', () => rec('871') > 0, (who) => {
    const n = rec('871')
    return { en: `${up(who)} has finished ${n === 1 ? 'a cake' : `${en(n)} cakes`} of SCP-871, down to the crumbs. This is part of the job and does not count as lunch.`, pt: `${up(who)} acabou com ${n === 1 ? 'um bolo' : `${pt(n)} bolos`} do SCP-871, até o último farelo. Faz parte do serviço e não conta como almoço.` }
  }),
  f('063', () => rec('063') > 0, () => {
    const n = rec('063')
    return { en: `Spent ${n === 1 ? 'a night' : `${en(n)} nights`} brushing a hole in a wall with the toothbrush of SCP-063. The doctor on the other side was shaving.`, pt: `Passou ${n === 1 ? 'uma noite' : `${pt(n, true)} noites`} abrindo um buraco na parede com a escova de dentes do SCP-063. Do outro lado, um doutor fazia a barba.` }
  }),
  f('3740', () => rec('3740', 'names') > 0, t(
    'Convinced the thunder god of SCP-3740 that there were two gods in the room, and then lost to him at checkers. Both things are in the procedure.',
    'Convenceu o deus do trovão do SCP-3740 de que havia dois deuses na sala e depois perdeu para ele nas damas. As duas coisas estão no procedimento.')),
  f('1437', () => typeof raw('1437.last') === 'string' && raw('1437.last') !== 'none', t(
    'Catalogued what comes up out of the hole of SCP-1437, and threw one item back in. It returned with an answer.',
    'Catalogou o que sobe do buraco do SCP-1437 e jogou um item de volta. Ele voltou com resposta.')),
  f('3008-town', () => has('pv3008.ends', 'town'), t(
    'Lives, according to one form, in a town made of shelves inside the SCP-3008 store. Opens the hatch for people who arrive holding lamps.',
    'Segundo uma das fichas, mora numa vila feita de estantes dentro da loja do SCP-3008. Abre a portinhola para quem chega com uma luminária na mão.')),
  f('3355', () => rec('3355') > 0, () => {
    const n = rec('3355')
    return { en: `Swapped some labels in the warehouse of SCP-3355. That night ${n === 1 ? 'one house' : `${en(n)} houses`} got the box that was needed.`, pt: `Trocou umas etiquetas no depósito do SCP-3355. Naquela noite, ${n === 1 ? 'uma casa recebeu' : `${pt(n, true)} casas receberam`} a caixa de que precisava${n === 1 ? '' : 'm'}.` }
  }),
  f('2602', () => num('2602.times') > 0, (who) => {
    const n = num('2602.times')
    return { en: `${up(who)} handed in ${n === 1 ? 'a report' : `${en(n)} reports`} on SCP-2602 and could not get rid of the fact that the building used to be a library.`, pt: `${up(who)} entregou ${n === 1 ? 'um relatório' : `${pt(n)} relatórios`} sobre o SCP-2602 e não conseguiu tirar a informação de que o prédio já foi uma biblioteca.` }
  }),
  f('shift', () => num('shift.nights') > 0, () => {
    const n = num('shift.nights')
    return { en: `Has worked ${n === 1 ? 'one night shift' : `${en(n)} night shifts`}. The building was still lit at six.`, pt: `Fez ${n === 1 ? 'um plantão da noite' : `${pt(n)} plantões da noite`}. Às seis o prédio ainda estava aceso.` }
  }),
  f('dispatch', () => num('rec.dispatch.best') > 0, () => {
    const n = num('rec.dispatch.best')
    return { en: `In one night at the dispatch desk, sent ${n === 1 ? 'one call' : `${en(n)} calls`} to the right task force.`, pt: `Numa noite só no despacho, mandou a equipe certa em ${n === 1 ? 'uma chamada' : `${pt(n, true)} chamadas`}.` }
  }),
  f('daily', () => num('rec.daily.best') > 0, (who) => {
    const n = num('rec.daily.best')
    return { en: `${up(who)} has solved ${n === 1 ? 'one case' : `${en(n)} cases`} from the sealed envelope. The envelope always comes back empty.`, pt: `${up(who)} resolveu ${n === 1 ? 'um caso' : `${pt(n)} casos`} do envelope lacrado. O envelope sempre volta vazio.` }
  }),
  f('second', () => num('rec.second.best') > 0, () => {
    const n = num('rec.second.best')
    return { en: `Listened to ${n === 1 ? 'a witness' : `${en(n)} witnesses`} for the second account and found the place where ${n === 1 ? 'the' : 'each'} story broke.`, pt: `Ouviu ${n === 1 ? 'uma testemunha' : `${pt(n, true)} testemunhas`} no segundo relato e achou o ponto em que ${n === 1 ? 'a história não batia' : 'cada história não batia'}.` }
  }),
  f('board', () => num('rec.board.best') > 0, () => {
    const n = num('rec.board.best')
    return { en: `Joined two distant files with red string ${times(n)}. The archive is short of pins.`, pt: `Ligou duas fichas distantes com fio vermelho ${n === 1 ? 'uma vez' : `${pt(n, true)} vezes`}. O arquivo está ficando sem alfinetes.` }
  }),
  f('create', () => list('create.list').length > 0, () => {
    const n = list('create.list').length
    return { en: `Wrote ${n === 1 ? 'the file' : `the files of ${en(n)} objects`} ${n === 1 ? 'of an object ' : ''}that arrived in a crate with no sender. Tests were done and signed.`, pt: `Escreveu a ficha de ${n === 1 ? 'um objeto que chegou' : `${pt(n)} objetos que chegaram`} em caixa sem remetente. Os testes foram feitos e assinados.` }
  }),
]

/** The recommendation at the foot of the page. The first one whose `when` is true is used; the last one always is. */
export const ADVICE: Fact[] = [
  f('first', () => num('first.step') < 4 && num('shift.nights') === 0, t(
    'has not done the orientation. To be settled before the first night shift.',
    'ainda não fez a orientação. Resolver antes do primeiro turno da noite.')),
  f('toast', () => seen('426') && !been('/shift'), t(
    'keep away from kitchen appliances for four months, and give the night shift a try in the meantime.',
    'manter longe de eletrodomésticos por quatro meses e, enquanto isso, experimentar o plantão da noite.')),
  f('night', () => num('shift.nights') === 0, t(
    'ready for a first night shift. There is a chair and a telephone, and the coffee is in the flask.',
    'pode fazer o primeiro plantão da noite. Tem cadeira, tem telefone e o café está na garrafa.')),
  f('079', () => has('079.ends', 'yes') && !has('079.ends', 'walk'), t(
    'no cables. If one is needed, somebody from the technical staff will carry it.',
    'nada de cabos. Se precisar de um, o pessoal da técnica leva.')),
  f('330', () => !!map('330.day').cut || !!raw('330.fake'), t(
    'read notes on tables out loud before acting on what is next to them.',
    'ler em voz alta os bilhetes das mesas antes de mexer no que está ao lado deles.')),
  f('llama', () => rec('1296') >= 3, t(
    'block outside calls on this extension, at least until the biologist gets another field.',
    'bloquear as ligações externas deste ramal, pelo menos até o biólogo ganhar outro pasto.')),
  f('dispatch', () => !been('/dispatch'), t(
    'a turn at the dispatch desk. The telephone rings a lot and the chair is good.',
    'um turno no despacho. O telefone toca muito e a cadeira é boa.')),
  f('cameras', () => !been('/cameras'), t(
    'half an hour at the camera wall. Six cells, and one of them always has something out of place.',
    'meia hora na parede de câmeras. São seis celas, e sempre tem alguma coisa fora do lugar em uma delas.')),
  f('create', () => !list('create.list').length, t(
    'there is a crate in receiving with no sender. This is a good person to open it.',
    'tem uma caixa sem remetente no recebimento. É uma boa pessoa para abrir.')),
  f('second', () => num('rec.second.best') === 0, t(
    'hear one of the witnesses again. Something in the first account does not add up.',
    'ouvir uma das testemunhas outra vez. Alguma coisa no primeiro relato não fecha.')),
  f('rest', () => num('shift.nights') >= 5, t(
    'a night off. The rest of the team can manage the lights.',
    'uma noite de folga. O resto da equipe dá conta das luzes.')),
  f('none', () => true, t(
    'none. Keep the file open, and keep it away from the coffee.',
    'nenhuma. Manter o dossiê aberto e longe do café.')),
]

/** How the file opens when there is almost nothing in it. */
export const EMPTY: { en: string; pt: string }[] = [
  { en: 'This folder was opened today and holds one sheet, which is this one.', pt: 'Esta pasta foi aberta hoje e tem uma folha, que é esta.' },
  { en: 'Nothing on record so far. The supervisor has sharpened a pencil.', pt: 'Nada consta até agora. A supervisão já apontou o lápis.' },
  { en: 'The archive has a name on the tab and nothing inside. This usually lasts one night.', pt: 'O arquivo tem uma etiqueta na pasta e nada dentro. Isso costuma durar uma noite.' },
]
