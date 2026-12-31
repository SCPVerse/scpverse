// Every page a visitor can go to, once: a room of the Site. The plan of the Site, "back", the folder and the
// link previews (tools/pages.ts) all read this list.
import type { Lang } from '../i18n'
import { DATA } from '../scp/all-data'
import { pick } from '../scp/pick'
import { scps } from './scps'

type Text = Record<Lang, string>
/** Floors of the Site, from the ground down; the library is the building next door, about the wiki itself. */
export type Floor = 'ops' | 'files' | 'teams' | 'near' | 'far' | 'keter' | 'library'
export interface Room {
  href: string
  name: Text
  /** What it is, for someone who has never been there. */
  line: Text
  floor: Floor
  /** On the door: what you do in there, in a few words. */
  act: Text
}
const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const r = (floor: Floor, href: string, act: Text, name: Text, line: Text): Room => ({ floor, href, act, name, line })

export const rooms: Room[] = [
  r('ops', '/', x('Watch the globe', 'Fique de olho no globo'), x('Operations room', 'Sala de operações'), x('A live globe. Wait a moment and an SCP alert goes off', 'Um globo ao vivo. Espere um pouco e um alerta de SCP dispara')),
  r('ops', '/cleaning', x('Clean SCP-173’s cell', 'Limpe a cela do SCP-173'), x('Cell cleaning', 'Limpeza da cela'), x('The floor of SCP-173’s cell is dirty. Read the file and choose how many people go in', 'O chão da cela do SCP-173 está sujo. Leia a ficha e escolha quantas pessoas entram')),
  r('ops', '/dispatch', x('Answer the phone', 'Atenda o telefone'), x('Dispatch room', 'Sala de despacho'), x('The phone rings and you choose which task force goes', 'O telefone toca e você escolhe qual equipe vai')),
  r('ops', '/cameras', x('Watch six cells', 'Vigie seis celas'), x('Camera wall', 'Parede de câmeras'), x('Six cells on screen. Something in one of them changes', 'Seis celas na tela. Alguma coisa muda numa delas')),
  r('ops', '/shift', x('Keep the building lit until six', 'Mantenha o prédio aceso até as seis'), x('The night shift', 'Plantão da noite'), x('One night at the Foundation: phone, cameras, a cell and your report', 'Uma noite na Fundação: telefone, câmeras, uma cela e o seu relatório')),
  r('ops', '/daily', x('Open today’s envelope', 'Abra o envelope de hoje'), x('The case desk', 'Mesa do caso'), x('Something got out tonight. Read what it left behind and say which SCP it was', 'Alguma coisa fugiu esta noite. Veja o que ela deixou para trás e diga que SCP foi')),
  r('ops', '/bench', x('Examine an object', 'Examine um objeto'), x('Examination bench', 'Bancada de exame'), x('Turn an object under the loupe and find what is wrong with it', 'Gire um objeto sob a lupa e ache o que há de errado nele')),
  r('ops', '/taste', x('Answer seven quick questions', 'Responda sete perguntas rápidas'), x('Interview room', 'Sala de entrevista'), x('Choose between two scenes and get three files picked for you', 'Escolha entre duas cenas e receba três fichas para o seu gosto')),

  r('files', '/files', x('Find any SCP', 'Ache qualquer SCP'), x('Files', 'Fichas'), x('9,944 files with a cover each. Search by number, name or theme', '9.944 fichas, cada uma com capa. Procure por número, nome ou tema')),
  r('files', '/tapes', x('Play half a minute of film', 'Assista a meio minuto de filme'), x('Recovered tapes', 'Fitas recuperadas'), x('Half a minute of film for each SCP we made a page for', 'Meio minuto de filme para cada SCP com página nossa')),
  r('files', '/board', x('Find the file somebody tore off', 'Ache a ficha que arrancaram'), x('The red string', 'O fio vermelho'), x('A file was torn off the cork board. Find the names missing from the records and the string takes you to it', 'Arrancaram uma ficha do quadro de cortiça. Descubra os nomes que sumiram dos recibos, e o fio leva até ela')),
  r('files', '/trails', x('Read files in a good order', 'Leia fichas numa boa ordem'), x('Reading trails', 'Trilhas de leitura'), x('Short routes: to laugh, to cry, to lose sleep, or to follow one story', 'Percursos curtos: para rir, para chorar, para não dormir ou para seguir uma história')),
  r('files', '/second', x('Listen to who was there', 'Ouça quem estava lá'), x('The second account', 'O segundo relato'), x('A witness tells it differently. Find where the story breaks', 'Uma testemunha conta de outro jeito. Ache onde a história não bate')),
  r('files', '/compare', x('Fill a house with SCPs', 'Encha uma casa de SCPs'), x('The house you filled', 'A casa que você montou'), x('Choose who lives in each room, spend one night there and see how the house wakes up', 'Escolha quem mora em cada cômodo, passe uma noite lá e veja como a casa amanhece')),
  r('files', '/create', x('Open the crate that came tonight', 'Abra a caixa que chegou esta noite'), x('Something has arrived', 'Alguma coisa chegou'), x('Draw what was inside, test it in your own words and the file writes itself', 'Desenhe o que havia dentro, teste com as suas palavras e a ficha se escreve')),
  r('files', '/night', x('Put five folders back', 'Guarde cinco pastas'), x('The archive at night', 'O arquivo, à noite'), x('Five folders are out of their drawers, and the woman on the phone is alone. She says so', 'Cinco pastas estão fora das gavetas, e a moça do telefone trabalha sozinha. É o que ela diz')),
  r('files', '/depot', x('Put your hand in the box', 'Enfie a mão na caixa'), x('Lost and found', 'Achados e perdidos'), x('Ten odd things that never got a number. Pull one out and play with it', 'Dez coisas estranhas que nunca ganharam número. Puxe uma e mexa nela')),

  r('teams', '/mtf', x('Open the lockers', 'Abra os armários'), x('Mobile Task Forces', 'Forças-tarefa móveis'), x('Who the Foundation sends when something gets out', 'Quem a Fundação manda quando alguma coisa escapa')),
  r('teams', '/factions', x('Knock on ten doors', 'Bata em dez portas'), x('The other groups', 'As facções'), x('Ten doors: collectors, cultists, artists and a toy maker. On the table, the papers taken from them', 'Dez portas: colecionadores, fanáticos, artistas e um fabricante de brinquedos. Na mesa, os papéis tirados deles')),
  r('teams', '/site/43', x('Take the lift down', 'Desça de elevador'), x('Inside Site-43', 'Por dentro do Site-43'), x('Take the lift down one kilometre of rock', 'Desça de elevador por um quilômetro de rocha')),

  r('library', '/timeline', x('See the wiki year by year', 'Veja a wiki ano a ano'), x('Timeline of the wiki', 'Linha do tempo da wiki'), x('From the first post in 2007 to today, and what you missed if you stopped reading', 'Da primeira postagem, em 2007, até hoje, e o que você perdeu se parou de ler')),
  r('library', '/archive', x('See seals and who drew them', 'Veja selos e quem desenhou'), x('Insignia archive', 'Arquivo de insígnias'), x('Seals and marks from the wiki, with their authors', 'Selos e marcas da wiki, com os autores')),
]

