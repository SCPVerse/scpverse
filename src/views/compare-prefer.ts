// P25: would you rather. Two scenes share the screen and give way to each other as you lean; the small figure on the
// seam is you, and it keeps something from every choice. At the end the figure is the answer.
import './compare-prefer.css'
import { COSTS, DILEMMAS, type Cost, type Dilemma, type Side } from '../data/prefer'
import { hrefOf, loadFiles, titleOf, type Files } from '../data/files'
import { hush, note, tick } from '../audio/sound'
import { sfx, voice } from '../audio/samples'
import { scps } from '../data/scps'
import { getNote, setNote } from '../store'
import { online, vote, votes, type Votes } from '../online'
import { load, session } from '../session'
import type { View } from '../router'
import { reducedMotion } from '../ui/calm'
import { cover } from '../ui/cover'
import { focusEnd, setHere, stuck } from '../ui/here'
import { room, tr } from '../ui/room'
import { esc } from '../ui/scp-page'
import { shareCard } from '../ui/share'
import { MARKS, portrait, SCENES } from './compare-art'

const T = {
  en: {
    h: 'Would you rather', or: 'or', table: 'Compare two files', go: 'Next one', end: 'See who I became', other: 'And on the other side?', back: 'Back to my side', if: 'If it had been this side', file: 'Open file {n}', same: '{p}% of the people who answered went the same way.', less: '{p}% of the people who answered went this way.', few: 'Your answer is counted. The total shows from twenty answers on.', need: 'Your answer stays here only. With a badge it counts with everybody else’s.', get: 'Get a badge',
    hint: 'That is you, in the middle. Pull yourself to one side, or press the scene you would choose.', drag: 'You, between the two. Pull to one side.',
    port: 'This is what stuck to you', avoid: 'What you walked away from most often: {x}.', rather: 'You would rather {a} than {b}.', job: 'If you worked here, they would send you to {x}.', read: 'Read next', save: 'Take the portrait', again: 'Ask me more',
    why: ['You chose it, and this is where it is told', 'You left it behind', 'For someone like you'], ours: 'The situations, the portrait and the jobs are ours. The facts about each SCP come from its article on the SCP Wiki, by {x}. CC BY-SA 3.0.', by: 'SCPVerse · Would you rather', one: 'one', and: ' and ',
  },
  'pt-BR': {
    h: 'Você prefere', or: 'ou', table: 'Comparar duas fichas', go: 'Próxima', end: 'Ver quem eu virei', other: 'E do outro lado?', back: 'Voltar para o meu lado', if: 'Se fosse este lado', file: 'Abrir a ficha {n}', same: '{p}% de quem respondeu foi para o mesmo lado.', less: '{p}% de quem respondeu foi para este lado.', few: 'Sua resposta entrou na conta. O total aparece a partir de vinte.', need: 'Sua resposta fica só aqui. Com um crachá, ela entra na conta de todo mundo.', get: 'Criar um crachá',
    hint: 'Essa figura no meio é você. Puxe para um dos lados ou aperte a cena que você escolheria.', drag: 'Você, entre os dois. Puxe para um lado.',
    port: 'Foi isto que grudou em você', avoid: 'Do que você mais se afastou: {x}.', rather: 'Você prefere {a} a {b}.', job: 'Se trabalhasse aqui, iriam mandar você para {x}.', read: 'Para ler agora', save: 'Levar o retrato', again: 'Me pergunte mais',
    why: ['Você escolheu, e é aqui que está contado', 'Você deixou para trás', 'Para alguém como você'], ours: 'As situações, o retrato e os cargos são nossos. Os fatos de cada SCP vêm do artigo dele na SCP Wiki, de {x}. CC BY-SA 3.0.', by: 'SCPVerse · Você prefere?', one: 'um', and: ' e ',
  },
}
const CLOTH: Record<Cost, string> = { body: '#b8321f', mind: '#5a4a9c', time: '#a8701a', alone: '#41606e', nerve: '#1d7a55', others: '#28407f' }
const SOUND: Record<string, string> = { '662': 'sino-mao', '914': 'engrenagem', '294': 'cafe', '261': 'moeda', '426': 'torradeira', '1762': 'asas-papel', '3000': 'agua', '7179': 'agua', '682': 'agua', '4666': 'passo-neve', '087': 'passo-concreto', '005': 'chave', '4001': 'livro', '1230': 'livro', '085': 'papel', '079': 'monitor', '895': 'monitor', '2317': 'corrente', '1370': 'metal', '5000': 'metal', '1437': 'moeda', '939': 'batida-porta', '330': 'papel', '096': 'gaveta', '343': 'cadeira', '4999': 'cadeira', '348': 'copo', '2295': 'tesoura', '093': 'vidro-quebra', '1609': 'cadeira', '2950': 'cadeira', '738': 'caneta', '1313': 'caneta', '1295': 'copo', '978': 'botao', '105': 'papel-grande', '268': 'tecido', '184': 'porta-madeira', '006': 'agua', '1025': 'livro', '572': 'metal', '127': 'agua', '1342': 'monitor' }
const LENGTH = 9
interface Pick { key: string; side: 0 | 1 }
/** The questions in hand, kept in this step of the browser's history: opening a file and coming Back, or reloading, finds them. */
interface Hand { run: string[]; at: number; picks: Pick[]; took: 0 | 1 | -1; over: boolean }
const byKey = (k: string) => DILEMMAS.find((d) => d.key === k)!
const sides = (d: Dilemma): [Side, Side] => [d.a, d.b]
const fill = (x: string, o: Record<string, string>) => x.replace(/\{(\w+)\}/g, (_, k: string) => o[k])

