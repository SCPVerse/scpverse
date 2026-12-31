// R2: the search also knows the site itself. Whoever types "what is the Foundation", "timeline", "keter" or "chaos insurgency"
// gets the page that answers it, and only then the files. The names and the lines come from rooms.ts, so a new room is found by
// itself; SAY only adds the other words people use for it (plain, no accents, both languages).
import { getLang, type Lang } from '../i18n'
import { inside, rooms } from './rooms'
import { WORDS } from './words'
import { NO, one, plain } from './plain'

type Two = Record<Lang, string>
export interface Place { href: string; name: Two; line: Two; /** Words that lead here besides its name and line. */ say?: string; only?: Lang }
const x = (en: string, pt: string): Two => ({ en, 'pt-BR': pt })

const SAY: Record<string, string> = {
  '/': 'globo mapa monitor inicio home alerta sinal globe map alert', '/cleaning': 'jogo jogar tarefa limpar primeiro dia 173 estatua game play clean first day job', '/dispatch': 'jogo jogar trabalhar equipe game play work',
  '/cameras': 'jogo jogar trabalhar anomalia vigiar game play work watch', '/shift': 'jogo jogar trabalhar noite turno game play work night', '/shift/day': 'jogo jogar trabalhar dia turno papeis documentos caixa carimbo game play work day papers please stamp boxes', '/daily': 'jogo jogar diario dia adivinhar game play daily today guess', '/bench': 'jogo jogar trabalhar lupa game play work',
  '/taste': 'teste quiz recomendar recomendacao sugestao gosto por onde comecar recommend suggestion test', '/tapes': 'video filme curta film movie', '/trails': 'ordem lista guia comecar por onde recomendacao order list guide start story historia antimemetics antimemetica wondertainment misters', '/compare': 'jogo casa game',
  '/create': 'jogo criar inventar escrever minha ficha scp proprio game create write own', '/board': 'jogo misterio game mystery', '/mtf': 'mtf ftm soldado equipe forca tarefa movel task force squad',
  '/factions': 'grupo faccao organizacao inimigo goi gdi group enemy faction', '/timeline': 'historia da wiki origem quando comecou primeiro scp 4chan history origin first', '/years': 'voltei parei anos sumido novidade back stopped new', '/archive': 'logo simbolo emblema insignia brasao symbol emblem',
  '/tale/bees': 'historia conto tale story', '/tale/antimemetics': 'historia conto livro ler divisao antimemetica marion wheeler qntm tale story book read',
}
const PAGES: Place[] = [
  { href: '/first', name: x('Everything in one minute', 'Tudo em um minuto'), line: x('For whoever has never heard of it: four sentences and three doors', 'Para quem nunca ouviu falar: quatro frases e três portas'), say: 'comecar comeco iniciante novato tutorial aprender begin beginner start new' },
  { href: '/foundation', name: x('What the Foundation is', 'O que é a Fundação'), line: x('What it does, what a file is, and why the stories contradict each other', 'O que ela faz, o que é uma ficha e por que as histórias se contradizem'), say: 'fundacao foundation scp significa sigla explicacao explicar real verdade existe mean stand explain true' },
  { href: '/words', name: x('The words of the Foundation', 'As palavras da Fundação'), line: x('Keter, amnestic, O5, canon: each one in one sentence', 'Keter, amnéstico, O5, cânone: cada uma em uma frase'), say: 'glossario dicionario termo significado classe glossary dictionary term meaning class' },
  { href: '/known', name: x('Where do you know it from?', 'De onde você conhece?'), line: x('For whoever comes from a game, a video or a film', 'Para quem vem de um jogo, de um vídeo ou de um filme'), say: 'video youtube filme cinema containment breach secret laboratory game movie film' },
  { href: '/rooms', name: x('The Site', 'O Sítio'), line: x('Every room, on a drawn plan: games, stories and files', 'Todas as salas, numa planta desenhada: jogos, histórias e fichas'), say: 'jogo jogos jogar sala mapa predio game games room map' },
  { href: '/mine', name: x('My folder', 'Minha pasta'), line: x('What you opened, kept and wrote', 'O que você abriu, guardou e escreveu'), say: 'conta perfil progresso salvo favorito login entrar account profile progress saved favourite' },
  { href: '/coverage', name: x('What the site already has', 'O que já tem no site'), line: x('Every file of the wiki, and which ones have a page here', 'Todas as fichas da wiki, e quais já têm página aqui'), say: 'pronto pronta quantos falta ready how many missing' },
  { href: '/credits', name: x('Credits', 'Créditos'), line: x('Who wrote each file and where each sound comes from', 'Quem escreveu cada ficha e de onde vem cada som'), say: 'autor licenca creditos author licence' },
  { href: '/support', name: x('Support the site', 'Apoie o site'), line: x('How to help it stay up', 'Como ajudar a manter no ar'), say: 'doar doacao apoiar pix donate support' },
  { href: '/contact', name: x('Contact', 'Contato'), line: x('Send us a message', 'Mande uma mensagem para a gente'), say: 'mensagem erro sugestao email falar bug message' },
  { href: '/notice', name: x('Content notes', 'Avisos de conteúdo'), line: x('What each page may have that is hard to see', 'O que cada página pode ter de difícil'), say: 'gatilho susto idade trigger jumpscare age' },
]
/** The ten doors and the best known teams, by the names people type. */
const DOORS: [string, string, string, string][] = [
  ['mcd', 'Marshall, Carter & Dark', 'Marshall, Carter & Dark', 'marshall carter dark mcd'], ['won', 'Dr. Wondertainment', 'Dr. Wondertainment', 'wondertainment brinquedo'], ['cog', 'Church of the Broken God', 'Igreja do Deus Quebrado', 'igreja deus quebrado church broken god mekhane'],
  ['sar', 'Sarkic cults', 'Cultos sárkicos', 'sarkico sarkicismo sarkic sarkicism nalka'], ['awc', 'Are We Cool Yet?', 'Are We Cool Yet?', 'are we cool yet awcy artista'], ['cha', 'Chaos Insurgency', 'Insurgência do Caos', 'insurgencia do caos chaos insurgency ci'],
  ['goc', 'Global Occult Coalition', 'Coalizão Oculta Global', 'coalizao oculta global occult coalition goc coo'], ['ser', 'The Serpent’s Hand', 'Mão da Serpente', 'mao da serpente serpent hand biblioteca'], ['cir', 'Herman Fuller’s Circus', 'Circo de Herman Fuller', 'circo herman fuller circus'], ['fac', 'The Factory', 'A Fábrica', 'fabrica factory'],
]
const TEAMS: [string, string, string][] = [['e11', 'Epsilon-11', 'nine tailed fox raposa nove caudas epsilon 11 ntf'], ['n7', 'Nu-7', 'nu 7 hammer down martelo'], ['a1', 'Alpha-1', 'alpha 1 red right hand mao direita vermelha'], ['h10', 'Eta-10', 'eta 10 see no evil'], ['z9', 'Zeta-9', 'zeta 9 mole rats'], ['o7', 'Omega-7', 'omega 7 pandora box caixa']]