/** What you find inside a room: a page with its own address that is not one more door of the building (Y14, 30/12/2026). */
export const inside: (Room & { in: string })[] = [
  { ...r('ops', '/shift/day', x('Decide which boxes come in', 'Decida quais caixas entram'), x('The intake desk', 'Balcão de entrada'), x('Five boxes, five papers and a driver who is in a hurry. Check them, and see tomorrow what you let in', 'Cinco caixas, cinco papéis e um motorista com pressa. Confira tudo e veja amanhã o que você deixou entrar')), in: '/shift' },
  { ...r('library', '/years', x('Catch up on what you missed', 'Veja o que você perdeu'), x('What year did you stop?', 'Em que ano você parou?'), x('Tear the calendar back and see what you missed', 'Arranque as folhas do calendário e veja o que perdeu')), in: '/timeline' },
  { ...r('library', '/owners', x('See one umbrella through ten pairs of eyes', 'Veja um guarda-chuva com dez olhares'), x('One object, ten owners', 'Um objeto, dez donos'), x('The same umbrella, described by ten groups', 'O mesmo guarda-chuva descrito por dez grupos')), in: '/factions' },
  { ...r('library', '/seized', x('Read other people’s papers', 'Leia papéis dos outros'), x('Seized papers', 'Documentos apreendidos'), x('What the other groups write when nobody is looking', 'O que os outros grupos escrevem quando ninguém está olhando')), in: '/factions' },
  { ...r('library', '/tale/antimemetics', x('Read a long story, whole', 'Leia uma história longa, inteira'), x('There Is No Antimemetics Division', 'There Is No Antimemetics Division'), x('Sixteen stories by qntm, whole and in English, about a team nobody can remember', 'Dezesseis contos de qntm, inteiros e em inglês, sobre uma equipe de que ninguém consegue se lembrar')), in: '/trails' },
  { ...r('library', '/tale/bees', x('Read what the bee lets you', 'Leia o que a abelha deixa'), x('Bees, a tale', 'Abelhas, um conto'), x('A diary covered in black ink. You can only read through a hole in the shape of a bee', 'Um diário coberto de tinta preta. Só dá para ler por um furo em forma de abelha')), in: '/trails' },
]

