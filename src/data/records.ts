// J3/U13: how each thing kept about the visitor reads in words, in their folder. Pages save with record() from src/ui/game.ts
// as rec.<id>.<what>; the id is the room's slug ("scp-3008", "dispatch").
import { about4000 } from '../views/pages/scp4000-about'
import type { Lang } from '../i18n'
import { getNote } from '../store'

const rec = (id: string, what = 'best') => getNote<number | null>(`rec.${id}.${what}`, null)
const len = (k: string) => {
  const v = getNote<unknown>(k, null)
  return Array.isArray(v) ? v.length : v && typeof v === 'object' ? Object.keys(v).length : 0
}
type F = (L: Lang) => string
const n = (v: number, one: [string, string], many: [string, string]) => (L: Lang) => `${v.toLocaleString(L)} ${(v === 1 ? one : many)[L === 'en' ? 0 : 1]}`
const of = (v: number, t: number): F => (L) => (L === 'en' ? `${v} of ${t}` : `${v} de ${t}`)
const best173 = () => {
  try {
    return Number(localStorage.getItem('scpverse.173.best')) || 0
  } catch {
    return 0
  }
}

/** One entry per game: null while there is nothing to show. */
const READ: Record<string, () => F | null> = {
  'scp-173': () => {
    const s = rec('scp-173')
    const b = best173()
    return s ? n(s, ['second of vigil', 'segundo de vigília'], ['seconds of vigil', 'segundos de vigília']) : b ? (L) => `${(b / 1000).toLocaleString(L, { maximumFractionDigits: 1 })} s ${L === 'en' ? 'without blinking' : 'sem piscar'}` : null
  },
  'scp-3008': () => {
    const saved = rec('scp-3008', 'saved')
    if (saved) return n(saved, ['person brought home', 'pessoa salva'], ['people brought home', 'pessoas salvas'])
    return rec('scp-3008') !== null ? n(rec('scp-3008')!, ['night survived', 'noite vivida'], ['nights survived', 'noites vividas']) : null
  },
  'scp-087': () => {
    const v = Math.max(rec('scp-087') ?? 0, getNote('087.best', 0))
    return v ? (L) => (L === 'en' ? `flight ${v}` : `lance ${v}`) : null
  },
  'scp-914': () => {
    const v = Object.values(getNote<Record<string, number[]>>('914.found', {})).reduce((a, b) => a + b.length, 0) + len('914.chain')
    return v ? n(v, ['result', 'resultado'], ['results', 'resultados']) : null
  },
  'scp-294': () => (rec('scp-294') ? n(rec('scp-294')!, ['kind of cup', 'tipo de copo'], ['kinds of cup', 'tipos de copo']) : null),
  'scp-079': () => {
    const v = rec('scp-079') ?? 0
    const w = v >= 100 ? ['it asked you for a favour', 'ele pediu um favor a você'] : v >= 50 ? ['it told you to stay', 'ele mandou você ficar'] : ['it wrote your name down', 'ele anotou o seu nome']
    return v ? (L) => w[L === 'en' ? 0 : 1] : null
  },
  'scp-1171': () => (rec('scp-1171') !== null ? of(rec('scp-1171')!, 5) : null),
  'scp-096': () => (rec('scp-096') !== null ? n(rec('scp-096')!, ['file opened while it ran', 'ficha aberta enquanto ele corria'], ['files opened while it ran', 'fichas abertas enquanto ele corria']) : null),
  'scp-999': () => (rec('scp-999') ? n(rec('scp-999')!, ['person cheered up', 'pessoa alegrada'], ['people cheered up', 'pessoas alegradas']) : null),
  'scp-682': () => (rec('scp-682') ? n(rec('scp-682')!, ['attempt logged', 'tentativa registrada'], ['attempts logged', 'tentativas registradas']) : null),
  'scp-049': () => (rec('scp-049') ? n(rec('scp-049')!, ['appointment', 'consulta'], ['appointments', 'consultas']) : null),
  'scp-106': () => {
    const s = Math.round(rec('scp-106') ?? 0)
    return s ? (L) => `${L === 'en' ? 'it let you go after' : 'ele soltou você depois de'} ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : null
  },
  'scp-2317': () => {
    const v = getNote('2317.top', 0)
    return v ? (L) => `${L === 'en' ? 'read up to level' : 'leu até o nível'} ${v === 5 ? 'O5' : v}` : null
  },
  dispatch: () => (rec('dispatch') !== null ? of(rec('dispatch')!, 6) : null),
  cameras: () => (rec('cameras') !== null ? n(rec('cameras')!, ['thing put back', 'coisa devolvida ao lugar'], ['things put back', 'coisas devolvidas ao lugar']) : null),
  board: () => (rec('board') ? n(rec('board')!, ['trail solved', 'ligação resolvida'], ['trails solved', 'ligações resolvidas']) : null),
  daily: () => (rec('daily') ? n(rec('daily')!, ['case solved', 'caso resolvido'], ['cases solved', 'casos resolvidos']) : null),
  shift: () => (getNote<number>('shift.nights', 0) ? n(getNote<number>('shift.nights', 0), ['night on duty', 'noite de plantão'], ['nights on duty', 'noites de plantão']) : null),
  bench: () => {
    const v = ['426', '005', '500', '109', '063', '1048'].reduce((a, o) => a + getNote<number[]>(`bench.${o}`, []).length, 0)
    return v ? n(v, ['detail found', 'detalhe achado'], ['details found', 'detalhes achados']) : null
  },
  second: () => (rec('second') ? n(rec('second')!, ['account closed', 'relato encerrado'], ['accounts closed', 'relatos encerrados']) : null),
  'scp-330': () => (rec('scp-330') ? (L) => (L === 'en' ? 'stopped at two' : 'parou no segundo') : null),
  'scp-2295': () => (rec('scp-2295') ? n(rec('scp-2295')!, ['patch sewn', 'remendo costurado'], ['patches sewn', 'remendos costurados']) : null),
  'scp-1762': () => (rec('scp-1762') ? n(rec('scp-1762')!, ['message read', 'recado lido'], ['messages read', 'recados lidos']) : null),
  'scp-1230': () => (rec('scp-1230') ? n(rec('scp-1230')!, ['problem solved in the green book', 'problema resolvido no livro verde'], ['problems solved in the green book', 'problemas resolvidos no livro verde']) : null),
  'scp-093': () => (rec('scp-093') ? n(rec('scp-093')!, ['colour seen through the mirror', 'cor vista pelo espelho'], ['colours seen through the mirror', 'cores vistas pelo espelho']) : null),
  'scp-939': () => (rec('scp-939') ? n(rec('scp-939')!, ['person let in', 'pessoa que entrou'], ['people let in', 'pessoas que entraram']) : null),
  'scp-662': () => (rec('scp-662', 'served') ? n(rec('scp-662', 'served')!, ['thing brought by Mr. Deeds', 'pedido atendido pelo sr. Deeds'], ['things brought by Mr. Deeds', 'pedidos atendidos pelo sr. Deeds']) : null),
  'scp-2006': () => (rec('scp-2006', 'scares') ? n(rec('scp-2006', 'scares')!, ['scare it believed', 'susto em que ele acreditou'], ['scares it believed', 'sustos em que ele acreditou']) : rec('scp-2006', 'cut') ? (L) => (L === 'en' ? 'the film was cut' : 'o filme foi cortado') : null),
  'scp-5031': () => (rec('scp-5031', 'table') ? (L) => (L === 'en' ? 'had dinner at seven' : 'jantou às sete') : rec('scp-5031', 'days') ? n(rec('scp-5031', 'days')!, ['day at the hatch', 'dia na portinhola'], ['days at the hatch', 'dias na portinhola']) : null),
  'scp-2950': () => (rec('scp-2950') ? n(rec('scp-2950')!, ['group told it is a chair', 'turma que saiu achando que é uma cadeira'], ['groups told it is a chair', 'turmas que saíram achando que é uma cadeira']) : null),
  'scp-348': () => (rec('scp-348', 'soup') ? (L) => (L === 'en' ? 'finished the soup' : 'tomou a sopa até o fim') : null),
  'scp-1370': () => (rec('scp-1370', 'name') ? n(rec('scp-1370', 'name')!, ['title in his name', 'título no nome dele'], ['titles in his name', 'títulos no nome dele']) : null),
  'scp-085': () => (rec('scp-085', 'door') ? (L) => (L === 'en' ? 'drew Cassy a door' : 'desenhou uma porta para a Cassy') : null),
  'scp-1295': () => (rec('scp-1295') ? n(rec('scp-1295')!, ['shift at the diner', 'turno na lanchonete'], ['shifts at the diner', 'turnos na lanchonete']) : null),
  'scp-507': () => (rec('scp-507', 'trips') ? n(rec('scp-507', 'trips')!, ['trip he told you about', 'viagem que ele contou a você'], ['trips he told you about', 'viagens que ele contou a você']) : null),
  'scp-529': () => (rec('scp-529') ? n(rec('scp-529')!, ['nap of Josie’s beside you', 'cochilo da Josie ao seu lado'], ['naps of Josie’s beside you', 'cochilos da Josie ao seu lado']) : null),
  'scp-105': () => (rec('scp-105') ? n(rec('scp-105')!, ['favour done for Iris', 'pedido da Iris atendido'], ['favours done for Iris', 'pedidos da Iris atendidos']) : null),
  'scp-504': () => (rec('scp-504', 'kmh') ? (L) => (L === 'en' ? `told a joke worth ${Math.round(rec('scp-504', 'kmh')! / 1.609).toLocaleString('en')} mph` : `contou uma piada de ${rec('scp-504', 'kmh')!.toLocaleString('pt-BR')} km/h`) : null),
  'scp-261': () => (rec('scp-261', 'kinds') ? n(rec('scp-261', 'kinds')!, ['product opened', 'produto aberto'], ['products opened', 'produtos abertos']) : null),
  'scp-423': () => (rec('scp-423') ? n(rec('scp-423')!, ['paper with Fred found in it', 'papel em que achou o Fred'], ['papers with Fred found in them', 'papéis em que achou o Fred']) : null),
  'scp-1867': () => (rec('scp-1867') ? n(rec('scp-1867')!, ['story of the lord checked', 'história do lorde conferida'], ['stories of the lord checked', 'histórias do lorde conferidas']) : null),
  'scp-168': () => (rec('scp-168', 'shown') ? n(rec('scp-168', 'shown')!, ['thing shown to a calculator', 'coisa mostrada a uma calculadora'], ['things shown to a calculator', 'coisas mostradas a uma calculadora']) : null),
  'scp-871': () => (rec('scp-871') ? n(rec('scp-871')!, ['cake finished to the last crumb', 'bolo acabado até o último farelo'], ['cakes finished to the last crumb', 'bolos acabados até o último farelo']) : null),
  'scp-3355': () => (rec('scp-3355') ? n(rec('scp-3355')!, ['window lit in one night', 'janela acesa numa noite'], ['windows lit in one night', 'janelas acesas numa noite']) : null),
  'scp-073': () => (rec('scp-073', 'words') ? (L) => (L === 'en' ? 'left a sentence with Cain' : 'deixou uma frase com o Caim') : null),
  'scp-1342': () => (rec('scp-1342') ? n(rec('scp-1342')!, ['time the golden record went back to its drawer', 'vez que o disco dourado voltou para a gaveta'], ['times the golden record went back to its drawer', 'vezes que o disco dourado voltou para a gaveta']) : null),
  'scp-1057': () => (rec('scp-1057', 'fed') ? n(rec('scp-1057', 'fed')!, ['meal served to an empty tank', 'refeição servida a um tanque vazio'], ['meals served to an empty tank', 'refeições servidas a um tanque vazio']) : null),
  'scp-1313': () => (rec('scp-1313', 'bears') ? n(rec('scp-1313', 'bears')!, ['sum with fur in the answer', 'conta com pelo na resposta'], ['sums with fur in the answer', 'contas com pelo na resposta']) : null),
  'scp-3740': () => (rec('scp-3740', 'names') ? n(rec('scp-3740', 'names')!, ['name given by a god', 'nome dado por um deus'], ['names given by a god', 'nomes dados por um deus']) : null),
  'scp-1296': () => (rec('scp-1296') ? n(rec('scp-1296')!, ['llama signed for', 'lhama recebida e assinada'], ['llamas signed for', 'lhamas recebidas e assinadas']) : null),
  'scp-184': () => (rec('scp-184') ? n(rec('scp-184')!, ['shoebox that stayed huge inside', 'caixa de sapato que ficou enorme por dentro'], ['shoeboxes that stayed huge inside', 'caixas de sapato que ficaram enormes por dentro']) : null),
  'scp-1032': () => (rec('scp-1032') ? (L) => (L === 'en' ? `watched ${rec('scp-1032')} ${rec('scp-1032') === 1 ? 'hand' : 'hands'} arrive` : `viu ${rec('scp-1032')} ${rec('scp-1032') === 1 ? 'ponteiro chegar' : 'ponteiros chegarem'}`) : null),
  'scp-500': () => (rec('scp-500') ? n(rec('scp-500')!, ['time you signed for the forty-seven pills', 'vez que você assinou pelos quarenta e sete comprimidos'], ['times you signed for the forty-seven pills', 'vezes que você assinou pelos quarenta e sete comprimidos']) : null),
  'scp-4000': () => (rec('scp-4000') ? (L) => `${L === 'en' ? 'was polite in' : 'teve modos em'} ${about4000(L)}` : null),
  'scp-179': () => (rec('scp-179', 'sent') ? (L) => (L === 'en' ? 'said good night to the lookout' : 'deu boa noite para a vigia') : null),
  'scp-1000': () => (rec('scp-1000', 'rows') ? n(rec('scp-1000', 'rows')!, ['photo of twigs on the light table', 'foto de gravetos na mesa de luz'], ['photos of twigs on the light table', 'fotos de gravetos na mesa de luz']) : null),
  'scp-033': () => (rec('scp-033', 'sheets') ? n(rec('scp-033', 'sheets')!, ['crooked sheet in the vaults', 'folha torta nos cofres'], ['crooked sheets in the vaults', 'folhas tortas nos cofres']) : null),
  'scp-1609': () => (rec('scp-1609', 'plants') ? n(rec('scp-1609', 'plants')!, ['seedling in the flower bed', 'muda no canteiro'], ['seedlings in the flower bed', 'mudas no canteiro']) : null),
  'scp-1733': () => (len('pv1733.done') ? (L) => (L === 'en' ? 'went back to the start of a basketball game' : 'voltou ao começo de um jogo de basquete') : null),
  'scp-1193': () => (len('pv1193.ends') ? (L) => (L === 'en' ? 'spent a week by the yellow telephone' : 'passou uma semana ao lado do telefone amarelo') : null),
  'scp-701': () => (rec('scp-701', 'ink') ? (L) => (L === 'en' ? 'gave Zulmira her last line back' : 'devolveu a última fala à Zulmira') : null),
  'scp-2952': () => (len('pv2952.ends') ? (L) => (L === 'en' ? 'spent three days with a very long corgi' : 'passou três dias com um corgi muito comprido') : null),
  'scp-1440': () => (len('pv1440.ends') ? (L) => (L === 'en' ? 'played cards with the old man at the bus station' : 'jogou cartas com o velho na rodoviária') : null),
  'scp-1983': () => (len('pv1983.ends') ? (L) => (L === 'en' ? 'put out the lights in a house that was not a house' : 'apagou as luzes de uma casa que não era casa') : null),
  'scp-458': () => (rec('scp-458', 'marks') ? n(rec('scp-458', 'marks')!, ['grease mark inside the lid', 'marca de gordura por dentro da tampa'], ['grease marks inside the lid', 'marcas de gordura por dentro da tampa']) : null),
  'scp-1499': () => (rec('scp-1499') ? n(rec('scp-1499')!, ['time the mask went back into its box', 'vez que a máscara voltou para a caixa'], ['times the mask went back into its box', 'vezes que a máscara voltou para a caixa']) : null),
  'scp-2337': () => (rec('scp-2337', 'talks') ? n(rec('scp-2337', 'talks')!, ['conversation with Dr. Spanko', 'conversa com o Dr. Spanko'], ['conversations with Dr. Spanko', 'conversas com o Dr. Spanko']) : null),
  'scp-2256': () => (rec('scp-2256') ? n(rec('scp-2256')!, ['line kept in the notebook on the beach', 'risco guardado no caderno da praia'], ['lines kept in the notebook on the beach', 'riscos guardados no caderno da praia']) : null),
  'scp-738': () => (rec('scp-738') ? n(rec('scp-738')!, ['page of contract read', 'página de contrato lida'], ['pages of contract read', 'páginas de contrato lidas']) : null),
  'scp-2602': () => (rec('scp-2602') ? n(rec('scp-2602')!, ['report handed in about the building that used to be a library', 'relatório entregue sobre o prédio que já foi uma biblioteca'], ['reports handed in about the building that used to be a library', 'relatórios entregues sobre o prédio que já foi uma biblioteca']) : null),
  'scp-063': () => (rec('scp-063') ? n(rec('scp-063')!, ['night brushing through the doctor’s wall', 'noite escovando a parede do doutor'], ['nights brushing through the doctor’s wall', 'noites escovando a parede do doutor']) : null),
  'scp-860': () => (rec('scp-860') ? n(rec('scp-860')!, ['time you found the door at the other end', 'vez que você achou a porta do outro lado'], ['times you found the door at the other end', 'vezes que você achou a porta do outro lado']) : null),
  'scp-527': () => (rec('scp-527') ? n(rec('scp-527')!, ['time Mr. Fish interviewed you back', 'vez que o Sr. Peixe entrevistou você de volta'], ['times Mr. Fish interviewed you back', 'vezes que o Sr. Peixe entrevistou você de volta']) : null),
  'scp-2000': () => (rec('scp-2000') ? (L: Lang) => (L === 'en' ? 'first time at the ranger station' : 'primeira vez no posto da guarda') : null),
  'scp-978': () => (rec('scp-978') ? n(rec('scp-978')!, ['photo you gave back to the person in it', 'foto que você entregou a quem estava nela'], ['photos you gave back to the people in them', 'fotos que você entregou a quem estava nelas']) : null),
  'scp-2800': () => (rec('scp-2800') ? n(rec('scp-2800')!, ['notice board Cactusman put up with you', 'mural que o Homem-Cacto montou com você'], ['notice boards Cactusman put up with you', 'murais que o Homem-Cacto montou com você']) : null),
  'scp-3309': () => (rec('scp-3309') ? n(rec('scp-3309')!, ['file you told in other words', 'ficha que você contou com outras palavras'], ['files you told in other words', 'fichas que você contou com outras palavras']) : null),
  'scp-1678': () => (rec('scp-1678') ? n(rec('scp-1678')!, ['night you left a light in UnLondon', 'noite em que você deixou uma luz na UnLondon'], ['nights you left a light in UnLondon', 'noites em que você deixou uma luz na UnLondon']) : null),
  'scp-143': () => (rec('scp-143') ? n(rec('scp-143')!, ['slat of petals you made for the blind', 'ripa de pétalas que você fez para a persiana'], ['slats of petals you made for the blind', 'ripas de pétalas que você fez para a persiana']) : null),
  'scp-343': () => (rec('scp-343') ? n(rec('scp-343')!, ['portrait on the board outside SCP-343’s room', 'retrato no mural do lado de fora do quarto do SCP-343'], ['portraits on the board outside SCP-343’s room', 'retratos no mural do lado de fora do quarto do SCP-343']) : null),
  'scp-018': () => (rec('scp-018') ? n(rec('scp-018')!, ['km/h, the fastest the ball got before you took the floor away', 'km/h, o máximo que a bola correu antes de você tirar o chão'], ['km/h, the fastest the ball got before you took the floor away', 'km/h, o máximo que a bola correu antes de você tirar o chão']) : null),
  'scp-120': () => (rec('scp-120') ? n(rec('scp-120')!, ['round of the outposts through the pink pool', 'ronda pelos postos através da piscina rosa'], ['rounds of the outposts through the pink pool', 'rondas pelos postos através da piscina rosa']) : null),
  'scp-2264': () => (rec('scp-2264') ? n(rec('scp-2264')!, ['time you came back from the ball', 'vez que você voltou do baile'], ['times you came back from the ball', 'vezes que você voltou do baile']) : null),
}
export const recordText = (id: string, L: Lang): string | null => READ[id]?.()?.(L) ?? null
