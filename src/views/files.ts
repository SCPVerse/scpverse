// S34 the file for every other SCP (/file/<n>), the card index (/files) and S35 the visitor's drawer (/mine).
import { goPage, pageAt } from '../address'
import { tapeMark } from './tapes/cassette'
import '../styles/files.css'
import { applyI18n, getLang, onLang, type Lang } from '../i18n'
import type { View } from '../router'
import { bindTopbar, foot, topbar, type Here } from '../ui/topbar'
import { esc, favButton, newTab } from '../ui/scp-page'
import { cover, inksOf } from '../ui/cover'
import { stampHtml } from '../ui/stamp'
import { icons } from '../ui/icons'
import { clearMine, getMine, getNote, markSeen, setNote, tab as here, toggleFav } from '../store'
import { authorIn, live, scps } from '../data/scps'
import { search, THEMES } from '../data/search'
import { rooms, slug, type Room } from '../data/rooms'
import { nearest } from '../data/near'
import { guessWay } from './lost'
import { recordText } from '../data/records'
import { EXTRA } from '../data/join'
import { acsMini, called } from '../ui/acs-bar'
import { acsOpen, secret } from '../ui/acs-of'
import { loadFile, saveFile } from '../data/transfer'
import { badge } from './account'
import { LEVELS, levelNow, NOTES, type Level } from '../data/clearance'
import { askSectors, dossier, fileCall, fileMemo, mail, pieces, sectorCase } from './folder-parts'
import { session } from '../session'
import { emptyFolder } from '../online'
import { forget, ready, themeWords } from '../data/profile'
import { anyTrace, loose, rusting, strolling, wandering, wipe } from '../data/traces'
import { notToday } from '../data/visits'
import { tellEnd } from '../data/happened-ids'
import { crossed, crossedBox } from '../ui/crossed'
import { cameFrom } from '../ui/history'
import { loadShort, loadShortIds } from '../data/short-text'
import { HEAVY, HEAVY_NAME, HUSH } from '../data/heavy'
import { CARE, caresOf, CLASSES, GROUPS, hookOf, hrefOf, loadFiles, loadRows, nameOf, ruleOf, TAG, titleOf, toRead, wikiOf, word, type FileRow, type Files } from '../data/files'
import { READS } from '../data/reads'
import { hard } from '../data/after'
import { minutesOf, SHORT_READ } from '../data/minutes'
import { placesFor } from '../data/places'
import { DOORS, leaf } from '../ui/doors'
import { lastOpen, openFolder } from '../ui/left-open'
import { reducedMotion } from '../ui/calm'