/** The hand-made SCP pages. Name and hook come from the registry. */
const made = pick(DATA, 'room')
/** The order of the doors along each corridor. */
const DOORS = ['999', '2800', '2295', '529', '2952', '131', '120', '650', '005', '348', '458', '109', '018', '871', '1689', '1032', '1762', '066', '914', '500', '714', '038', '085', '294', '504', '063', '261', '330', '507', '527', '920', '662', '1867', '105', '978', '073', '343', '1370', '1313', '033', '168', '1296', '079', '1171', '1057', '426', '2950', '1025', '586', '1230', '1193', '1733', '423', '1437', '1440', '173', '087', '1983', '049', '3008', '701', '2264', '184', '015', '096', '895', '3001', '093', '1499', '003', '1678', '5000', '2000', '1342', '2602', '3309', '2256', '169', '179', '1281', '2399', '3355', '002', '1845', '106', '682', '2317', '1295', '3125', '055', '2521', '4000', '860', '143', '939', '5031', '1609', '2006', '3740', '738', '035', '2337', '1000', '990', '3000', '4999', '4666']
for (const s of [...scps].sort((a, b) => DOORS.indexOf(a.id) - DOORS.indexOf(b.id))) {
  const m = made[s.id]
  if (s.route && m) rooms.push({ floor: m.floor, act: m.act, href: s.route, name: x(`SCP-${s.id}, ${s.name.en}`, `SCP-${s.id}, ${s.name['pt-BR']}`), line: m.line })
}

export const slug = (href: string) => href.replace(/^\//, '').replace(/\//g, '-') || 'monitor'

/** The name of any path of the site, for "back" and for the visitor's archive. */
export function placeName(path: string, L: Lang): string | null {
  path = path.replace(/^\/play\//, '/scp/')
  const hit = rooms.find((m) => m.href === path) ?? inside.find((m) => m.href === path)
  if (hit) return hit.href.startsWith('/scp/') ? `SCP-${path.split('/').pop()}` : hit.name[L]
  const own: Record<string, Text> = { '/rooms': x('the Site', 'o Sítio'), '/foundation': x('What the Foundation is', 'O que é a Fundação'), '/first': x('Everything in one minute', 'Tudo em um minuto'), '/words': x('The words of the Foundation', 'As palavras da Fundação'), '/known': x('Where do you know it from?', 'De onde você conhece?'), '/mine': x('My folder', 'Minha pasta'), '/clock-out': x('End of the day', 'Fim do expediente'), '/credits': x('Credits', 'Créditos'), '/coverage': x('What is already here', 'O que já tem no site'), '/support': x('Site accounts', 'Contabilidade do Sítio'), '/contact': x('Gatehouse', 'Portaria'), '/notice': x('Content warnings', 'Avisos de conteúdo') }
  if (own[path]) return own[path][L]
  const m = path.match(/^\/(scp|file)\/(.+)$/)
  if (m) return `SCP-${m[2]}`
  const parent = path.replace(/\/[^/]+$/, '')
  return parent && parent !== path ? placeName(parent === '/tape' ? '/tapes' : parent, L) : null
}
