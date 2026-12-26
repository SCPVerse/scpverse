// The case desk, second version: which case tonight, the words of the desk and the small drawings that are the same in every case.
import type { Lang } from '../../i18n'
import type { FileRow, Files } from '../../data/files'
import { hookOf } from '../../data/files'
import { find, nameIn } from '../../data/cases'
import { dayNumber, hash } from '../../data/cases-day'
import { plain } from '../../data/search'
import { put } from '../../ui/room'
import type { Case, Clue } from './pvcaso-types'

/** Every case comes once before any comes back. */
export function nightOf(all: Case[], day: string): Case {
  const n = dayNumber(day)
  const round = Math.floor(n / all.length)
  const key = (c: Case) => hash(`noite/${round}/${c.id}`)
  return [...all].sort((a, b) => key(a) - key(b))[n % all.length]
}
/** The six cells of the round, always in the same order for the same case, and never with the answer in a fixed place. */
export const roundOf = (c: Case) => [c.id, ...Object.keys(c.not)].sort((a, b) => Number(a) - Number(b))

/** What the team says when it went out with the wrong file in the van. */
export function wrongFor(c: Case, f: FileRow, L: Lang): string {
  const own = (c.not[f.id] ?? c.also?.[f.id])?.[L]
  if (own) return own
  return put(T[L].else, { id: f.id, t: nameIn(f, L), k: hookOf(f.id, L), o: c.odd[L] })
}

/** What fans call them, in both languages, already without accents. The shelf's own search only knows the titles. */
const NICK: Record<string, string> = {
  '018': 'bouncy ball|bolinha|bola pula pula|bola saltitante',
  '023': 'black dog|cao preto|cachorro preto',
  '049': 'plague doctor|plague doc|doctor|doc|doutor|doutor peste|dr peste|medico|medico da peste|doutor da peste',
  '066': 'eric|yarn ball|novelo|bola de la',
  '073': 'cain|caim',
  '076': 'abel|able',
  '079': 'old computer|computador velho|computador antigo',
  '087': 'stairs|staircase|stairwell|escada|escadaria',
  '096': 'shy guy|shyguy|timido|cara timido|o timido',
  '106': 'larry|radical larry|old man|velho|velhote|homem velho',
  '131': 'eye pods|eyepods|eye pod|olhinhos|gotinhas',
  '173': 'peanut|amendoim|sculpture|escultura|statue|estatua',
  '208': 'bes',
  '294': 'coffee machine|maquina de cafe',
  '330': 'candy bowl|take two|pote de doces|tigela de doces',
  '343': 'god|deus',
  '504': 'tomato|tomate',
  '507': 'steve|tommy|grabnok|houdini',
  '524': 'walter|rabbit|coelho',
  '529': 'josie|half cat|meia gata|meio gato|meio gata',
  '650': 'black statue|estatua preta',
  '662': 'mr deeds|deeds|butler|mordomo|senhor deeds',
  '682': 'lizard|hard to destroy|lagarto|lagartao|lagartixa|reptil',
  '811': 'swamp woman|mulher do pantano|mulher verde',
  '939': 'dogs|red dogs|many voices|voices|cachorros|caes vermelhos|vozes|muitas vozes',
  '990': 'dream man|homem do sonho|homem dos sonhos',
  '999': 'tickle monster|orange slime|monstro das cocegas|monstrinho das cocegas|cocegas|gosma|gosma laranja|geleia|slime',
  '1048': 'builder bear|teddy bear|teddy|ursinho|urso|urso construtor|ursinho construtor',
  '1867': 'lord blackwood|blackwood|lorde blackwood',
  '3008': 'ikea',
}
/** Nicknames that are everyday words in other titles too: the list stays open, with ours first. */
const COMMON = ['old man', 'velho', 'statue', 'estatua', 'god', 'deus', 'gosma', 'slime', 'doctor', 'doutor', 'rabbit', 'coelho', 'voices', 'vozes', 'black dog', 'dogs', 'cachorros', 'stairs', 'escada']
/** The shelf's search, with the nicknames in front: a whole nickname settles it, and one that is still being typed comes first. */
export function seek(all: FileRow[], q: string): FileRow[] {
  const s = plain(q).replace(/^\s*scp[\s-]*/, '').replace(/[^a-z0-9]+/g, ' ').trim()
  const bare = s.replace(/^(the|os?|as?) /, '')
  const names = (f: FileRow) => NICK[f.id]?.split('|') ?? []
  const whole = all.filter((f) => names(f).some((n) => n === s || n === bare))
  if (whole.length === 1 && !COMMON.includes(bare)) return whole
  const near = bare.length > 2 ? all.filter((f) => names(f).some((n) => n.startsWith(bare))) : []
  return [...new Set([...whole, ...near, ...find(all, q)])]
}