const T: Record<Lang, Record<string, string>> = {
  en: {
    themes: 'Themes', hand: 'With a game or a scene', reads: 'With a page to read', readIt: 'Read its page here', maybe: 'Did you mean', empty: 'Nothing here yet. Whatever you open or keep on this site shows up in this folder.', begin: 'Everything in one minute', rooms: 'See the Site', nSeen: 'files opened', nRooms: 'rooms visited', nRec: 'notes on your work', recs: 'Notes on your work', todo: 'Rooms still dark', know: 'What the monitor has noticed about you', knowL: 'The signals on the globe lean towards these themes. Nothing leaves this browser.', knowN: 'Nothing yet. Open a file or two and the signals start to follow your taste.', forget: 'Make it forget', forgot: 'Forgotten. It starts from scratch.', trace: 'Something is still on you', trace106: 'Rust from SCP-106. It fades in about six hours.', trace1370: 'A scrap robot is out of its case and follows you around the site.', trace529: 'Josie took a nap with you. Until tomorrow she may walk through the corner of a page.', trace920: 'You met Mr. Lost. Until tomorrow he may cross a page, still looking for the address.', trace087: 'The knocking on the door of SCP-087. It goes on for two weeks.', clean: 'Wipe it off', move: 'Take it to another device', moveL: 'Save this file and open it in the other browser: the two folders are joined.', out: 'Save my folder to a file', in: 'Open a saved file', inY: 'Done. The two folders are now one.', inN: 'This file is not an SCPVerse folder.',
    sig: 'Signal picked up at {h} UTC, {p}', load: 'Opening the drawer…', fail: 'The drawer is stuck: the list did not load. Reload to try again.', none: 'The wiki’s main list has no such file. Check the number in the address, or search by name.', noneGo: 'Search the files', all: 'Files', more: 'Show more', left: '{n} left',
    rule: 'Main rule', noRule: 'We have not summed this one up yet. In the original, the rule is under “Special Containment Procedures”, right at the top.',
    about: 'What to expect', aboutNone: 'The wiki’s tags say little about this one.', from: 'From the tags readers gave it on the wiki: {x}.',
    care: 'Before you open it', careY: 'It carries: {x}.', careN: 'None of the tags we check calls for care.', careH: 'The wiki’s tags do not say it, but this file has a heavy theme. It is noted further up.', heavy: 'This file has a heavy theme.', which: 'Which one?', deals: 'It deals with {x}.', hush: 'Saying which one would give the ending away.', first: 'Prefer something calmer first?', firstW: 'It is linked to this file and none of those tags apply.', firstF: 'SCP-999 has never scared anybody.',
    links: 'Files its author points to', read: 'Read it on the wiki', readPt: 'Read the Portuguese translation', own: 'Open its room here', rand: 'Another at random',
    by: '“{t}”, SCP-{id}, by {a}, from the SCP Wiki, {d}. CC BY-SA 3.0; this summary is under the same licence.', posted: '“{t}”, SCP-{id}, from the SCP Wiki. Page posted by {a} on {d}; the original’s licence box has the final word on authorship. CC BY-SA 3.0; this summary is under the same licence.',
    cov: 'The cover is drawn by SCPVerse: by hand for the most loved files, by class and subject for the others.', src: 'List from scp-data and the wiki, {d}.', orig: 'Original title: {t}',
    ixL: 'Every file on the main list: {n} of them. Search by number, name, author or theme.', ixP: 'Number, name or theme', cls: 'Class', any: 'Any class', n: '{n} files', best: 'Most loved by readers', nothing: 'No file matches.', back: 'Clear the search',
    mine: 'My folder', mineL: 'Everything here is kept in this browser and goes nowhere else.', mineA: 'Kept in this browser and in your account. What a page says stays in this browser stays here.', last: 'Where you stopped', go: 'Go on reading', favs: 'Kept files', favN: 'Nothing kept yet. The bookmark at the top of each file puts it here.',
    seen: 'Opened files', seenN: 'You have not opened any file yet.', met: 'Classes you have met', grp: 'Groups you have met', grpN: 'None yet. Groups show up in the files they touched.', rep: 'Your reports', bench: 'Examination of SCP-{id}', benchV: '{n} of 6 entries', m914: 'SCP-914 test log', m914V: '{n} of 30 results', repN: 'No reports yet.', find: 'Find a file', wipe: 'Empty my folder', wipeQ: 'Press again to erase everything here', wiped: 'Your folder is empty.', of: '{n} of {t}',
  },
  'pt-BR': {
    themes: 'Temas', hand: 'Com jogo ou cena', reads: 'Com página para ler', readIt: 'Ler a página dela aqui', maybe: 'Você quis dizer', empty: 'Nada por aqui ainda. O que você abrir ou guardar neste site aparece nesta pasta.', begin: 'Tudo em um minuto', rooms: 'Ver o Sítio', nSeen: 'fichas abertas', nRooms: 'salas visitadas', nRec: 'anotações do seu trabalho', recs: 'Anotações do seu trabalho', todo: 'Salas ainda no escuro', know: 'O que o monitor já notou em você', knowL: 'Os sinais do globo puxam para estes temas. Nada sai deste navegador.', knowN: 'Nada ainda. Abra uma ou duas fichas e os sinais passam a seguir o seu gosto.', forget: 'Fazer ele esquecer', forgot: 'Esquecido. Ele começa do zero.', trace: 'Tem alguma coisa grudada em você', trace106: 'Ferrugem do SCP-106. Some em umas seis horas.', trace1370: 'Um robô de sucata saiu da vitrine e anda atrás de você pelo site.', trace529: 'A Josie cochilou com você. Até amanhã ela pode passar pelo canto de uma página.', trace920: 'Você encontrou o Sr. Perdido. Até amanhã ele pode passar por uma página, ainda atrás do endereço.', trace087: 'As batidas na porta do SCP-087. Duram duas semanas.', clean: 'Limpar', move: 'Levar para outro aparelho', moveL: 'Salve este arquivo e abra no outro navegador: as duas pastas se juntam.', out: 'Salvar minha pasta', in: 'Abrir um arquivo salvo', inY: 'Pronto. As duas pastas agora são uma só.', inN: 'Isto não é um arquivo do SCPVerse.',
    sig: 'Sinal captado às {h} UTC, {p}', load: 'Abrindo a gaveta…', fail: 'A gaveta emperrou: a lista não carregou. Recarregue para tentar de novo.', none: 'A lista principal da wiki não tem esta ficha. Confira o número no endereço ou procure pelo nome.', noneGo: 'Procurar nas fichas', all: 'Fichas', more: 'Ver mais', left: 'Faltam {n}',
    rule: 'Regra principal', noRule: 'Ainda não resumimos esta. No original, a regra fica em “Special Containment Procedures”, logo no começo.',
    about: 'O que esperar', aboutNone: 'As etiquetas da wiki dizem pouco sobre esta.', from: 'Pelas etiquetas que ela recebeu na wiki: {x}.',
    care: 'Antes de abrir', careY: 'Ela traz: {x}.', careN: 'Nenhuma das etiquetas que conferimos pede cuidado.', careH: 'As etiquetas da wiki não dizem, mas esta ficha tem um tema pesado. O aviso está mais acima.', heavy: 'Esta ficha tem um tema pesado.', which: 'Qual?', deals: 'Ela fala de {x}.', hush: 'Dizer qual contaria o final.', first: 'Quer algo mais calmo antes?', firstW: 'É ligada a esta ficha e não tem nenhuma dessas etiquetas.', firstF: 'O SCP-999 nunca assustou ninguém.',
    links: 'Fichas que o autor cita', read: 'Ler na wiki (em inglês)', readPt: 'Ler em português', own: 'Abrir a sala dela aqui', rand: 'Sortear outra',
    by: '“{t}”, SCP-{id}, de {a}, da SCP Wiki, {d}. CC BY-SA 3.0; este resumo usa a mesma licença.', posted: '“{t}”, SCP-{id}, da SCP Wiki. Página publicada por {a} em {d}; sobre a autoria, vale o que diz a caixa de licença do original. CC BY-SA 3.0; este resumo usa a mesma licença.',
    cov: 'A capa é desenhada pelo SCPVerse: à mão nas fichas mais votadas, e pela classe e pelo assunto nas outras.', src: 'Lista do scp-data e da wiki, de {d}.', orig: 'Título original: {t}',
    ixL: 'Todas as fichas da lista principal: {n}. Procure por número, nome, autor ou tema.', ixP: 'Número, nome ou tema', cls: 'Classe', any: 'Qualquer classe', n: '{n} fichas', best: 'As preferidas dos leitores', nothing: 'Nenhuma ficha combina.', back: 'Limpar a busca',
    mine: 'Minha pasta', mineL: 'Tudo aqui fica guardado neste navegador e não vai para nenhum outro lugar.', mineA: 'Guardado neste navegador e na sua conta. O que uma página diz que fica neste navegador fica só aqui.', last: 'Onde você parou', go: 'Continuar lendo', favs: 'Fichas guardadas', favN: 'Nada guardado ainda. O marcador no topo de cada ficha põe ela aqui.',
    seen: 'Fichas abertas', seenN: 'Você ainda não abriu nenhuma ficha.', met: 'Classes que você já conheceu', grp: 'Grupos que você já conheceu', grpN: 'Nenhum ainda. Os grupos aparecem nas fichas em que se meteram.', rep: 'Seus relatórios', bench: 'Exame do SCP-{id}', benchV: '{n} de 6 anotações', m914: 'Registro de testes do SCP-914', m914V: '{n} de 30 resultados', repN: 'Nenhum relatório ainda.', find: 'Procurar uma ficha', wipe: 'Esvaziar minha pasta', wipeQ: 'Aperte de novo para apagar tudo daqui', wiped: 'Sua pasta está vazia.', of: '{n} de {t}',
  },
}
const put = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(o[k])).replace(/^1 (file|ficha)s$/, '1 $1')
const list = (a: string[], L: Lang) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')}${L === 'en' ? ' and ' : ' e '}${a[a.length - 1]}`)
const day = (d: string, L: Lang) => new Date(`${d}T12:00:00`).toLocaleDateString(L, { day: 'numeric', month: 'long', year: 'numeric' })
/** U9: a tag on the covers that open a page of their own. */
const madeOf = (id: string, L: Lang) => {
  const r = rooms.find((x) => x.href === `/scp/${id}`)
  if (!r && toRead(id)) return `<i class="cv-m">${L === 'en' ? 'To read' : 'Para ler'}${minutesOf(id) ? `, ${minutesOf(id)} min` : ''}</i>`
  return r ? `<i class="cv-m">${L === 'en' ? 'Has a room' : 'Tem sala própria'}</i>` : ''
}
/** R20 and C5: a stamp on the ones that were already opened. SCP-055 never gets one (src/ui/stamp.ts). */
const stampOf = (id: string, seen: Record<string, unknown>, L: Lang) => (seen[id] ? stampHtml(id, L) : '')
export const shelf = (rows: FileRow[], L: Lang, tag = true, seen = getMine().seen) =>
  `<ul class="sh">${rows.map((f) => `<li><a href="${hrefOf(f.id)}"><span class="cv">${cover(f)}${tapeMark(f.id)}${tag ? madeOf(f.id, L) : minutesOf(f.id) ? `<i class="cv-m">${minutesOf(f.id)} min</i>` : ''}${stampOf(f.id, seen, L)}</span><b${L === 'pt-BR' && !f.pt ? ' lang="en"' : ''}>${esc(titleOf(f, L))}</b></a></li>`).join('')}</ul>`