const all: Place[] = [
  ...PAGES,
  ...WORDS.flatMap((s) => s.words).map((w): Place => ({ href: `/words#${w.id}`, name: x(`What “${w.name.en}” means`, `O que quer dizer “${w.name['pt-BR']}”`), line: w.is, say: w.say, only: w.only })),
  ...DOORS.map(([id, en, pt, say]): Place => ({ href: `/factions/${id}`, name: x(en, pt), line: x('One of the other groups. Open its door', 'Uma das facções. Abra a porta dela'), say })),
  ...TEAMS.map(([id, n, say]): Place => ({ href: `/mtf/${id}`, name: x(`Task force ${n}`, `Força-tarefa ${n}`), line: x('Open its locker', 'Abra o armário dela'), say })),
  ...[...rooms, ...inside].filter((r) => !r.href.startsWith('/scp/') && r.href !== '/files').map((r): Place => ({ href: r.href, name: r.name, line: r.line, say: SAY[r.href] })),
]
const bag = new Map<Place, [string, string]>()
const wordsOf = (p: Place): [string, string] => {
  let b = bag.get(p)
  if (!b) bag.set(p, (b = [` ${plain(`${p.name.en} ${p.name['pt-BR']} ${p.say ?? ''}`)} `, ` ${plain(`${p.line.en} ${p.line['pt-BR']}`)} `]))
  return b
}
/** Pages and explanations for what was typed, best first. Every word has to be there, and one of them in the name or in the
 *  other names: a word lost in a sentence is not enough. A number is always a file. */
export function placesFor(q: string, max = 3): Place[] {
  const t = plain(q).trim()
  const words = t.split(/[^a-z0-9]+/).filter((w) => w && !NO.has(w)).map(one)
  // "SCP" alone, or with "what is", is about the word itself
  if (!words.length) return /\b(scp|fundacao|foundation)\b/.test(t) ? [PAGES[0]] : []
  if (words.every((w) => /^\d+$/.test(w))) return []
  const hits: [number, Place][] = []
  for (const p of all) {
    if (p.only && p.only !== getLang()) continue
    const [name, line] = wordsOf(p)
    let s = 0
    for (const w of words) {
      const re = new RegExp(w.length < 4 ? `[^a-z0-9]${w}s?[^a-z0-9]` : `[^a-z0-9]${w}`)
      if (re.test(name)) s += 3
      else if (re.test(line)) s += 0.5
      else { s = 0; break }
    }
    if (s >= 3) hits.push([s / words.length + (plain(`${p.name.en} ${p.name['pt-BR']}`).includes(words.join(' ')) ? 2 : 0) - (p.href.includes('#') && words.length > 1 ? 0.2 : 0), p])
  }
  return hits.sort((a, b) => b[0] - a[0]).slice(0, max).map(([, p]) => p)
}
