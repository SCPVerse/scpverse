// A13: two files next to each other, like the poster of a match. The question is which one is harder to contain,
// and the answer comes from the class alone; when the class cannot tell, the page says so.
import { addressOf } from '../../address'
import './compare.css'
import './compare-more.css'
import { CARE, CLASSES, GROUPS, hookOf, hrefOf, loadFiles, nameOf, TAG, titleOf, word, type FileRow, type Files, wikiOf } from '../../data/files'
import { howTo, known, PAIRS, RANK, SAYS } from '../../data/compare'
import { search } from '../../data/search'
import { hush, note } from '../../audio/sound'
import type { Lang } from '../../i18n'
import type { View } from '../../router'
import { reducedMotion } from '../../ui/calm'
import { cover, inksOf } from '../../ui/cover'
import { icons } from '../../ui/icons'
import { put, room, tr } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { authorIn } from '../../data/scps'

const T = {
  en: {
    h: 'Which one is harder to contain?', lead: 'Put two files side by side. Search on each half, or let us pick.', rand: 'Surprise me', swap: 'Swap sides', play: 'The house you filled',
    pick: ['File on the left', 'File on the right'], ph: 'Number or name', none: 'No file found. Try the number.', cls: 'Class {c}', noCls: 'No class',
    row: { cls: 'Class', rule: 'How to contain it', year: 'Year', votes: 'Votes', by: 'Written by', posted: 'Posted by' }, noRule: 'We have not summed up this one yet.', noRule2: 'See it in the article', tab: ' (opens in a new tab)',
    open: 'Open the file', none2: 'No summary of ours for this file yet.',
    win: 'SCP-{a}, going by the class', tie: 'It is a tie', tieP: 'Both are {c}, so the class does not separate them.', tie0: 'Neither one: there is nothing left to contain.', unk: 'The class does not answer this one', same: 'It is the same file on both sides',
    sameP: 'Choose another one and we will compare them.', vote: 'Break the tie yourself. Read the two rules above: which one would you rather not look after?', mine: 'You would rather not look after SCP-{a}. The class still says it is a tie.', undo: 'Back to the tie',
    note: 'The class measures how much work it is to contain something. It does not say how dangerous it is.',
    com: 'What they have in common', no: 'Nothing that we could find: no link, author, year, class or theme in common.', link: 'The file of SCP-{a} has a link to SCP-{b}.', links: 'Each file has a link to the other.', third: 'Both link to {x}.',
    auth: 'The same author: {x}.', year: 'Both pages are from {x}.', class: 'Both are {x}.', theme: 'In both of them: {x}.', care: 'Both ask for care: {x}.', group: 'Both involve the same group: {x}.',
    pairs: 'Good pairs to start with', load: 'Bringing the files…', err: 'The files did not load. Check your connection and open this page again.', bad: 'We did not find SCP-{x}, so here is another pair.',
    src: 'Class, votes, dates and themes from the SCP Wiki, collected on {d}. Dates are when the page was made on Wikidot. Articles by their authors, CC BY-SA 3.0. Summaries by SCPVerse.', and: ' and ', opts: '{n} files found',
  },
  'pt-BR': {
    h: 'Qual é mais difícil de conter?', lead: 'Ponha duas fichas lado a lado. Procure em cada metade ou deixe a escolha com a gente.', rand: 'Me surpreenda', swap: 'Trocar os lados', play: 'A casa que você montou',
    pick: ['Ficha da esquerda', 'Ficha da direita'], ph: 'Número ou nome', none: 'Nenhuma ficha encontrada. Tente o número.', cls: 'Classe {c}', noCls: 'Sem classe',
    row: { cls: 'Classe', rule: 'Como conter', year: 'Ano', votes: 'Votos', by: 'Quem escreveu', posted: 'Quem postou' }, noRule: 'Ainda não resumimos esta regra.', noRule2: 'Ver no artigo', tab: ' (abre em outra aba)',
    open: 'Abrir a ficha', none2: 'Ainda não temos um resumo desta ficha.',
    win: 'SCP-{a}, pela classe', tie: 'Deu empate', tieP: 'Os dois são {c}, então a classe não separa um do outro.', tie0: 'Nenhum dos dois: não sobrou nada para conter.', unk: 'Desta vez a classe não responde', same: 'É a mesma ficha dos dois lados',
    sameP: 'Escolha outra e a gente compara.', vote: 'Desempate você. Leia as duas regras acima: de qual deles você não queria cuidar?', mine: 'Você não queria cuidar do SCP-{a}. Pela classe, continua empatado.', undo: 'Voltar ao empate',
    note: 'A classe mede o trabalho que dá para conter. Ela não diz o tamanho do perigo.',
    com: 'O que eles têm em comum', no: 'Nada que a gente tenha achado: nem link, nem autor, nem ano, nem classe, nem tema.', link: 'A ficha do SCP-{a} tem um link para o SCP-{b}.', links: 'Cada ficha tem um link para a outra.', third: 'As duas têm link para {x}.',
    auth: 'O mesmo autor: {x}.', year: 'As duas páginas são de {x}.', class: 'Os dois são {x}.', theme: 'Nas duas fichas: {x}.', care: 'As duas pedem cuidado: {x}.', group: 'As duas envolvem o mesmo grupo: {x}.',
    pairs: 'Bons pares para começar', load: 'Trazendo as fichas…', err: 'As fichas não carregaram. Confira a conexão e abra esta página de novo.', bad: 'Não achamos o SCP-{x}, então aqui vai outro par.',
    src: 'Classe, votos, datas e temas da SCP Wiki, colhidos em {d}. A data é a de criação da página no Wikidot. Artigos de seus autores, CC BY-SA 3.0. Resumos do SCPVerse.', and: ' e ', opts: '{n} fichas encontradas',
  },
}
const NOBODY = /^(unknown author|anonymous|staff|scp wiki staff)$/i
const people = (f: FileRow) => f.authors.flatMap((a) => a.split(/\s*(?:,|&| and )\s*/)).filter((a) => a && !NOBODY.test(a))
const fix = (x: string) => (/^\d+$/.test(x) ? x.replace(/^0+(?=\d{3})/, '').padStart(3, '0') : x)