/** Shared shell: bar, language, data loading. */
function shell(titleFn: (L: Lang) => string, paint: (main: HTMLElement, d: Files, L: Lang) => void, click?: (e: MouseEvent, repaint: () => void) => void, here: Here = 'files', load: () => Promise<Files> = loadFiles): View {
  const root = document.createElement('div')
  root.className = 'fl'
  root.innerHTML = `${topbar(here)}<main id="main" tabindex="-1"></main>${foot()}`
  const main = root.querySelector('main')!
  let off: (() => void)[] = []
  let data: Files | null = null
  let alive = true
  const draw = () => {
    if (data) paint(main, data, getLang())
    else main.innerHTML = `<div class="fl-p"><p role="status">${T[getLang()].load}</p></div>`
  }
  return {
    el: root,
    title: () => `${titleFn(getLang())} · SCPVerse`,
    mount() {
      applyI18n(root)
      draw()
      off = [bindTopbar(root), onLang(draw)]
      window.addEventListener('scpverse:mine', draw)
      off.push(() => window.removeEventListener('scpverse:mine', draw))
      root.addEventListener('click', (e) => {
        const f = (e.target as HTMLElement).closest<HTMLElement>('[data-fav]')
        if (f) {
          toggleFav(f.dataset.fav!)
          f.outerHTML = favButton(f.dataset.fav!)
          root.querySelector<HTMLElement>('[data-fav]')?.focus()
        } else click?.(e, draw)
      })
      load().then(
        (d) => {
          data = d
          if (alive) draw()
        },
        () => alive && (main.innerHTML = `<div class="fl-p"><p role="alert">${T[getLang()].fail}</p></div>`),
      )
    },
    unmount() {
      alive = false
      off.forEach((f) => f())
    },
  }
}

/** M8: the alert that brought the visitor here, for as long as they stay on this file. */
interface Sig { id: string; at: string; pos: [number, number]; why?: Record<Lang, string> }
function signalOf(id: string): Sig | null {
  try {
    const s = JSON.parse(sessionStorage.getItem('scpverse.sig') ?? 'null') as Sig | null
    return s?.id === id ? s : null
  } catch {
    return null
  }
}

export function fileView(param: string): View {
  const id = /^\d+$/.test(param) ? param.replace(/^0+(?=\d{3})/, '').padStart(3, '0') : param
  let counted = false
  return shell(
    () => `SCP-${id}`,
    (main, d, L) => {
      const s = T[L]
      const f = d.byId.get(id)
      if (!f) {
        main.innerHTML = `<div class="fl-p"><h1>SCP-${esc(id)}</h1><p class="fl-l">${s.none}</p><p class="fi-go"><a class="b" href="/files">${s.noneGo}</a></p></div>`
        // SCP-920 is lost at every address that leads nowhere
        const near = nearest(pageAt(), L).catch(() => null)
        void near.then((n) => main.querySelector('.fi-go') && guessWay(main.querySelector<HTMLElement>('.fi-go')!, n, L))
        void import('./lost-920').then((m) => { if (main.isConnected) m.meet(main, { near }) }, () => {})
        return
      }
      if (!counted) markSeen(id)
      counted = true
      const sig = signalOf(id)
      const [w, k] = inksOf(f.cls)
      const hook = hookOf(id, L)
      const rule = ruleOf(id, L)
      const care = caresOf(f)
      const words = f.tags.filter((t) => TAG[t] && !CARE[t]).slice(0, 6).map((t) => word(TAG, t, L))
      const refs = f.refs.map((r) => d.byId.get(r)!).sort((a, b) => b.rating - a.rating)
      const heavy = HEAVY[id] ?? []
      const grave = heavy.length > 0 || HUSH.has(id)
      const calm = care.length || grave ? (refs.find((r) => !caresOf(r).length && !HEAVY[r.id] && !HUSH.has(r.id)) ?? null) : null
      const own = scps.find((x) => x.id === id && x.route)
      const cl = acsOpen(id)
      const t = titleOf(f, L)
      const o = { t: esc(f.title || `SCP-${id}`), id, a: esc(list(f.authors.map((a) => authorIn(a, L)), L)), d: day(f.date, L) }
      main.innerHTML = `<div class="fi" style="--w:${w};--k:${k}">
        <div class="fi-c">${cover(f)}</div>
        <article class="fi-t">
          ${sig ? `<div class="fi-s"><b>${put(s.sig, { h: sig.at, p: `${Math.abs(sig.pos[0]).toFixed(1)}° ${sig.pos[0] < 0 ? 'S' : 'N'}, ${Math.abs(sig.pos[1]).toFixed(1)}° ${sig.pos[1] < 0 ? 'W' : 'E'}` })}</b>${sig.why ? `<span>${esc(sig.why[L])}</span>` : ''}</div>` : ''}
          <p class="fi-k"><span>SCP-${id}</span>${cl && secret(id) ? `<span>${called(cl.contain, L)}</span>` : f.cls >= 0 ? `<span>${CLASSES[f.cls]}</span>` : ''}${cl ? acsMini(cl, L) : ''}${favButton(id)}</p>
          <h1${t.length > 90 ? ' class="is-long"' : ''}${L === 'pt-BR' && !f.pt ? ' lang="en"' : ''}>${esc(t)}</h1>
          ${L === 'pt-BR' && f.pt && f.title ? `<p class="fi-o">${put(s.orig, { t: `<span lang="en">${esc(f.title)}</span>` })}</p>` : ''}
          ${hook ? `<p class="fi-hk">${esc(hook)}</p>` : ''}
          <div class="fi-r"><h2>${s.rule}</h2>${id === '2521' ? DRAWN(L) : `<p>${esc(rule || s.noRule)}</p>`}</div>
          ${grave ? `<div class="fi-hv">${HUSH.has(id) ? `<p><b>${s.heavy}</b> ${s.hush}</p>` : `<details><summary><b>${s.heavy}</b> <span>${s.which}</span></summary><p>${put(s.deals, { x: list(heavy.map((k) => HEAVY_NAME[k][L]), L) })}</p></details>`}</div>` : ''}
          ${footnotes(id, L)}
          <div class="fi-go">${own ? `<a class="b" href="${own.route}">${s.own}${icons.arrow}</a>` : toRead(id) ? `<a class="b" href="/scp/${id}">${s.readIt}${icons.arrow}</a>` : ''}
            ${L === 'pt-BR' && f.pt ? `<a class="b" href="https://scp-pt-br.wikidot.com/scp-${id}" target="_blank" rel="noopener noreferrer">${s.readPt}${newTab()}${icons.external}</a>` : ''}
            <a class="b${L === 'pt-BR' && f.pt ? ' is-l' : ''}" href="${wikiOf(f)}" target="_blank" rel="noopener noreferrer">${s.read}${newTab()}${icons.external}</a>
            <button type="button" class="b is-l" data-rand>${s.rand}</button></div>
          <section><h2>${s.about}</h2><p>${words.length ? put(s.from, { x: list(words, L) }) : s.aboutNone}</p></section>
          <section><h2>${s.care}</h2><p>${care.length ? put(s.careY, { x: list(care.map((c) => word(CARE, c, L)), L) }) : grave ? s.careH : s.careN}</p>
            ${care.length || grave ? `<p><b>${s.first}</b> <a href="${calm ? hrefOf(calm.id) : '/scp/999'}">${calm ? esc(nameOf(calm, L)) : 'SCP-999'}</a>. ${calm ? s.firstW : s.firstF}</p>` : ''}</section>
          ${crossedBox('fi-cx')}
          ${refs.length ? `<section><h2>${s.links}</h2>${shelf(refs.slice(0, 8), L)}</section>` : ''}
          <footer class="fi-cr"><p>${put(f.sure ? s.by : s.posted, o)}</p><p>${s.cov} ${put(s.src, { d: day(d.date, L) })}</p></footer>
        </article></div>`
      void crossed(main.querySelector<HTMLElement>('[data-cx]'), id, L)
      tellEnd(main, id, L)
      const b = main.querySelector<HTMLElement>('[data-rand]')!
      b.onclick = async () => {
        const told = await loadShortIds()
        // a well-loved one we have words for, or any good one
        const good = d.rows.filter((r) => r.id !== id && (told.has(r.id) || r.rating > 600))
        goPage(hrefOf(good[Math.floor(Math.random() * good.length)].id))
      }
    },
    undefined,
    'files',
    () => Promise.all([loadRows(), loadShort(id)]).then(([d]) => d),
  )
}