/** Any file of the main list can be named on the phone. The shelf comes first; the long list answers when the shelf has nothing. */
export function dial(all: FileRow[], every: Files, q: string): FileRow[] {
  const l = seek(all, q)
  const n = /^\D*(\d{1,4})\D*$/.exec(q)?.[1]
  const it = n && Number(n) ? every.byId.get(n.replace(/^0+/, '').padStart(3, '0')) : undefined
  if (it) return [it, ...l.filter((f) => f !== it)]
  return l.length || plain(q).trim().length < 3 ? l : seek(every.rows, q)
}

export const T = {
  en: {
    h: 'The case desk', load: 'The envelope is on its way…', fail: 'The envelope did not arrive. Reload the page to try again.', day: 'Night of {d}', free: 'Another night',
    seal: 'Break the seal', guard: 'The gatehouse, on the phone', note: 'Two teams are awake. Each one goes out once, with the file you name.', noteS: 'New to SCPs? Open the six suspects.', noteB: 'Never heard of any SCP? Open the six suspects: nobody has seen them tonight.', who1: 'Every strange thing kept here has a number, its SCP, and a file. Tonight the desk is yours.', rule: 'There are two teams, and each one goes out once. While you wait another piece arrives, but the thing stays loose.', moreL: 'The archive sends one more line with each piece.', sure: 'Send the team now?', tapHint: 'Tap one to see it up close', tapOne: 'Tap it to see it up close', unseen: 'The pieces that never reached you',
    out: 'on the desk', at: 'Arrived at {t}', play: 'Play the tape', again: 'Play it again', stop: 'Stop', loupe: 'Loupe over: {n}', loupeHint: 'Pass the loupe over it', says: 'A statement, typed at {t}', photo: 'Instant photograph',
    wait: 'Wait for the next piece', waitL: 'It stays loose while you wait', none: 'Nothing else is coming. Say what it is.', phone: 'Phone the team', label: 'Which SCP is it? Number or name', ph: 'Number or name', send: 'Send the team', who: 'I went through the whole list and found no file with that number or name. If you do not know any, hang up and open the six suspects.', blank: 'Say a number or a name first.', twice: 'That team has already come back. It was not that one.',
    round: 'Six suspects', roundP: 'Six have not been seen tonight. One of them left all this.', card: 'SCP-{id}', strike: 'Cross it out', unstrike: 'Rub it out', pick: 'It is this one', close: 'Put the list down', struck: 'crossed out', prev: 'Previous one', next: 'Next one', keep: 'How it is kept',
    back: 'The team is back', else: 'They left with the file of SCP-{id}, {t}. {k} {o}', vans: ['Two teams in the yard', 'One team in the yard', 'The yard is empty'], arrived: 'Another piece has just arrived.',
    found: 'Back in its cell at {t}', lost: 'The night went by', it: 'It was SCP-{id}, {t}', what: 'What each piece was', kept: 'How it was brought back', read: 'Go to the cell', ours: 'The incident, the pieces and the statements are SCPVerse’s. The facts come from “SCP-{id}”, by {a}, on the SCP Wiki, CC BY-SA 3.0.', byNone: 'an author the wiki does not name',
    copy: 'Copy how the night went, without the answer', copied: 'Copied. Paste it wherever you like.', nocopy: 'The browser did not let it be copied.', more: 'Open another envelope', today: 'Tonight’s envelope', tomorrow: 'Tomorrow night there is another one.',
    head: 'The case desk, {d}', r: ['It got away from me until morning.', 'I named it at {t}, with a single piece on the desk.', 'I named it at {t}, with {n} pieces on the desk.'],
    tips: ['Look at each piece with care: tap one on the desk and it goes under the lamp.', 'The six suspects have a short file each. Look for the one that could have left all of this.'],
  },
  'pt-BR': {
    h: 'Mesa do caso', load: 'O envelope está a caminho…', fail: 'O envelope não chegou. Recarregue a página para tentar de novo.', day: 'Noite de {d}', free: 'Outra noite',
    seal: 'Romper o lacre', guard: 'A portaria, no telefone', note: 'Duas equipes estão acordadas. Cada uma sai uma vez, com a ficha que você disser.', noteS: 'Não conhece SCP? Abra os seis suspeitos.', noteB: 'Não conhece nenhum SCP? Abra os seis suspeitos: ninguém os viu esta noite.', who1: 'Toda coisa estranha guardada aqui tem um número, o SCP, e uma ficha. Esta noite o plantão é seu.', rule: 'São duas equipes, e cada uma sai uma vez só. Enquanto você espera chega outro vestígio, mas a coisa continua solta.', moreL: 'O arquivo manda mais uma linha a cada vestígio.', sure: 'Mandar a equipe agora?', tapHint: 'Toque num deles para ver de perto', tapOne: 'Toque para ver de perto', unseen: 'Os vestígios que você não chegou a ver',
    out: 'na mesa', at: 'Chegou às {t}', play: 'Tocar a fita', again: 'Tocar de novo', stop: 'Parar', loupe: 'Lupa sobre: {n}', loupeHint: 'Passe a lupa por cima', says: 'Depoimento, batido às {t}', photo: 'Foto instantânea',
    wait: 'Esperar o próximo vestígio', waitL: 'Ele continua solto enquanto você espera', none: 'Não vem mais nada. Diga o que é.', phone: 'Telefonar para a equipe', label: 'Que SCP é? Número ou nome', ph: 'Número ou nome', send: 'Mandar a equipe', who: 'Procurei na lista inteira e não achei ficha com esse número ou nome. Se não conhece nenhum, desligue e abra os seis suspeitos.', blank: 'Diga um número ou um nome primeiro.', twice: 'Essa equipe já voltou. Não era esse.',
    round: 'Seis suspeitos', roundP: 'Seis ainda não foram vistos esta noite. Um deles deixou tudo isto.', card: 'SCP-{id}', strike: 'Riscar', unstrike: 'Apagar o risco', pick: 'É esta', close: 'Largar a lista', struck: 'riscada', prev: 'Anterior', next: 'Próximo', keep: 'Como fica guardado',
    back: 'A equipe voltou', else: 'Eles saíram com a ficha do SCP-{id}, {t}. {k} {o}', vans: ['Duas equipes no pátio', 'Uma equipe no pátio', 'O pátio está vazio'], arrived: 'Acabou de chegar mais um vestígio.',
    found: 'De volta à cela às {t}', lost: 'A noite passou', it: 'Era o SCP-{id}, {t}', what: 'O que era cada vestígio', kept: 'Como voltou para a cela', read: 'Ir até a cela', ours: 'O incidente, os vestígios e os depoimentos são criação do SCPVerse. Os fatos vêm de “SCP-{id}”, de {a}, na SCP Wiki, CC BY-SA 3.0.', byNone: 'autoria que a wiki não informa',
    copy: 'Copiar como foi a noite, sem a resposta', copied: 'Copiado. É só colar onde quiser.', nocopy: 'O navegador não deixou copiar.', more: 'Abrir outro envelope', today: 'O envelope desta noite', tomorrow: 'Amanhã à noite chega outro.',
    head: 'Mesa do caso, {d}', r: ['Ficou solto até de manhã.', 'Descobri às {t}, com um vestígio só na mesa.', 'Descobri às {t}, com {n} vestígios na mesa.'],
    tips: ['Olhe cada vestígio com calma: toque num deles e ele vai para debaixo da luz.', 'Cada um dos seis suspeitos tem uma ficha curta. Procure quem poderia ter deixado tudo isso.'],
  },
}