/** /compare is the house you filled (src/views/house/index.ts). /compare/fichas and /compare/173-096: this table. */
export function compareView(ab = ''): View {
  if (!/^\d{1,4}-\d{1,4}$/.test(ab)) ab = 'fichas'
  const m = /^(\d{1,4})-(\d{1,4})$/.exec(ab)
  let ids: [string, string] = m ? [fix(m[1]), fix(m[2])] : ['173', '096']
  let bad = ''
  let data: Files | null = null
  let failed = false
  let vote = -1
  return room('cmp', tr('Side by side', 'Lado a lado'), (main, L, end) => {
    const s = T[L]
    let dead = false
    end(() => { dead = true })
    const start = () => {
      if (dead) return
      if (failed || !data) return void (main.innerHTML = `<p class="cm-ld" role="alert">${s.err}</p>`)
      ids = ids.map((id, i) => {
        if (data!.byId.has(id)) return id
        bad ||= id
        return ids[1 - i] === ['173', '096'][i] ? ['173', '096'][1 - i] : ['173', '096'][i]
      }) as [string, string]
      poster(main, L, data, end)
    }
    if (data || failed) return start()
    main.innerHTML = `<p class="cm-ld" role="status">${s.load}</p>`
    loadFiles().then((d) => { data = d }, () => { failed = true }).then(start)
  })

  function poster(main: HTMLElement, L: Lang, d: Files, end: (f: () => void) => void): void {
    const s = T[L]
    const list = (x: string[]) => (x.length < 2 ? (x[0] ?? '') : `${x.slice(0, -1).join(', ')}${s.and}${x[x.length - 1]}`)
    main.innerHTML = `<header class="cm-hd"><div><h1>${s.h}</h1><p>${s.lead}</p></div><p class="cm-do"><a class="cm-b is-l" href="/compare">${s.play}</a><button type="button" class="cm-b" data-rand>${s.rand}</button><button type="button" class="cm-b is-l" data-swap>${s.swap}</button></p></header>
      <p class="cm-bad" role="status">${bad ? put(s.bad, { x: esc(bad) }) : ''}</p>
      <div class="cm-tape">${[0, 1].map((i) => `<section class="cm-h" data-i="${i}"><div class="cm-q"><label for="cmq${i}">${s.pick[i]}</label><input id="cmq${i}" type="text" role="combobox" aria-expanded="false" aria-controls="cml${i}" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="${s.ph}" /><ul id="cml${i}" role="listbox" aria-label="${s.pick[i]}" hidden></ul></div><div class="cm-in"></div></section>`).join('')}
        <span class="cm-x" aria-hidden="true">×</span></div>
      <section class="cm-ans"><div class="cm-sc" aria-hidden="true"></div><div class="cm-vd"></div></section>
      <section class="cm-com"></section>
      <section class="cm-pr"><h2>${s.pairs}</h2><ul>${PAIRS.map(([a, b, en, pt], i) => `<li><button type="button" data-pair="${i}"><span class="cm-pc">${cover(d.byId.get(a)!)}${cover(d.byId.get(b)!)}</span><b>${a} × ${b}</b><span>${L === 'en' ? en : pt}</span></button></li>`).join('')}</ul></section>
      <p class="cm-by">${put(s.src, { d: new Date(`${d.date}T00:00Z`).toLocaleDateString(L === 'en' ? 'en-GB' : L, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) })}</p>`
    bad = ''
    const q = <E extends Element = HTMLElement>(x: string) => main.querySelector<E>(x)!
    const halves = [...main.querySelectorAll<HTMLElement>('.cm-h')]
    const inputs = halves.map((h) => h.querySelector('input')!)
    const row = (i: number) => d.byId.get(ids[i])!

    const half = (i: number) => {
      const f = row(i)
      const [bg, ink] = f.cls === 0 ? ['#176848', '#f6e9cb'] : f.cls === 4 ? ['#1b181a', '#ff6a55'] : inksOf(f.cls) // a little more contrast for small text
      // same class on both sides: the right half goes to paper
      const flip = i === 1 && row(0).cls === f.cls
      halves[i].style.setProperty('--w', flip ? '#f6e9cb' : bg)
      halves[i].style.setProperty('--k', flip ? ([1, 6, 7, 9].includes(f.cls) ? '#1d1a16' : bg) : ink)
      const t = titleOf(f, L)
      const rule = howTo(f.id, L)
      const hook = hookOf(f.id, L)
      const r = s.row
      const wiki = L === 'pt-BR' && f.pt ? `https://scp-pt-br.wikidot.com/scp-${f.id}` : wikiOf(f)
      halves[i].querySelector('.cm-in')!.innerHTML = `<p class="cm-n${f.id.length > 3 ? ' is-4' : ''}"><span class="sr-only">SCP-</span>${f.id}</p>
        <div class="cm-who"><a class="cm-cv" href="${hrefOf(f.id)}" tabindex="-1" aria-hidden="true">${cover(f)}</a><div><h2${L === 'pt-BR' && !f.pt && f.title ? ' lang="en"' : ''}>${esc(t)}</h2><p>${esc(hook || s.none2)}</p><a class="cm-op" href="${hrefOf(f.id)}">${s.open}<span class="sr-only"> SCP-${f.id}</span>${icons.arrow}</a></div></div>
        <dl><div><dt>${r.cls}</dt><dd class="is-big">${f.cls >= 0 ? CLASSES[f.cls] : s.noCls}</dd></div>
          <div><dt>${r.rule}</dt><dd>${rule ? esc(rule) : `${s.noRule} <a href="${wiki}" target="_blank" rel="noopener noreferrer">${s.noRule2}<span class="sr-only">${s.tab}</span></a>`}</dd></div>
          <div><dt>${r.year}</dt><dd class="is-big">${f.date.slice(0, 4)}</dd></div>
          <div><dt>${r.votes}</dt><dd class="is-big">${f.rating.toLocaleString(L)}</dd></div>
          <div><dt>${f.sure ? r.by : r.posted}</dt><dd>${esc(list(f.authors.map((a) => authorIn(a, L)))) || '…'}</dd></div></dl>`
      inputs[i].value = nameOf(f, L)
    }
    // the rows of the two halves line up, like a table
    const level = () => {
      const [a, b] = halves.map((h) => [h.querySelector<HTMLElement>('.cm-who')!, ...h.querySelectorAll<HTMLElement>('dl > div')])
      a.forEach((x, k) => {
        x.style.minHeight = b[k].style.minHeight = ''
        const t = Math.max(x.offsetHeight, b[k].offsetHeight)
        x.style.minHeight = b[k].style.minHeight = `${t}px`
      })
    }

    const scale = q('.cm-sc')
    const pan = (i: number) => `<g class="cm-pan" style="transform-origin:${i ? 700 : 100}px 96px"><path d="M${i ? 700 : 100} 96l-74 104h148z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M${i ? 610 : 10} 200h180q-14 46-90 46t-90-46z" fill="currentColor"/><g class="cm-wt" data-w="${i}"><rect x="${i ? 640 : 40}" y="146" width="120" height="54"/><text x="${i ? 700 : 100}" y="186" text-anchor="middle"></text></g></g>`
    scale.innerHTML = `<svg viewBox="-20 0 840 400"><path d="M388 90h24l10 262h-44zM290 352h220v26H290z" fill="currentColor"/><g class="cm-beam"><path d="M100 90h600v12H100z" fill="currentColor"/><circle cx="100" cy="96" r="11" fill="currentColor"/><circle cx="700" cy="96" r="11" fill="currentColor"/>${pan(0)}${pan(1)}</g><circle cx="400" cy="96" r="30" fill="currentColor"/><text class="cm-qm" x="400" y="110" text-anchor="middle"></text></svg>`
    const answer = () => {
      const [a, b] = [row(0), row(1)]
      const say = (f: FileRow) => SAYS[f.cls][L === 'en' ? 0 : 1]
      const [ra, rb] = [RANK[a.cls], RANK[b.cls]]
      const same = a.id === b.id
      const open = !same && (ra === undefined || rb === undefined)
      const diff = open || same ? 0 : rb! - ra!
      const tie = !open && !same && !diff
      let lean = Math.sign(diff) * (4 + Math.abs(diff) * 4)
      const about = a.cls === b.cls ? `<p>${say(a)}</p>` : `<p><b>SCP-${a.id}.</b> ${say(a)}</p><p><b>SCP-${b.id}.</b> ${say(b)}</p>`
      let h: string
      let p = about
      if (same) [h, p] = [s.same, `<p>${s.sameP}</p>`]
      else if (open) h = s.unk
      else if (diff) h = put(s.win, { a: diff > 0 ? b.id : a.id })
      else if (!ra) h = s.tie0
      else {
        h = s.tie
        p = `<p>${put(s.tieP, { c: CLASSES[a.cls] })}</p>${about}${vote < 0 ? `<p>${s.vote}</p><p class="cm-vt"><button type="button" class="cm-b" data-vote="0">SCP-${a.id}</button><button type="button" class="cm-b" data-vote="1">SCP-${b.id}</button></p>` : `<p class="cm-my">${put(s.mine, { a: ids[vote] })}</p><p class="cm-vt"><button type="button" class="cm-b is-l" data-vote="-1">${s.undo}</button></p>`}`
        if (vote >= 0) lean = vote ? 4 : -4
      }
      const vd = q('.cm-vd')
      vd.innerHTML = `<h2 tabindex="-1">${h}</h2>${p}<p class="cm-nt">${same ? '' : s.note}</p>`
      scale.style.setProperty('--r', `${lean}deg`)
      scale.classList.toggle('is-mine', tie && vote >= 0)
      scale.querySelector('.cm-qm')!.textContent = open ? '?' : tie ? '=' : ''
      scale.querySelectorAll<SVGGElement>('.cm-wt').forEach((g, i) => {
        g.style.setProperty('--w', halves[i].style.getPropertyValue('--w'))
        g.style.setProperty('--k', halves[i].style.getPropertyValue('--k'))
        g.querySelector('text')!.textContent = ids[i]
      })
    }
    const common = () => {
      const [a, b] = [row(0), row(1)]
      const c: string[] = []
      if (a.id !== b.id) {
        const [ab2, ba] = [a.refs.includes(b.id), b.refs.includes(a.id)]
        if (ab2 && ba) c.push(s.links)
        else if (ab2 || ba) c.push(put(s.link, ab2 ? { a: a.id, b: b.id } : { a: b.id, b: a.id }))
        const who = people(a).filter((x) => people(b).some((y) => y.toLowerCase() === x.toLowerCase()))
        if (who.length && a.sure && b.sure) c.push(put(s.auth, { x: esc(list(who)) }))
        const both = a.tags.filter((t) => b.tags.includes(t))
        const group = both.filter((t) => GROUPS[t]).map((t) => esc(GROUPS[t]))
        const theme = both.filter((t) => TAG[t] && !CARE[t]).map((t) => word(TAG, t, L))
        const care = both.filter((t) => CARE[t]).map((t) => word(CARE, t, L))
        if (theme.length) c.push(put(s.theme, { x: list(theme) }))
        if (group.length) c.push(put(s.group, { x: list(group) }))
        if (care.length) c.push(put(s.care, { x: list(care) }))
        if (a.cls === b.cls && a.cls >= 0) c.push(put(s.class, { x: CLASSES[a.cls] }))
        if (a.date.slice(0, 4) === b.date.slice(0, 4)) c.push(put(s.year, { x: a.date.slice(0, 4) }))
        const third = a.refs.filter((r) => b.refs.includes(r) && r !== a.id && r !== b.id).map((r) => d.byId.get(r)).filter((r) => !!r).sort((x, y) => y.rating - x.rating).slice(0, 3)
        if (third.length) c.push(put(s.third, { x: list(third.map((r) => `<a href="${hrefOf(r.id)}">${esc(nameOf(r, L))}</a>`)) }))
      }
      const e = q('.cm-com')
      e.hidden = a.id === b.id
      e.innerHTML = `<h2>${s.com}</h2>${c.length ? `<ul>${c.map((x) => `<li><p>${x}</p></li>`).join('')}</ul>` : `<p>${s.no}</p>`}`
    }
    const paint = (which: number[]) => {
      // both halves: the colours of one depend on the other
      half(0)
      half(1)
      level()
      answer()
      common()
      if (!which.length || reducedMotion()) return
      which.forEach((i) => {
        halves[i].animate([{ clipPath: i ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 620, easing: 'cubic-bezier(.2,.8,.2,1)' })
        halves[i].querySelector('.cm-n')!.animate([{ transform: `translateX(${i ? 45 : -45}%)` }, { transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.16,1,.3,1)' })
      })
    }
    const set = (a: string, b: string) => {
      const which = [0, 1].filter((i) => ids[i] !== [a, b][i])
      if (!which.length) return
      ids = [a, b]
      vote = -1
      q('.cm-bad').textContent = ''
      history.replaceState(history.state, '', addressOf(`/compare/${a}-${b}`))
      paint(which)
      hush({ f: 500, to: 2400, q: 0.8, dur: 0.3, vol: 0.08 })
      const [ra, rb] = [RANK[row(0).cls] ?? 1, RANK[row(1).cls] ?? 1]
      ;[ra, rb].forEach((r, i) => note({ f: 440 / 2 ** (r / 4), at: 0.25 + i * 0.16, dur: 0.35, vol: 0.09, type: 'triangle', pan: i ? 0.5 : -0.5 }))
    }

    // search on each half
    inputs.forEach((inp, i) => {
      const box = halves[i].querySelector<HTMLElement>('[role=listbox]')!
      let opts: FileRow[] = []
      let on = -1
      const shut = (back = true) => {
        box.hidden = true
        inp.setAttribute('aria-expanded', 'false')
        inp.removeAttribute('aria-activedescendant')
        if (back) inp.value = nameOf(row(i), L)
      }
      const mark = (n: number) => {
        on = n
        ;[...box.children].forEach((e, k) => e.setAttribute('aria-selected', String(k === n)))
        if (n < 0) return inp.removeAttribute('aria-activedescendant')
        inp.setAttribute('aria-activedescendant', box.children[n].id)
        box.children[n].scrollIntoView({ block: 'nearest' })
      }
      const fill = (text: string) => {
        opts = (text.trim() ? search(d.rows, text).rows : known().map((id) => d.byId.get(id)!).filter(Boolean).sort((a, b) => b.rating - a.rating)).filter((f) => f.id !== ids[1 - i]).slice(0, 8)
        box.innerHTML = opts.length ? opts.map((f, k) => `<li role="option" id="cmo${i}-${k}" data-id="${f.id}" aria-selected="false"><b>${f.id}</b><span>${esc(titleOf(f, L))}</span></li>`).join('') : `<li class="is-none" role="option" aria-disabled="true" aria-selected="false">${s.none}</li>`
        box.hidden = false
        inp.setAttribute('aria-expanded', 'true')
        mark(opts.length && text.trim() ? 0 : -1)
      }
      const take = (id: string) => {
        shut(false)
        if (i) set(ids[0], id)
        else set(id, ids[1])
        inp.value = nameOf(row(i), L)
        inp.select()
      }
      inp.addEventListener('focus', () => inp.select())
      inp.addEventListener('click', () => { if (box.hidden) fill('') })
      inp.addEventListener('input', () => fill(inp.value))
      inp.addEventListener('blur', () => shut())
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault()
          if (box.hidden) return fill('')
          if (opts.length) mark((on + (e.key === 'ArrowDown' ? 1 : on < 0 ? 0 : -1) + opts.length) % opts.length)
        } else if (e.key === 'Enter' && !box.hidden && opts[on]) take(opts[on].id)
        else if (e.key === 'Escape' && !box.hidden) {
          e.stopPropagation()
          shut()
        }
      })
      box.addEventListener('pointerdown', (e) => e.preventDefault())
      box.addEventListener('click', (e) => {
        const li = (e.target as Element).closest<HTMLElement>('[data-id]')
        if (li) take(li.dataset.id!)
      })
    })
    const ears = new AbortController()
    end(() => ears.abort()) // <main> outlives a change of language
    main.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('[data-rand],[data-swap],[data-pair],[data-vote]')
      if (!b) return
      if ('swap' in b.dataset) set(ids[1], ids[0])
      else if (b.dataset.pair) {
        const [x, y] = PAIRS[+b.dataset.pair]
        set(x, y)
        q('.cm-tape').scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
        inputs[0].focus({ preventScroll: true })
      } else if (b.dataset.vote) {
        vote = +b.dataset.vote
        answer()
        if (vote >= 0) note({ f: 330, to: 220, dur: 0.3, vol: 0.09, type: 'triangle', pan: vote ? 0.5 : -0.5 })
        main.querySelector<HTMLElement>('.cm-vt button')?.focus({ preventScroll: true })
      } else {
        // two files we have words for, with a theme in common when there is one
        const pool = known().map((id) => d.byId.get(id)!).filter((f) => f && !ids.includes(f.id))
        const any = <X,>(x: X[]) => x[Math.floor(Math.random() * x.length)]
        const a = any(pool)
        const near = pool.filter((f) => f !== a && f.tags.some((t) => TAG[t] && a.tags.includes(t)))
        const z = any(near.length ? near : pool.filter((f) => f !== a))
        set(a.id, z.id)
      }
    }, { signal: ears.signal })
    paint([])
    document.fonts.ready.then(level)
    // the covers shrink when the page's styles arrive, and the rows measured before that stay far too tall
    const seen = new ResizeObserver(() => (halves[0].isConnected ? level() : seen.disconnect()))
    for (const c of halves.map((h) => h.querySelector('.cm-cv'))) if (c) seen.observe(c)
    for (const ms of [80, 700]) window.setTimeout(() => halves[0].isConnected && level(), ms) // measured too early, the rows kept a height nobody needs
    let w = innerWidth
    const size = () => {
      if (innerWidth === w) return
      w = innerWidth
      level()
    }
    addEventListener('resize', size)
    end(() => removeEventListener('resize', size))
  }
}