/** I4: what a level adds to a file. Ink only: the file is the same for everybody, and one line says where the next note is. */
function footnotes(id: string, L: Lang): string {
  const n = NOTES[id]
  if (!n) return ''
  const k = L === 'en' ? 'en' : 'pt'
  const now = levelNow()
  const has = ([2, 3, 4] as const).filter((l) => n[l])
  const mine = has.filter((l) => l <= now)
  const next = has.find((l) => l > now)
  const w = L === 'en' ? { h: 'Notes from the Site', next: 'There is another note here for level {n}, {r}.', how: 'Your level', by: 'Written by SCPVerse, outside the article.' } : { h: 'Anotações do Sítio', next: 'Há mais uma nota aqui para o nível {n}, {r}.', how: 'Ver o seu nível', by: 'Escritas pelo SCPVerse, fora do artigo.' }
  return `<aside class="fi-n"><h2>${w.h}</h2>${mine.map((l) => `<p class="is-${l}">${esc(n[l]![k])}<span>${esc(LEVELS[l as Level].name[k])}</span></p>`).join('')}${next ? `<p class="fi-nx">${put(w.next, { n: next, r: LEVELS[next].name[k].toLowerCase() })} <a href="/mine">${w.how}</a></p>` : ''}${mine.length ? `<p class="fi-nx">${w.by}</p>` : ''}</aside>`
}

/** SCP-2521 takes whatever is written about it, so its rule is drawn: no writing, no talking, drawing is fine. */
const DRAWN = (L: 'en' | 'pt-BR') => `<svg class="fi-dr" viewBox="0 0 300 84" role="img" aria-label="${L === 'en' ? 'Three drawings: a written page crossed out, a speech balloon crossed out, and a picture with a tick.' : 'Três desenhos: uma folha escrita riscada, um balão de fala riscado e um desenho com um sinal de certo.'}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 8h40v68H14zM24 24h20M24 38h20M24 52h12"/><path d="M4 74 66 10" stroke-width="7"/><path d="M118 14h62v40h-30l-14 16V54h-18zM132 34h.1M149 34h.1M166 34h.1"/><path d="M108 74 188 8" stroke-width="7"/><path d="M228 12h48v48h-48zM234 54l13-20 9 11 6-7 9 16"/><circle cx="263" cy="25" r="3"/><path d="m270 66 9 9 17-21" stroke-width="7"/></svg>`
/** R16: best loved first, and the ones that ask for other files, or for patience, wait at the end. */
const easy = (a: FileRow, b: FileRow) => Number(hard(a.id)) - Number(hard(b.id)) || b.rating - a.rating
/** U9: the files with a page made by hand. */
const handMade = (d: Files) => live.map((s) => d.byId.get(s.id)!).filter(Boolean).sort(easy)

/** The files with a page to read. */
const readable = (d: Files) => Object.keys(READS).filter(toRead).map((id) => d.byId.get(id)!).filter(Boolean).sort(easy)
/** A4: the lists of the index, and how many covers each one starts with. A phone gets the short start; a wide
 *  screen has seven in a row, so it gets whole rows. */
type Row = 'reads' | 'hand' | 'all'
const ROWS: Row[] = ['reads', 'hand', 'all']
const startOf = (k: Row) => (matchMedia('(max-width: 720px)').matches ? 12 : matchMedia('(min-width: 1260px)').matches ? 21 : 24) * (k === 'all' ? 2 : 1)
/** The covers on show and, when there are others, the button that brings them and says how many are left. */
const shelfUpTo = (rows: FileRow[], max: number, k: Row, L: Lang, of: string) =>
  shelf(rows.slice(0, max), L, k === 'all').replace('<ul', `<ul id="ix-${k}"`) + (rows.length > max ? `<p class="ix-mo"><button type="button" class="b is-l" data-more="${k}" aria-controls="ix-${k}">${T[L].more}<span class="sr-only">, ${of}.</span> <span class="ix-lf">${put(T[L].left, { n: (rows.length - max).toLocaleString(L) })}</span></button></p>` : '')

/** Theme, class, how many covers each list shows and the place on the screen: kept in this step of the browser's history, so
 *  Back finds the shelf as it was, and in this tab, for whoever comes back by a link. `at` is the cover that was opened: what
 *  is above it may have changed height, so the page goes back to the cover and not to a number. */