/** The small picture of a piece lying on the desk. */
export const thumb = (k: Clue['kind']) => ({
  tape: '<rect x="6" y="14" width="68" height="44" rx="5" fill="#2d2a28"/><rect x="13" y="20" width="54" height="17" rx="2" fill="#f6ead2"/><circle cx="28" cy="45" r="7" fill="#f6ead2"/><circle cx="52" cy="45" r="7" fill="#f6ead2"/><circle cx="28" cy="45" r="2.600" fill="#2d2a28"/><circle cx="52" cy="45" r="2.600" fill="#2d2a28"/><path d="M18 28h40" stroke="#b3261a" stroke-width="3"/>',
  paper: '<path d="M18 5h36l10 10v54H18z" fill="#fffaf0"/><path d="M54 5v10h10" fill="#d9cba9"/><path d="M25 24h30M25 33h32M25 42h24M25 51h30" stroke="#14302f" stroke-width="2.600"/><path d="M42 60c4-6 6 4 9-1s4 2 7-1" fill="none" stroke="#1b4f9c" stroke-width="2.400"/>',
  bag: '<path d="M14 10h52v56a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5z" fill="#e6f1ee" opacity=".86"/><path d="M14 10h52v11H14z" fill="#b3261a"/><path d="M22 15.500h36" stroke="#fffaf0" stroke-width="2.400"/><path d="M29 48c3-9 13-11 19-5s3 15-7 15-15-3-12-10z" fill="#5b6a60"/><path d="M20 28l5 34" stroke="#fff" stroke-width="3" opacity=".8"/>',
  say: '<path d="M12 12h56v36H36L24 61V48H12z" fill="#fff3a8"/><path d="M20 23h40M20 31h40M20 39h26" stroke="#2b1a08" stroke-width="2.600"/>',
  photo: '<path d="M15 8h50v62H15z" fill="#fffaf0"/><path d="M20 13h40v40H20z" fill="#1c3a44"/><path d="M20 45l12-12 9 8 6-5 13 12v5H20z" fill="#6f9a92"/><circle cx="49" cy="24" r="4.500" fill="#f3d27a"/>',
})[k].replace(/^/, '<svg viewBox="0 0 80 76" aria-hidden="true">').concat('</svg>')