/** Nine questions, no SCP twice, the ones never seen first. */
function deal(first?: string): string[] {
  const seen = getNote<Record<string, number>>('prefer.seen', {})
  const paged = (d: Dilemma) => sides(d).filter((s) => scps.some((x) => x.id === s.id && x.route)).length
  const pool = DILEMMAS.map((d) => ({ d, w: (seen[d.key] ?? 0) * 10 - paged(d) * 0.35 + Math.random() })).sort((a, b) => a.w - b.w).map((x) => x.d)
  const start = first ?? (Object.keys(seen).length ? '' : 'housemate')
  if (start) pool.sort((a, b) => Number(b.key === start) - Number(a.key === start))
  const used = new Set<string>()
  const out: string[] = []
  for (const d of pool) {
    if (out.length === LENGTH) break
    if (sides(d).some((s) => used.has(s.id))) continue
    sides(d).forEach((s) => used.add(s.id))
    out.push(d.key)
  }
  return out
}

export function preferView(first?: string): View {
  const was = (history.state as { prefer?: Hand } | null)?.prefer
  const old = was?.run.every(byKey) ? was : null
  let run = old?.run ?? deal(first && DILEMMAS.some((d) => d.key === first) ? first : undefined)
  let at = old?.at ?? 0
  let picks: Pick[] = old?.picks ?? []
  let took: 0 | 1 | -1 = old?.took ?? -1
  let over = old?.over ?? false
  const keep = () => history.replaceState({ ...history.state, prefer: { run, at, picks, took, over } }, '')
  let files: Files | null = null
  void loadFiles().then((f) => (files = f), () => {})
  setHere(
    tr('Choose between two lives with an SCP and see what the file says would happen to you.', 'Escolha entre duas vidas com um SCP e veja o que a ficha diz que aconteceria com você.'),
    tr('Press a scene, or drag the little figure to one side. Arrows lean, Enter chooses.', 'Aperte uma cena ou arraste a figura para um lado. As setas inclinam, Enter escolhe.'),
  )

  return room('wr', tr('Would you rather', 'Você prefere?'), (main, L, end) => {
    const s = T[L]
    const i = L === 'en' ? 0 : 1
    let raf = 0
    let stop = () => {}
    end(() => {
      cancelAnimationFrame(raf)
      stop()
    })
    const marks = () => picks.map((p) => sides(byKey(p.key))[p.side].id)
    const cloth = () => {
      const last = picks[picks.length - 1]
      return last ? CLOTH[sides(byKey(last.key))[last.side].cost] : '#4a4356'
    }

    const ask = () => {
      cancelAnimationFrame(raf)
      raf = 0
      stop()
      keep()
      if (over) return finish()
      const d = byKey(run[at])
      const two = sides(d)
      const seen = getNote<Record<string, number>>('prefer.seen', {})
      let peek = false
      main.innerHTML = `<div class="wr-st">
        ${two.map((o, k) => `<section class="wr-h" data-k="${k}" style="--bg:${SCENES[o.id].bg}"><div class="wr-w" aria-hidden="true"><svg viewBox="-700 -450 1400 900" preserveAspectRatio="xMidYMid slice">${SCENES[o.id].art(L)}</svg></div>
          <button type="button" class="wr-b" data-pick="${k}"><span class="wr-s">${o.say[i]}</span></button></section>`).join(`<span class="wr-or" aria-hidden="true">${s.or}</span>`)}
        <h1 class="wr-q">${s.h}</h1><a class="wr-tb" href="#/compare/fichas">${s.table}</a>
        <div class="wr-me"><p class="wr-say" role="status" hidden></p><button type="button" class="wr-fig" aria-label="${s.drag}" tabindex="-1"><svg viewBox="-350 -340 700 620">${portrait(marks(), cloth())}</svg></button></div>
        <div class="wr-c" hidden></div></div>`
      const st = main.querySelector<HTMLElement>('.wr-st')!
      const hs = [...st.querySelectorAll<HTMLElement>('.wr-h')]
      const bs = [...st.querySelectorAll<HTMLButtonElement>('.wr-b')]
      const me = st.querySelector<HTMLElement>('.wr-me')!
      const fig = st.querySelector<HTMLElement>('.wr-fig')!
      const card = st.querySelector<HTMLElement>('.wr-c')!
      const down = () => matchMedia('(max-width: 760px)').matches
      let want = 0 // -1 the first side, 1 the second
      let x = took < 0 ? 0 : took ? 1 : -1
      let dragging = false
      let heard = 0
      const put = () => {
        st.style.setProperty('--x', x.toFixed(4))
        hs.forEach((h, k) => h.style.setProperty('--l', Math.max(0, Math.min(1, (k ? x : -x) * (took < 0 ? 1.7 : 1))).toFixed(3)))
      }
      const loop = () => {
        const goal = took < 0 ? want : (took ? 1 : -1) * (peek ? -1 : 1)
        const k = reducedMotion() ? 1 : dragging ? 0.4 : took < 0 ? 0.11 : 0.13
        x += (goal - x) * k
        if (Math.abs(goal - x) < 0.002) x = goal
        put()
        raf = x === goal ? 0 : requestAnimationFrame(loop)
      }
      const lean = (v: number) => {
        const side = Math.abs(v) < 0.12 ? 0 : Math.sign(v)
        if (side && side !== heard) {
          hush({ f: 300, to: side * 200 + 500, q: 0.7, dur: 0.35, vol: 0.035, pan: side * 0.6 })
          heard = side
        }
        want = v
        if (!raf) raf = requestAnimationFrame(loop)
      }
      // the figure helps whoever is lost
      const bubble = st.querySelector<HTMLElement>('.wr-say')!
      const help = stuck(() => {
        bubble.hidden = false
        bubble.textContent = s.hint
      }, { after: at ? 40 : 14, when: () => took < 0 })
      const keys = (e: KeyboardEvent) => {
        const k = { ArrowLeft: 0, ArrowUp: 0, ArrowRight: 1, ArrowDown: 1 }[e.key]
        const on = document.activeElement
        if (k === undefined || took >= 0 || !(on === document.body || on === main || main.contains(on)) || document.querySelector('dialog[open]')) return
        e.preventDefault()
        bs[k].focus({ preventScroll: true })
        lean(k ? 0.55 : -0.55)
      }
      window.addEventListener('keydown', keys)
      stop = () => {
        help.stop()
        window.removeEventListener('keydown', keys)
      }

      // what other people chose: only a real count, and only when there is one
      let poll: Votes | null = null
      const others = (now: 0 | 1) => {
        const p = card.querySelector<HTMLElement>('.wr-o')
        if (!p) return
        const n = poll?.counts?.[now ? 'b' : 'a']
        p.textContent = poll?.total && n !== undefined ? fill(peek ? s.less : s.same, { p: String(Math.round((n / poll.total) * 100)) }) : poll?.mine ? s.few : ''
        if (online() && !session().account && session().open?.login) p.innerHTML = `${esc(p.textContent)} ${s.need} <button type="button" class="wr-get" data-sign>${s.get}</button>`
      }
      const count = async (side: 0 | 1, isNew: boolean) => {
        if (!online()) return
        const key = `prefer.${d.key}`
        await load()
        if (isNew && session().account) {
          const a = await vote(key, side ? 'b' : 'a')
          poll = a.ok ? a.data : null
        } else poll = await votes(key)
        if (st.isConnected && took >= 0) others(peek ? ((1 - took) as 0 | 1) : (took as 0 | 1))
      }

      const show = (focus: boolean) => {
        const mine = took as 0 | 1
        const now = peek ? ((1 - mine) as 0 | 1) : mine
        const o = two[now]
        st.classList.add('is-took')
        st.dataset.side = String(now)
        hs.forEach((h, k) => h.classList.toggle('is-on', k === now))
        bs.forEach((b, k) => {
          b.innerHTML = k === now ? '' : `<span class="wr-s">${peek ? s.back : s.other}</span>`
          b.disabled = k === now
        })
        const f = files?.byId.get(o.id)
        const last = at === run.length - 1
        card.hidden = false
        card.className = `wr-c is-${now}`
        card.innerHTML = `<p class="wr-n">${peek ? `${s.if} · ` : ''}SCP-${o.id}${f ? `, ${esc(titleOf(f, L))}` : ''}</p><h2>${o.say[i][0].toUpperCase()}${o.say[i].slice(1)}</h2><p class="wr-t">${o.then[i]}</p><p class="wr-o" role="status"></p><p class="wr-a"><button type="button" class="wr-go">${last ? s.end : s.go}</button><a href="${hrefOf(o.id)}">${fill(s.file, { n: o.id })}</a>${!last && picks.length > 3 ? `<button type="button" class="wr-q2">${s.end}</button>` : ''}</p>`
        others(now)
        if (focus) window.setTimeout(() => card.querySelector<HTMLElement>('.wr-go')?.focus({ preventScroll: true }), 60)
        if (!raf) raf = requestAnimationFrame(loop)
      }
      const choose = (k: 0 | 1) => {
        if (took >= 0) {
          peek = k !== took
          tick()
          return show(true)
        }
        took = k
        dragging = false
        picks.push({ key: d.key, side: k })
        keep()
        setNote('prefer.seen', { ...seen, [d.key]: (seen[d.key] ?? 0) + 1 })
        help.stop()
        bubble.hidden = true
        const o = two[k]
        sfx(SOUND[o.id] ?? 'papel', { pan: k ? 0.3 : -0.3 })
        note({ f: 196, to: 147, dur: 0.5, vol: 0.08, type: 'triangle', pan: k ? 0.3 : -0.3 })
        note({ f: 294, at: 0.16, dur: 0.6, vol: 0.05, type: 'triangle', pan: k ? 0.3 : -0.3 })
        fig.querySelector('svg')!.innerHTML = portrait(marks(), cloth())
        const all = fig.querySelectorAll('.wr-mk-in')
        all[all.length - 1]?.classList.add('is-new')
        show(true)
        void count(k, true)
      }

      if (took >= 0) {
        show(false)
        void count(took as 0 | 1, false)
      }
      put()
      if (took < 0) void voice(`compare.${d.key}`, { vol: 0.9 })

      st.addEventListener('click', (e) => {
        const b = (e.target as Element).closest<HTMLElement>('button')
        if (!b) return
        if (b.dataset.pick) choose(Number(b.dataset.pick) as 0 | 1)
        else if (b.matches('.wr-go')) next()
        else if (b.matches('.wr-q2')) {
          over = true
          ask()
        }
      })
      const next = () => {
        tick()
        took = -1
        if (at === run.length - 1) over = true
        else at++
        ask()
        if (!over) main.querySelector<HTMLElement>('.wr-b')?.focus({ preventScroll: true })
      }
      // leaning: the mouse by where it is, the finger and the figure by how far they are pulled
      const where = (e: PointerEvent) => {
        const b = st.getBoundingClientRect()
        return down() ? ((e.clientY - b.top) / b.height) * 2 - 1 : ((e.clientX - b.left) / b.width) * 2 - 1
      }
      // in the hand the figure stays under the finger; the two scenes make room for it
      let grab = 0
      const carry = (e: PointerEvent) => {
        const b = st.getBoundingClientRect()
        if (down()) me.style.top = `${e.clientY - b.top - grab}px`
        else me.style.left = `${e.clientX - b.left - grab}px`
      }
      st.addEventListener('pointermove', (e) => {
        if (took >= 0) return
        if (dragging) {
          carry(e)
          lean(Math.max(-1, Math.min(1, where(e) * 1.6)))
        }
        else if (e.pointerType === 'mouse') lean(Math.max(-0.62, Math.min(0.62, where(e) * 0.9)))
      })
      st.addEventListener('pointerleave', () => took < 0 && !dragging && lean(0))
      bs.forEach((b, k) => {
        b.addEventListener('focus', () => took < 0 && b.matches(':focus-visible') && lean(k ? 0.55 : -0.55))
        b.addEventListener('pointerdown', (e) => took < 0 && e.pointerType !== 'mouse' && lean(k ? 0.4 : -0.4))
        b.addEventListener('pointercancel', () => took < 0 && lean(0))
      })
      fig.addEventListener('pointerdown', (e) => {
        if (took >= 0) return
        dragging = true
        fig.setPointerCapture(e.pointerId)
        const m = me.getBoundingClientRect()
        // what is measured is where the CSS hangs it from: half its width, or 52% of its height
        grab = down() ? e.clientY - (m.top + m.height * 0.52) : e.clientX - (m.left + m.width / 2)
        me.classList.add('is-held')
        bubble.hidden = true
      })
      const drop = () => {
        if (!dragging) return
        dragging = false
        me.classList.remove('is-held')
        me.style.top = me.style.left = ''
        if (Math.abs(want) > 0.55) choose(want > 0 ? 1 : 0)
        else lean(0)
      }
      fig.addEventListener('pointerup', drop)
      fig.addEventListener('pointercancel', drop)
    }

    const finish = () => {
      const got = picks.map((p) => sides(byKey(p.key))[p.side])
      const left = picks.map((p) => sides(byKey(p.key))[1 - p.side])
      const n = (l: Side[], c: Cost) => l.filter((x) => x.cost === c).length
      const all = Object.keys(COSTS) as Cost[]
      const later = (c: Cost) => got.map((x) => x.cost).lastIndexOf(c)
      const top = [...all].sort((a, b) => n(got, b) - n(got, a) || later(b) - later(a))[0]
      const shy = all.filter((c) => c !== top && n(left, c) > n(got, c)).sort((a, b) => n(left, b) - n(got, b) - (n(left, a) - n(got, a)))[0]
      const c = COSTS[top]
      // two real choices, the ones that say most: what you risked, and what you refused for it
      const tell = picks.filter((p) => sides(byKey(p.key))[0].cost !== sides(byKey(p.key))[1].cost).sort((a, b) => Number(sides(byKey(b.key))[b.side].cost === top) - Number(sides(byKey(a.key))[a.side].cost === top)).slice(0, 2)
      const mine = got.filter((x) => x.cost === top).concat(got).map((x) => x.id)
      const gone = (left.find((x) => x.cost === shy) ?? left[0])?.id
      const read: [string, number][] = [...new Set(mine)].slice(0, 2).map((id): [string, number] => [id, 0])
      if (gone && !read.some((x) => x[0] === gone)) read.push([gone, 1])
      if (!read.some((x) => x[0] === c.read)) read.push([c.read, 2])
      setNote('prefer.last', { picks, top })
      const ids = got.map((x) => x.id)
      main.innerHTML = `<div class="wr-end" style="--cl:${CLOTH[top]}"><div class="wr-pic" role="img" aria-label="${esc(ids.map((x) => `SCP-${x}`).join(', '))}"><svg viewBox="-350 -340 700 620">${portrait(ids, CLOTH[top])}</svg></div>
        <div class="wr-tx"><p class="wr-pt">${s.port}</p><h1>${c.title[i]}</h1><p class="wr-lead">${c.more[i]}</p>
        <ul class="wr-ra">${tell.map((p) => { const d = sides(byKey(p.key)); return `<li>${fill(s.rather, { a: d[p.side].say[i], b: d[1 - p.side].say[i] })}</li>` }).join('')}</ul>
        ${shy ? `<p>${fill(s.avoid, { x: COSTS[shy].avoid[i] })}</p>` : ''}<p>${fill(s.job, { x: c.job[i] })}</p>
        <p class="wr-a"><button type="button" class="wr-go" data-save>${s.save}</button><button type="button" class="wr-q2" data-again>${s.again}</button><a href="#/compare/fichas">${s.table}</a></p></div>
        <section class="wr-rd"><h2>${s.read}</h2><ul></ul></section><p class="wr-by"></p></div>`
      const list = () => {
        if (!main.isConnected || !files) return
        const box = main.querySelector('.wr-rd ul')
        if (!box) return
        box.innerHTML = read.map(([id, w]) => { const f = files!.byId.get(id); return f ? `<li><a href="${hrefOf(id)}">${cover(f)}<span><b>SCP-${id}</b>${esc(titleOf(f, L))}<em>${s.why[w]}</em></span></a></li>` : '' }).join('')
        const who = [...new Set([...ids, ...read.map((x) => x[0])].flatMap((id) => { const f = files!.byId.get(id); return f?.sure ? f.authors : [] }))].filter((x) => !/^unknown author$/i.test(x))
        main.querySelector('.wr-by')!.textContent = fill(s.ours, { x: who.length > 1 ? `${who.slice(0, -1).join(', ')}${s.and}${who[who.length - 1]}` : (who[0] ?? 'SCP Wiki') })
      }
      list()
      if (!files) void loadFiles().then((f) => { files = f; list() }, () => {})
      focusEnd(main.querySelector<HTMLElement>('.wr-tx h1')!)
      main.scrollTo?.(0, 0)
      window.scrollTo(0, 0)
      ;[196, 247, 294, 392].forEach((f, k) => note({ f, at: k * 0.12, dur: 0.7, vol: 0.05, type: 'triangle' }))
      main.querySelector('[data-again]')!.addEventListener('click', () => {
        run = deal()
        at = 0
        picks = []
        took = -1
        over = false
        ask()
        window.scrollTo(0, 0)
        main.querySelector<HTMLElement>('.wr-b')?.focus({ preventScroll: true })
      })
      main.querySelector('[data-save]')!.addEventListener('click', async () => {
        const img = new Image()
        img.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1240" viewBox="-350 -340 700 620">${portrait(ids, CLOTH[top])}</svg>`)}`
        await img.decode().catch(() => {})
        void shareCard({ file: L === 'en' ? 'would-you-rather' : 'voce-prefere', title: s.port, big: c.title[i], text: c.more[i], foot: s.by, colors: ['#f3ead6', '#1d1a16', CLOTH[top]], art: (g, w, h) => {
          g.fillStyle = '#b9d8cf'
          g.fillRect(0, 0, w, h)
          const k = h / 1240
          g.drawImage(img, (w - 1400 * k) / 2, 0, 1400 * k, h)
        } })
      })
    }
    ask()
  })
}
/** For the tests: every scene and mark a dilemma asks for exists. */
export const missing = () => DILEMMAS.flatMap((d) => sides(d)).filter((x) => !SCENES[x.id] || !MARKS[x.id]).map((x) => x.id)