interface Shelf { q: string; cls: number; tag: string; up: Record<Row, number>; y: number; at?: { k: Row; href: string; top: number }; kind?: Kind; fresh?: boolean }
const KEPT = 'scpverse.shelf'
function shelfKept(q: string): Shelf | null {
  const h = (history.state as { shelf?: Shelf } | null)?.shelf
  if (h?.up) return h
  if (!/^\/(file|scp|play)\//.test(cameFrom())) return null
  try {
    const s = JSON.parse(here.get(KEPT) ?? 'null') as Shelf | null
    // the menu may have asked for something else on the way
    return s?.up && s.q === q ? s : null
  } catch {
    return null
  }
}
/** R3: what one can ask for without knowing any number. One kind at a time; `fresh` goes with any of them. */
type Kind = '' | 'game' | 'read' | 'short'
const KINDS: [Exclude<Kind, ''>, string, string][] = [['game', 'With a game', 'Com jogo'], ['read', 'To read', 'Para ler'], ['short', `Up to ${SHORT_READ} minutes`, `Até ${SHORT_READ} minutos`]]
const kindRows = (d: Files, k: Kind, fresh: boolean): FileRow[] => {
  const seen = getMine().seen
  const all = k === 'game' ? handMade(d) : k === 'read' ? readable(d) : k === 'short' ? readable(d).filter((f) => (minutesOf(f.id) ?? 99) <= SHORT_READ) : [...readable(d), ...handMade(d)].sort(easy)
  return fresh ? all.filter((f) => !seen[f.id]) : all
}
const P: Record<Lang, Record<string, string>> = {
  en: { kinds: 'What kind of page', fresh: 'Not opened yet', places: 'On the site', files: 'Files', almost: 'No file has all of those words. These have almost all of them.', close: 'These have almost all of those words.', see: 'See {n}', seenAll: 'You have opened every one of these.', ask: 'What do you want to feel?', askP: 'Behind each door there are five files, in a good order to start.', quiz: 'Let me choose: seven quick questions' },
  'pt-BR': { kinds: 'Que tipo de página', fresh: 'Ainda não abri', places: 'No site', files: 'Fichas', almost: 'Nenhuma ficha tem todas essas palavras. Estas têm quase todas.', close: 'Estas têm quase todas essas palavras.', see: 'Ver {n}', seenAll: 'Você já abriu todas estas.', ask: 'O que você quer sentir?', askP: 'Atrás de cada porta tem cinco fichas, numa ordem que ajuda.', quiz: 'Deixe que eu escolha: sete perguntas rápidas' },
}
/** R14: the question of the page of one minute, asked again to whoever comes back. */
const threeDoors = (L: Lang) => `<section class="ix-d"><div class="ix-dt"><h2>${P[L].ask}</h2><p>${P[L].askP}</p><a class="ix-dq" href="/taste">${P[L].quiz}</a></div><ul class="ix-dd">${DOORS.map((o) => `<li><a href="/trails/${o.id}" aria-label="${o.sign[L]}"><svg viewBox="-10 -12 180 344" aria-hidden="true"><path d="M-10-12h180v344H-10z" fill="#1a110d"/><path d="M0 0h160v332H0z" fill="#ffe2a0"/>${leaf(o, L)}</svg></a></li>`).join('')}</ul></section>`
export function indexView(): View {
  const asked = () => {
    const v = getNote<unknown>('files.q', '')
    return typeof v === 'string' ? v : ''
  }
  let q = asked()
  const was = shelfKept(q)
  const short = (): Record<Row, number> => ({ reads: startOf('reads'), hand: startOf('hand'), all: startOf('all') })
  let cls = was?.cls ?? -2
  let tag = was?.tag ?? ''
  let up = was?.up ?? short()
  let back = was
  // somebody who comes with a search wants its answer, unless they are coming back to a place they had
  let arrive = !was && !!q.trim()
  let kind: Kind = was?.kind ?? ''
  let fresh = was?.fresh ?? false
  const keep = (at?: Shelf['at'], y = scrollY) => {
    const s: Shelf = { q, cls, tag, up, kind, fresh, y: Math.round(y), at }
    history.replaceState({ ...history.state, shelf: s }, '')
    here.set(KEPT, JSON.stringify(s))
  }
  let find = () => {}
  let place = () => {}
  const v = shell(
    (L) => T[L].all,
    (main, d, L) => {
      const s = T[L]
      const p = P[L]
      const left = lastOpen(), leftF = left && d.byId.get(left.id)
      main.innerHTML = `<div class="fl-p"><div class="ix-top"><div><h1>${s.all}</h1><p class="fl-l">${put(s.ixL, { n: d.rows.length.toLocaleString(L) })}</p></div>${openFolder(leftF ? titleOf(leftF, L) : undefined)}</div>
        <form class="ix-f" role="search"><label class="sr-only" for="ix-q">${s.ixP}</label><input id="ix-q" type="search" autocomplete="off" placeholder="${s.ixP}" value="${esc(q)}" />
          <label class="sr-only" for="ix-c">${s.cls}</label><select id="ix-c"><option value="-2">${s.any}</option>${CLASSES.map((c, i) => `<option value="${i}"${i === cls ? ' selected' : ''}>${c}</option>`).join('')}</select></form>
        <div class="ix-t ix-k" role="group" aria-label="${p.kinds}">${KINDS.map(([k, en, pt]) => `<button type="button" data-k="${k}">${L === 'en' ? en : pt}</button>`).join('')}<button type="button" data-fresh>${p.fresh}</button></div>
        <div class="ix-t" role="group" aria-label="${s.themes}">${THEMES.map(([t, en, pt]) => `<button type="button" data-t="${t}" aria-pressed="${t === tag}">${L === 'en' ? en : pt}</button>`).join('')}</div>
        <button type="button" class="b ix-go" hidden></button>
        <div class="ix-p"></div>
        <div class="ix-h">${threeDoors(L)}</div>
        <section class="ix-h" data-row="reads"></section>
        <section class="ix-h" data-row="hand"></section>
        <p class="ix-n" role="status" tabindex="-1"></p><p class="ix-w"></p><div class="ix-r"></div><div class="ix-e"></div></div>`
      const own: Record<'reads' | 'hand', [FileRow[], string]> = { reads: [readable(d), s.reads], hand: [handMade(d), s.hand] }
      const fill = (k: 'reads' | 'hand') => {
        const [rows, h] = own[k]
        main.querySelector(`[data-row="${k}"]`)!.innerHTML = rows.length ? `<h2>${h}</h2><p class="ix-c">${put(s.n, { n: rows.length.toLocaleString(L) })}</p>${shelfUpTo(rows, up[k], k, L, h)}` : ''
      }
      /** Another filter: every list goes back to its short start. */
      const shut = () => {
        const was = up
        up = short()
        if (was.reads !== up.reads) fill('reads')
        if (was.hand !== up.hand) fill('hand')
      }
      const run = () => {
        if (!main.isConnected) return
        const picked = !!kind || fresh
        const idle = !q.trim() && cls === -2 && !tag && !picked
        const r = search(picked ? kindRows(d, kind, fresh) : d.rows, q, tag, cls)
        if (picked && !q.trim()) r.rows.sort(easy)
        const spots = q.trim() && !picked && !tag && cls === -2 ? placesFor(q) : []
        // the site itself had the answer: no need to doubt the spelling
        if (spots.length) r.maybe = undefined
        main.querySelector('.ix-p')!.innerHTML = spots.length ? `<h2>${p.places}</h2><ul>${spots.map((o) => `<li><a href="${o.href}"><b>${esc(o.name[L])}</b><span>${esc(o.line[L])}</span></a></li>`).join('')}</ul>` : ''
        main.querySelectorAll<HTMLElement>('.ix-h').forEach((h) => (h.hidden = !idle))
        main.firstElementChild!.classList.toggle('ix-on', !idle)
        main.querySelectorAll<HTMLElement>('[data-t]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === tag)))
        main.querySelectorAll<HTMLElement>('[data-k]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === kind)))
        main.querySelector('[data-fresh]')!.setAttribute('aria-pressed', String(fresh))
        const n = main.querySelector<HTMLElement>('.ix-n')!
        const nothing = fresh && !q.trim() && cls === -2 && !tag ? p.seenAll : s.nothing
        const count = put(s.n, { n: r.rows.length.toLocaleString(L) })
        n.innerHTML = r.maybe ? `${s.nothing} ${s.maybe} <button type="button" class="ix-m">${esc(r.maybe)}</button>` : !r.rows.length ? nothing : r.almost ? p.almost : idle ? s.best : count
        // on a phone: what is switched on, in the words of the filters themselves, and the count for the button
        const lit = [...KINDS.filter(([k]) => k === kind).map(([, en, pt]) => (L === 'en' ? en : pt)), ...(fresh ? [p.fresh] : []), ...THEMES.filter(([t]) => t === tag).map(([, en, pt]) => (L === 'en' ? en : pt)), ...(cls > -2 ? [CLASSES[cls]] : [])]
        main.querySelector('.ix-w')!.textContent = list(lit, L)
        main.querySelector('.ix-go')!.textContent = r.rows.length ? put(p.see, { n: count }) : nothing.replace(/\.$/, '')
        n.querySelector('.ix-m')?.addEventListener('click', () => {
          q = inp.value = r.maybe!
          setNote('files.q', q)
          run()
          inp.focus()
          show()
        })
        main.querySelector('.ix-r')!.innerHTML = shelfUpTo(r.close ? [...r.rows, ...r.close] : r.rows, up.all, 'all', L, idle ? s.best : s.all)
        // the exact ones, then the notice, then the ones with almost every word: one list, so "more" and Back still find them
        if (r.close) main.querySelector('#ix-all')!.children[r.rows.length - 1].insertAdjacentHTML('afterend', `<li class="ix-and">${p.close}</li>`)
        // a search with no answer: the way back comes first, and a little later the card that nobody remembers
        clearTimeout(empty)
        const none = !r.rows.length
        if (none) {
          main.querySelector('.ix-r')!.innerHTML = `<p class="fi-go"><button type="button" class="b" data-clear>${s.back}</button></p>`
          main.querySelector('[data-clear]')!.addEventListener('click', () => { q = ''; setNote('files.q', q); find(); inp.focus({ preventScroll: true }) })
        }
        const spot = main.querySelector<HTMLElement>('.ix-e')!
        if (none && q.trim() && !spot.firstChild) empty = window.setTimeout(() => void import('./files-055').then((m) => { if (spot.isConnected && !search(d.rows, q, tag, cls).rows.length) m.blankCard(spot, L, true) }), 900)
        else if (!none || !q.trim()) spot.replaceChildren()
        if (back) {
          const { y, at } = back
          const a = at && [...main.querySelectorAll<HTMLElement>(`#ix-${at.k} a`)].find((o) => o.getAttribute('href') === at.href)
          scrollTo({ top: a ? scrollY + a.getBoundingClientRect().top - at!.top : y, behavior: 'instant' })
          a?.focus({ preventScroll: true })
        } else if (arrive) show(false)
        // the router has just put the focus on the page: it goes on to the answer
        if (arrive && document.activeElement === main) land()
        keep(back?.at)
        back = null
        arrive = false
        place()
      }
      /** The next Tab after this is the first cover. */
      const land = () => main.querySelector<HTMLElement>('.ix-on .ix-n')?.focus({ preventScroll: true })
      // the field was off the screen when a filter was touched: it must not drop onto the filters
      let loose = false
      /** On a phone the title, the field and the filters fill the screen, so the page goes to what was asked for. The field
       *  stays at the top (files.css). 74 is its height and the paper around it; the site's own answers come above the count. */
      const show = (soft = true) => {
        if (!matchMedia('(max-width: 860px)').matches || !main.querySelector('.ix-on')) return
        loose = false
        const top = scrollY + main.querySelector('.ix-p')!.getBoundingClientRect().top - 74
        scrollTo({ top, behavior: soft && !reducedMotion() ? 'smooth' : 'instant' })
        // the place to keep is where it is going: a smooth scroll has not arrived yet
        keep(undefined, top)
      }
      /** On a phone, while the first covers are still below the screen, a button over the bottom bar says how many there are. */
      place = () => {
        const box = main.firstElementChild!
        // the field holds on again once the filters have gone by, or once it is back in sight
        if (loose && (main.querySelector('.ix-p')!.getBoundingClientRect().top <= 82 || inp.getBoundingClientRect().top >= 8)) loose = false
        box.classList.toggle('ix-loose', loose)
        const first = main.querySelector('#ix-all .cv, .ix-r [data-clear]')?.getBoundingClientRect()
        const floor = document.querySelector('.tabs')?.getBoundingClientRect().top || innerHeight
        main.querySelector<HTMLElement>('.ix-go')!.hidden = !(matchMedia('(max-width: 860px)').matches && box.classList.contains('ix-on') && first && first.top + first.height / 2 > floor)
      }
      /** A filter changes under the finger and the screen stays where it is. */
      const turned = (used: Element) => {
        loose ||= inp.getBoundingClientRect().top < 8
        shut()
        run()
        // unless the button would land on the filter just used: then the page gives only what keeps it in sight
        const go = main.querySelector<HTMLElement>('.ix-go')!
        const over = go.hidden ? 0 : used.getBoundingClientRect().bottom - (go.getBoundingClientRect().top - 8)
        if (over <= 0) return
        const top = scrollY + over
        scrollTo({ top, behavior: reducedMotion() ? 'instant' : 'smooth' })
        keep(undefined, top)
      }
      main.querySelector('.ix-go')!.addEventListener('click', (e) => {
        // by keyboard (no click count) the focus goes along, since the button is about to go
        if (!(e as MouseEvent).detail) main.querySelector<HTMLElement>('.ix-p a, .ix-r .sh a, .ix-r [data-clear]')?.focus({ preventScroll: true })
        show()
      })
      let t = 0
      let empty = 0
      const inp = main.querySelector<HTMLInputElement>('#ix-q')!
      find = () => {
        q = inp.value = asked()
        // a new search from the menu looks at everything
        cls = -2
        tag = ''
        kind = ''
        fresh = false
        main.querySelector<HTMLSelectElement>('#ix-c')!.value = '-2'
        shut()
        run()
        show(false)
        land()
      }
      const typed = () => {
        clearTimeout(t)
        t = 0
        setNote('files.q', q)
        run()
      }
      inp.addEventListener('input', () => {
        q = inp.value
        shut()
        clearTimeout(t)
        t = window.setTimeout(typed, 160)
      })
      main.querySelector<HTMLSelectElement>('#ix-c')!.addEventListener('change', (e) => {
        cls = Number((e.target as HTMLSelectElement).value)
        turned(e.target as Element)
      })
      main.querySelector('.ix-k')!.addEventListener('click', (e) => {
        const b = (e.target as HTMLElement).closest<HTMLElement>('button')
        if (!b) return
        if (b.dataset.k) kind = b.dataset.k === kind ? '' : (b.dataset.k as Kind)
        else fresh = !fresh
        turned(b)
      })
      main.querySelector('.ix-t:not(.ix-k)')!.addEventListener('click', (e) => {
        const b = (e.target as HTMLElement).closest<HTMLElement>('[data-t]')
        if (!b) return
        tag = b.dataset.t === tag ? '' : b.dataset.t!
        turned(b)
      })
      main.firstElementChild!.addEventListener('click', (e) => {
        const k = (e.target as HTMLElement).closest<HTMLElement>('[data-more]')?.dataset.more as Row | undefined
        if (!k) return
        const from = up[k]
        up = { ...up, [k]: from + startOf('all') }
        if (k === 'all') run()
        else {
          fill(k)
          keep()
        }
        // the first of the new ones takes the place of the button
        main.querySelectorAll<HTMLElement>(`#ix-${k} a`)[from]?.focus({ preventScroll: true })
      })
      fill('reads')
      fill('hand')
      main.querySelector('form')!.addEventListener('submit', (e) => {
        e.preventDefault()
        // Enter can come before the last letters were searched for
        if (t) typed()
        const phone = matchMedia('(max-width: 860px)').matches
        main.querySelector<HTMLElement>('.ix-p a, .ix-r .sh a')?.focus({ preventScroll: phone })
        show()
      })
      run()
    },
    (e) => {
      const a = (e.target as HTMLElement).closest('a')
      if (!a) return
      const k = ROWS.find((n) => a.closest(`#ix-${n}`))
      keep(k && { k, href: a.getAttribute('href')!, top: Math.round(a.getBoundingClientRect().top) })
    },
  )
  // the menu can search again while this page is open
  const again = () => find()
  const moved = () => place()
  return {
    ...v,
    mount() {
      v.mount()
      window.addEventListener('scpverse:find', again)
      window.addEventListener('scroll', moved, { passive: true })
      window.addEventListener('resize', moved)
    },
    unmount() {
      window.removeEventListener('scpverse:find', again)
      window.removeEventListener('scroll', moved)
      window.removeEventListener('resize', moved)
      v.unmount()
    },
  }
}

/** What used to be three big numbers, as a person would say it. */
function sum(L: Lang, files: number, places: number, notes: number): string {
  const n = (v: number, one: string, many: string) => `<b>${v.toLocaleString(L)}</b> ${v === 1 ? one : many}`
  return L === 'en'
    ? `You have opened ${n(files, 'file', 'files')}, been to ${n(places, 'room', 'rooms')} and left ${n(notes, 'note', 'notes')} on your work.`
    : `Você abriu ${n(files, 'ficha', 'fichas')}, passou por ${n(places, 'sala', 'salas')} e deixou ${n(notes, 'anotação', 'anotações')} de trabalho.`
}

export function mineView(): View {
  let armed = 0
  let said: '' | 'inY' | 'inN' = ''
  let card: ReturnType<typeof badge> | null = null
  let lead = () => {}
  let refresh = () => {}
  const onSector = () => refresh()
  const page = shell(
    (L) => T[L].mine,
    (main, d, L) => {
      const s = T[L]
      const m = getMine()
      const get = (ids: string[]) => ids.map((i) => d.byId.get(i)).filter((x): x is FileRow => !!x)
      const seen = get(Object.entries(m.seen).filter(([i]) => i !== '055').sort((a, b) => b[1].at - a[1].at).map(([i]) => i))
      const last = getNote<{ p: string; y: number } | null>('last', null)
      // nobody remembers having been to SCP-055, the folder included
      const lf = typeof last?.p === 'string' && !last.p.endsWith('/055') ? d.byId.get(last.p.split('/').pop()!) : null
      const favs = get([...m.fav].reverse())
      const been = getNote<Record<string, number>>('been', {})
      const was = (r: Room) => !!been[r.href] || !!m.seen[r.href.match(/^\/scp\/(.+)/)?.[1] ?? '']
      const known = rooms.filter((r) => r.href !== '/scp/055')
      const done = known.filter(was)
      const todo = known.filter((r) => !was(r))
      const recs = known.map((r) => ({ r, t: recordText(slug(r.href), L) })).filter((x) => x.t)
      const met = CLASSES.map((c, i) => ({ c, i, n: seen.filter((f) => f.cls === i).length })).filter((x) => x.n)
      const groups = Object.keys(GROUPS).map((g) => ({ g, f: seen.filter((x) => x.tags.includes(g)) })).filter((x) => x.f.length)
      const tile = (r: Room, line: string) => `<li><a class="mt" href="${r.href}"><img src="${import.meta.env.BASE_URL}thumbs/${L === 'en' ? '' : 'pt/'}${slug(r.href)}.webp" alt="" width="640" height="400" loading="lazy" /><b>${esc(r.name[L])}</b><span>${esc(line)}</span></a></li>`
      const none = !seen.length && !done.length && !recs.length
      const held = card?.el.contains(document.activeElement) || card?.desk.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null
      lead = () => { main.querySelector('[data-lead]')!.textContent = none ? s.empty : session().account ? s.mineA : s.mineL }
      main.innerHTML = `<div class="fl-p mine"><h1>${s.mine}</h1><p class="fl-l" data-lead></p>
        <section data-badge></section>
        ${none ? `<p class="fi-go"><a class="b" href="/first">${s.begin}${icons.arrow}</a><a class="b is-l" href="/rooms">${s.rooms}</a></p>` : `<p class="mi-sum">${sum(L, seen.length, done.length, recs.length)}</p>`}
        ${lf ? `<section><h2>${s.last}</h2><div class="mi-last"><span class="cv">${cover(lf)}</span><div><b>${esc(titleOf(lf, L))}</b><p>${esc(hookOf(lf.id, L))}</p><button type="button" class="b" data-resume>${s.go}${icons.arrow}</button></div></div></section>` : ''}
        <div class="mi-two"><div>${dossier(L)}</div><div>${mail(L)}${sectorCase(L)}</div></div>
        ${pieces(L)}
        ${anyTrace() ? `<section class="mi-t"><h2>${s.trace}</h2><p class="fl-l">${rusting() ? s.trace106 : loose() ? s.trace1370 : strolling() ? s.trace529 : wandering() ? s.trace920 : s.trace087}</p><p class="fi-go"><button type="button" class="b is-l" data-clean>${s.clean}</button></p></section>` : ''}
        ${recs.length ? `<section><h2>${s.recs}</h2><ul class="mts">${recs.map((x) => tile(x.r, x.t!)).join('')}</ul></section>` : ''}
        ${none ? '' : `<section><h2>${s.favs}</h2>${favs.length ? shelf(favs, L) : `<p class="fl-l">${s.favN}</p>`}</section>`}
        ${todo.length && !none ? `<section><h2>${s.todo}</h2><ul class="mts">${todo.slice(0, 8).map((r) => tile(r, r.line[L])).join('')}</ul></section>` : ''}
        ${none ? '' : `<section class="mi-k"><h2>${s.know}</h2><p class="fl-l" data-know></p><ul class="mi-w"></ul><p class="fi-go"><button type="button" class="b is-l" data-forget hidden>${s.forget}</button></p></section>`}
        ${met.length ? `<section><h2>${s.met}</h2><ul class="mi-g">${met.map((x) => `<li><b>${x.c}</b><span class="bar" style="--w:${inksOf(x.i)[0]}"><i style="width:${(x.n / Math.max(...met.map((y) => y.n))) * 100}%"></i></span><span>${put(s.n, { n: x.n })}</span></li>`).join('')}</ul></section>` : ''}
        ${groups.length ? `<section><h2>${s.grp}</h2><ul class="mi-g">${groups.map((x) => `<li><b>${GROUPS[x.g]}</b><span>${x.f.map((f) => `<a href="${hrefOf(f.id)}">SCP-${f.id}</a>`).join(', ')}</span></li>`).join('')}</ul></section>` : ''}
        ${seen.length ? `<section><h2>${s.seen}</h2>${shelf(seen.slice(0, 24), L)}</section>` : ''}
        <section class="mi-move"${session().account ? ' hidden' : ''}><h2>${s.move}</h2><p class="fl-l">${s.moveL}</p><p class="fi-go"><button type="button" class="b is-l" data-out>${s.out}</button><label class="b is-l">${s.in}<input type="file" accept="application/json,.json" class="sr-only" data-in /></label></p><p class="mi-s" role="status">${said && s[said]}</p></section>
        <p class="fi-go mi-x"><a class="b" href="/files">${s.find}</a>${none ? '' : `<button type="button" class="b is-l" data-wipe>${armed ? s.wipeQ : s.wipe}</button>`}</p><section data-desk hidden></section></div>`
      // the badge is the same element from one drawing to the next: what is typed in it, and the focus, survive
      card ??= badge(() => { lead(); refresh() })
      main.querySelector('[data-badge]')!.replaceWith(card.el)
      main.querySelector('[data-desk]')!.replaceWith(card.desk)
      // the parts that depend on who is signed in, or on the sector, are drawn again by themselves
      refresh = () => {
        const swap = (q: string, html: string) => {
          const old = main.querySelector(q)
          if (old) html ? (old.outerHTML = html) : old.remove()
        }
        swap('.ds', dossier(getLang()))
        const cs = sectorCase(getLang())
        if (main.querySelector('.cs')) swap('.cs', cs)
        else if (cs) main.querySelector('.mi-two > :last-child')?.insertAdjacentHTML('beforeend', cs)
        main.querySelector<HTMLElement>('.mi-move')?.toggleAttribute('hidden', !!session().account)
        void askSectors(refresh)
      }
      void askSectors(refresh)
      held?.focus({ preventScroll: true })
      lead()
      main.querySelectorAll<HTMLImageElement>('.mt img').forEach((i) => i.addEventListener('error', () => (i.style.visibility = 'hidden')))
      const know = main.querySelector<HTMLElement>('[data-know]')
      if (know) void ready().then(() => {
        const w = themeWords(L, 6)
        know.textContent = w.length ? s.knowL : s.knowN
        main.querySelector('.mi-w')!.innerHTML = w.map((x) => `<li>${esc(x)}</li>`).join('')
        main.querySelector<HTMLElement>('[data-forget]')!.hidden = !w.length
      })
      main.querySelector<HTMLInputElement>('[data-in]')!.addEventListener('change', async (e) => {
        const f = (e.target as HTMLInputElement).files?.[0]
        if (!f) return
        const ok = await loadFile(f)
        said = ok ? 'inY' : 'inN'
        window.dispatchEvent(new Event('scpverse:mine'))
        main.querySelector<HTMLElement>('[data-in]')?.focus({ preventScroll: true })
      })
    },
    (e, repaint) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('button')
      if (b?.matches('[data-resume]')) {
        const l = getNote<{ p: string; y: number } | null>('last', null)!
        sessionStorage.setItem('scpverse.y', String(l.y))
        goPage(l.p)
      } else if (b?.matches('[data-out]')) saveFile()
      else if (b?.matches('[data-file-memo], [data-file-call]')) {
        if (b.dataset.fileCall) fileCall(b.dataset.fileCall)
        else fileMemo()
        const box = b.closest('section')!
        box.outerHTML = mail(getLang())
        document.querySelector<HTMLElement>('.ml h2')?.scrollIntoView({ block: 'nearest' })
      } else if (b?.matches('[data-clean]')) {
        wipe()
        // and nobody else drops in today
        notToday()
        window.dispatchEvent(new Event('scpverse:trace'))
        repaint()
      } else if (b?.matches('[data-forget]')) {
        const s = b.closest('section')!
        forget()
        s.querySelector('[data-know]')!.textContent = T[getLang()].forgot
        s.querySelector('.mi-w')!.innerHTML = ''
        b.hidden = true
      }
      else if (b?.matches('[data-wipe]')) {
        window.clearTimeout(armed)
        if (!armed) {
          b.textContent = T[getLang()].wipeQ
          armed = window.setTimeout(() => {
            armed = 0
            const w = document.querySelector('[data-wipe]')
            if (w) w.textContent = T[getLang()].wipe
          }, 6000)
        } else {
          if (session().account) void emptyFolder()
          else clearMine()
          try { [...Object.keys(EXTRA), 'scpverse.arquivo'].forEach((k) => localStorage.removeItem(k)) } catch { /* storage blocked */ }
          armed = 0
          said = ''
          repaint()
          window.scrollTo(0, 0)
          document.getElementById('main')?.focus({ preventScroll: true })
        }
      }
    },
    'mine',
  )
  return {
    ...page,
    mount() { page.mount(); window.addEventListener('scpverse:sector', onSector) },
    unmount() { window.removeEventListener('scpverse:sector', onSector); card?.stop(); page.unmount() },
  }
}