export const envelope = (label: string, open: boolean) => `<svg class="cs-ev" viewBox="0 0 320 210" aria-hidden="true"><path fill="#d8ac68" d="M0 0h320v210H0z"/><path fill="#cf9f57" stroke="#a87a38" stroke-width="1.500" d="M0 210 128 92q32-24 64 0l128 118z"/>${open ? '<path fill="#b98a44" d="M0 0h320L186 104q-26 20-52 0z"/>' : '<path fill="#e0b777" stroke="#a87a38" stroke-width="1.500" d="M0 0l134 104q26 20 52 0L320 0z"/><g class="cs-wax"><path fill="#b3261a" d="M160 68c13-3 21 3 29 9s13 15 11 26-6 21-17 26-24 6-34 0-18-14-19-26 3-20 10-27 12-6 20-8z"/><circle cx="160" cy="100" r="20" fill="#98190f"/><path d="M160 87v26M149 93l22 13M171 93l-22 13" stroke="#e0574a" stroke-width="4" stroke-linecap="round"/></g>'}<text x="160" y="190" text-anchor="middle" font-family="Courier Prime, monospace" font-weight="700" font-size="19" fill="#2b1a08">${label}</text></svg>`

export const van = '<svg viewBox="0 0 92 46" aria-hidden="true"><path d="M3 9a4 4 0 0 1 4-4h52v29H3z" fill="#f6ead2"/><path d="M59 12h16l13 13v9H59z" fill="#e2d2ac"/><path d="M64 16h9l8 9H64z" fill="#173b3a"/><path d="M3 24h56v5H3z" fill="#b3261a"/><path d="M12 11h15v9H12zM32 11h15v9H32z" fill="#173b3a"/><circle cx="20" cy="36" r="8" fill="#1a1a1a"/><circle cx="20" cy="36" r="3.400" fill="#b9b2a0"/><circle cx="71" cy="36" r="8" fill="#1a1a1a"/><circle cx="71" cy="36" r="3.400" fill="#b9b2a0"/><path d="M85 27h4v4h-4z" fill="#ffc94a"/></svg>'
export const phone = '<svg viewBox="0 0 120 84" aria-hidden="true"><path d="M28 34h64l14 42a5 5 0 0 1-5 6H19a5 5 0 0 1-5-6z" fill="#c4261b"/><path class="cs-hs" d="M8 26C8 8 32 4 60 4s52 4 52 22c0 8-3 11-9 11H89c-5 0-7-4-7-9s-3-7-9-7H47c-6 0-9 2-9 7s-2 9-7 9H17c-6 0-9-3-9-11z" fill="#e0382b"/><circle cx="60" cy="56" r="17" fill="#f6ead2"/><circle cx="60" cy="56" r="7" fill="#c4261b"/><g fill="#7c1710"><circle cx="60" cy="43.500" r="2.400"/><circle cx="69" cy="47" r="2.400"/><circle cx="72.500" cy="56" r="2.400"/><circle cx="69" cy="65" r="2.400"/><circle cx="60" cy="68.500" r="2.400"/><circle cx="51" cy="65" r="2.400"/><circle cx="47.500" cy="56" r="2.400"/><circle cx="51" cy="47" r="2.400"/></g></svg>'
