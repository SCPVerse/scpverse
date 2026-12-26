// #/support: the accounts office of the Site. The open ledger says what the site costs, the safe shows what is really in it
// (a moth, while nobody has given anything), and the wall holds the plates of whoever helped. Every figure comes from
// data/support.ts; a figure that does not exist is said to be missing. The office, the medals and the texts are SCPVerse creations.
import './support.css'
import type { View } from '../router'
import type { Lang } from '../i18n'
import { put, room, tr } from '../ui/room'
import { esc, newTab } from '../ui/scp-page'
import { reducedMotion } from '../ui/calm'
import { setHere } from '../ui/here'
import { icons } from '../ui/icons'
import { getNote, setNote } from '../store'
import { onSession, put as putAccount, session } from '../session'
import { setWall } from '../online'
import { loop, sfx } from '../audio/samples'
import { hush, note } from '../audio/sound'
import { books, dayText, MEDALS, medalSvg, reais, type Custo, type Doador, type MedalId } from '../data/support'

const T = {
  en: {
    h: 'Site accounts', lead: 'SCPVerse is a free fan project. This is the open book of what it costs, and you can help pay for it.', demo: 'Example data, development only',
    out: 'What goes out', what: 'Expense', val: 'Amount', since: 'Since {d}', later: 'Has not started yet', inUse: 'Already in use', todo: 'not entered yet', per: { mes: 'a month', ano: 'a year', 'uma vez': 'once' },
    todoP: 'A line in pencil is an expense we know about, with no amount in the book yet.', sum: 'Total a month', once: 'Paid once', part: 'Only what has started and has an amount is added up. A yearly cost goes in divided by twelve.', nosum: 'No sum yet: the amounts are missing.',
    seen: 'Checked against the receipts on {d}', unseen: 'Nobody has signed the check yet.',
    inn: 'What comes in', n0: 'Nothing written down so far.', n1: 'One contribution written down so far.', nn: '{n} contributions written down so far.', pays: 'All of it pays for what is written under “What goes out”.',
    rule: 'Supporting opens nothing. Files, games and rooms are the same for those who give and those who do not.', thanks: 'What you get is a medal and a plate on the wall, with your codename or with no name.',
    give: 'Support once', month: 'Support every month', how: 'You choose the amount, from R$ 5 to R$ 1,000. Payment is made at Stripe, by card or by Pix.', notYet: 'Monthly support is not open yet, nor are its two medals.', badge: 'Your badge is open: the medal goes to it.', noBadge: 'To receive the medal, open your badge in <a href="#/mine">My folder</a> first.', soon: 'Support is not open yet.', soonP: 'It will take cards and Pix. When it is ready, the button appears right here.',
    open: 'Open the safe', shut: 'Close the safe', in0: 'Empty, except for a moth. It is not on the payroll.', in1: 'One envelope. Somebody helped.', inn2: '{n} envelopes, one for each time somebody helped.',
    wall: 'The wall of those who helped', wall0: 'The wall is empty. The first plate is yours.', wall1: 'One plate for each time somebody helped. The amount only appears when the person wanted it to.',
    case: 'Four medals', caseP: 'Touch one to pin it to the plate below.', try: 'Your plate', none: 'Vega-4172', say: 'What goes on the plate', w: { codename: 'My codename', anon: 'No name' }, worth: 'Show the amount too', eg: '{v}, for example',
    onM: 'Goes up when you support. Change it here whenever you like.', onH: 'Holds for the plates you already have and for the next ones.', kept: 'Saved.', bad: 'It was not saved. Try again.',
    offP: 'The name comes from your badge. The site draws it and nobody types one, so no real name ends up on the wall. Vega-4172 is an example.', offL: 'Open my badge', offN: 'With no badge, your plate has no name.',
    gone: '[DATA EXPUNGED]', anonSay: 'Somebody with no name', order: 'Hang by', new: 'Most recent', big: 'Largest amount', free: 'Free place',
    fan: 'A fan project', fanP: 'SCPVerse has no connection with the SCP Wiki or with its authors. The SCP universe is published under', fanL: 'CC BY-SA 3.0', fanC: 'Who made what is in the', credits: 'credits',
    wiki: 'Whoever writes the files', wikiP: 'What comes in here pays for this site. Nothing goes to the wiki. To support the people who write, read them and leave a comment at home:', wikiL: 'SCP Wiki',
    hands: 'Helping without money', handsP: 'Tell us what is broken or what is missing.', tell: 'Talk to the gatehouse', gh: 'GitHub', ghP: 'Code and open tasks', dc: 'Discord', dcP: 'To talk to people', way: 'on its way',
  },
  'pt-BR': {
    h: 'Contabilidade do Sítio', lead: 'O SCPVerse é um projeto de fã, de graça. Este é o livro aberto do que ele custa, e dá para ajudar a pagar.', demo: 'Dados de exemplo, só no desenvolvimento',
    out: 'O que sai', what: 'Gasto', val: 'Valor', since: 'Desde {d}', later: 'Ainda não começou', inUse: 'Já em uso', todo: 'a lançar', per: { mes: 'por mês', ano: 'por ano', 'uma vez': 'uma vez' },
    todoP: 'Linha a lápis é gasto que já se conhece, mas ainda sem valor anotado no livro.', sum: 'Total por mês', once: 'Pago uma vez', part: 'Só entra na soma o que já começou e tem valor. O gasto anual entra dividido por doze.', nosum: 'Ainda sem soma: faltam os valores.',
    seen: 'Conferido com os recibos em {d}', unseen: 'Ninguém assinou a conferência ainda.',
    inn: 'O que entra', n0: 'Nada anotado até agora.', n1: 'Um apoio anotado até agora.', nn: '{n} apoios anotados até agora.', pays: 'Tudo paga o que está anotado em “O que sai”.',
    rule: 'Apoiar não libera nada. As fichas, os jogos e as salas são iguais para todo mundo.', thanks: 'Você ganha uma medalha e uma placa na parede, com o seu codinome ou sem nome.',
    give: 'Apoiar uma vez', month: 'Apoiar todo mês', how: 'Você escolhe o valor, de R$ 5 a R$ 1.000. O pagamento é feito na Stripe, com cartão ou Pix.', notYet: 'O apoio de todo mês ainda não abriu, nem as duas medalhas dele.', badge: 'Seu crachá está aberto: a medalha vai para ele.', noBadge: 'Para receber a medalha, abra antes o seu crachá em <a href="#/mine">Minha pasta</a>.', soon: 'O apoio ainda não abriu.', soonP: 'Vai aceitar cartão e Pix. Quando estiver pronto, o botão aparece bem aqui.',
    open: 'Abrir o cofre', shut: 'Fechar o cofre', in0: 'Vazio, fora uma traça. Ela não está na folha de pagamento.', in1: 'Um envelope. Alguém ajudou.', inn2: '{n} envelopes, um para cada vez que alguém ajudou.',
    wall: 'A parede de quem ajudou', wall0: 'A parede está vazia. A primeira placa é sua.', wall1: 'Uma placa para cada vez que alguém ajudou. O valor só aparece quando a pessoa quis.',
    case: 'Quatro medalhas', caseP: 'Toque numa delas para prender na placa aqui embaixo.', try: 'A sua placa', none: 'Vega-4172', say: 'O que vai na placa', w: { codename: 'Meu codinome', anon: 'Sem nome' }, worth: 'Mostrar também o valor', eg: '{v}, por exemplo',
    onM: 'Ela vai para a parede quando você apoiar. Mude aqui quando quiser.', onH: 'Vale para as placas que você já tem e para as próximas.', kept: 'Guardado.', bad: 'Não deu para guardar. Tente de novo.',
    offP: 'O nome vem do seu crachá. O site sorteia e ninguém digita, para nenhum nome de verdade parar na parede. Vega-4172 é um exemplo.', offL: 'Abrir meu crachá', offN: 'Sem crachá, a sua placa fica sem nome.',
    gone: '[DADOS EXPURGADOS]', anonSay: 'Alguém sem nome', order: 'Pendurar por', new: 'Mais recentes', big: 'Maior valor', free: 'Lugar vago',
    fan: 'Um projeto de fã', fanP: 'O SCPVerse não tem ligação com a SCP Wiki nem com os autores dela. O universo SCP é publicado sob a licença', fanL: 'CC BY-SA 3.0', fanC: 'Quem fez o quê está nos', credits: 'créditos',
    wiki: 'Quem escreve as fichas', wikiP: 'O que entra aqui paga este site. Nada vai para a wiki. Para apoiar quem escreve, leia e comente na casa deles:', wikiL: 'SCP Wiki',
    hands: 'Ajudar sem dinheiro', handsP: 'Conte o que está quebrado ou o que está faltando.', tell: 'Falar com a portaria', gh: 'GitHub', ghP: 'O código e as tarefas abertas', dc: 'Discord', dcP: 'Para conversar', way: 'a caminho',
  },
}
type Words = (typeof T)['en']

const safeBody = `<svg class="sup-sb" viewBox="0 0 400 400" aria-hidden="true">
  <path d="M40 372h56v22H40zM304 372h56v22h-56z" fill="#1b2a30"/><rect x="10" y="10" width="380" height="368" rx="14" fill="#33505a"/><rect x="10" y="10" width="380" height="14" rx="7" fill="#6f95a0"/><rect x="24" y="30" width="352" height="334" rx="8" fill="#456975"/>
  <rect x="42" y="48" width="316" height="298" rx="4" fill="#12201f"/><path d="M42 48h316l-26 22H68zM42 346h316l-26-18H68z" fill="#1d3436"/><path d="M42 48l26 22v258l-26 18zM358 48l-26 22v258l26 18z" fill="#182b2d"/>
  <path d="M68 236h264l26 12H42z" fill="#7d5a2c"/><path d="M42 248h316v8H42z" fill="#54391a"/>
  ${[90, 180, 270].map((y) => `<rect x="2" y="${y}" width="18" height="44" rx="5" fill="#22373e"/><rect x="5" y="${y + 5}" width="5" height="34" rx="2.5" fill="#7fa4ae"/>`).join('')}</svg>`
const safeDoor = `<svg viewBox="0 0 320 302" aria-hidden="true"><rect width="320" height="302" rx="6" fill="#5b8490"/><rect x="0" y="0" width="320" height="8" rx="4" fill="#9cc0c8"/><rect x="16" y="18" width="288" height="266" rx="5" fill="#4b727e" stroke="#2f4c56" stroke-width="4"/>
  ${[[30, 32], [290, 32], [30, 270], [290, 270]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#2f4c56"/><path d="M${x - 3} ${y}h6" stroke="#9cc0c8" stroke-width="2"/>`).join('')}
  <circle cx="92" cy="151" r="38" fill="#22373e"/><circle cx="92" cy="151" r="31" fill="#e9dfc6"/>${Array.from({ length: 20 }, (_, i) => `<path d="M92 123v${i % 5 ? 5 : 9}" transform="rotate(${i * 18} 92 151)" stroke="#22373e" stroke-width="${i % 5 ? 1.5 : 3}"/>`).join('')}<circle cx="92" cy="151" r="13" fill="#22373e"/><path d="M92 140v9" stroke="#e9dfc6" stroke-width="3"/>
  <g class="sup-wh"><circle cx="212" cy="151" r="58" fill="none" stroke="#8a5a17" stroke-width="15"/><circle cx="212" cy="151" r="58" fill="none" stroke="#d9a63c" stroke-width="10"/><path d="M212 93a58 58 0 0 1 50 29" fill="none" stroke="#f8e2a4" stroke-width="4"/>
  ${[0, 120, 240].map((a) => `<g transform="rotate(${a} 212 151)"><path d="M212 151V94" stroke="#8a5a17" stroke-width="13"/><path d="M212 151V94" stroke="#d9a63c" stroke-width="8"/><circle cx="212" cy="86" r="10" fill="#d9a63c" stroke="#8a5a17" stroke-width="3"/></g>`).join('')}<circle cx="212" cy="151" r="19" fill="#d9a63c" stroke="#8a5a17" stroke-width="4"/><circle cx="207" cy="146" r="5" fill="#f8e2a4"/></g></svg>`
const moth = `<svg viewBox="0 0 80 60" aria-hidden="true"><g class="sup-ml"><path d="M39 26C28 4 8 2 3 12c-4 10 8 22 34 20z" fill="#d8c49a" stroke="#6d5531" stroke-width="2"/><path d="M38 32C22 32 14 42 20 50c6 6 17-3 19-14z" fill="#c3aa78" stroke="#6d5531" stroke-width="2"/><circle cx="17" cy="16" r="4.5" fill="#6d5531"/></g>
  <g class="sup-mr"><path d="M41 26C52 4 72 2 77 12c4 10-8 22-34 20z" fill="#d8c49a" stroke="#6d5531" stroke-width="2"/><path d="M42 32C58 32 66 42 60 50c-6 6-17-3-19-14z" fill="#c3aa78" stroke="#6d5531" stroke-width="2"/><circle cx="63" cy="16" r="4.5" fill="#6d5531"/></g>
  <path d="M40 22c5 0 5 24 0 30-5-6-5-30 0-30z" fill="#8f7547" stroke="#5b4524" stroke-width="1.5"/><path d="M38 23C34 14 30 12 27 12M42 23c4-9 8-11 11-11" fill="none" stroke="#5b4524" stroke-width="2" stroke-linecap="round"/></svg>`
const envelopes = (n: number) => `<svg viewBox="0 0 220 120" aria-hidden="true">${Array.from({ length: Math.min(n, 14) }, (_, i) => {
  const x = 14 + (i % 3) * 62 + ((i * 7) % 9), y = 88 - Math.floor(i / 3) * 14 - ((i * 5) % 4), r = ((i * 37) % 9) - 4
  return `<g transform="translate(${x} ${y}) rotate(${r} 34 16)"><rect width="70" height="30" fill="#f4e8cb" stroke="#a88f5c" stroke-width="1.5"/><path d="M0 0l35 18L70 0" fill="none" stroke="#a88f5c" stroke-width="1.5"/><circle cx="35" cy="16" r="5" fill="#b3261e"/></g>`
}).join('')}</svg>`

const spoken = (d: Doador, t: Words) => (d.nome === null ? `<span class="sup-x"><span aria-hidden="true">${t.gone}</span><span class="sr-only">${t.anonSay}</span></span>` : `<b>${esc(d.nome)}</b>`)
const plate = (d: Doador, t: Words, L: Lang) => {
  const m = MEDALS.find((k) => k.id === d.medalha)!
  return `<li class="sup-pl">${medalSvg(d.medalha)}<div>${spoken(d, t)}<span>${m.name[L]}</span><span>${dayText(d.data, L)}</span>${d.valor === null ? '' : `<span>${reais(d.valor, L)}</span>`}</div></li>`
}
/** Donations whose value was kept private never compete: they come after, by date. */
const sorted = (l: Doador[], by: 'new' | 'big') => [...l].sort((a, b) => (by === 'big' ? (b.valor ?? -1) - (a.valor ?? -1) : 0) || b.data.localeCompare(a.data))

const row = (k: Custo, t: Words, L: Lang) => `<tr class="${k.valor === null ? 'is-pencil' : ''}"><th scope="row">${esc(k.nome[L])}<small>${k.desde ? put(t.since, { d: dayText(k.desde, L) }) : k.emUso ? t.inUse : t.later}</small></th><td>${k.valor === null ? t.todo : `${reais(k.valor, L, k.moeda)}${k.periodo ? `<small>${t.per[k.periodo]}</small>` : ''}`}</td></tr>`
const sums = (list: Custo[], t: Words, L: Lang) => {
  const known = list.filter((k) => k.valor && (k.desde || k.emUso))
  const month = known.filter((k) => k.periodo === 'mes' || k.periodo === 'ano')
  const once = known.filter((k) => k.periodo === 'uma vez')
  // each currency on its own: a rate of the day would be a made-up figure tomorrow
  const add = (l: Custo[]) => ([undefined, 'USD'] as const).map((c) => [c, l.filter((k) => k.moeda === c).reduce((s, k) => s + (k.periodo === 'ano' ? k.valor! / 12 : k.valor!), 0)] as const).filter(([, v]) => v).map(([c, v]) => reais(v, L, c)).join(' + ')
  if (!month.length && !once.length) return `<p class="sup-sum is-none">${known.length ? t.part : t.nosum}</p>`
  return `<dl class="sup-sum">${month.length ? `<div><dt>${t.sum}</dt><dd>${add(month)}</dd></div>` : ''}${once.length ? `<div><dt>${t.once}</dt><dd>${add(once)}</dd></div>` : ''}</dl>${month.length + once.length < list.length ? `<p class="sup-sm">${t.part}</p>` : ''}`
}

export function supportView(): View {
  setHere(
    tr('See what the site costs, open the safe and, if you like, help pay for it. Below is the plate you would get.', 'Veja o que o site custa, abra o cofre e, se quiser, ajude a pagar. Mais embaixo está a placa que seria sua.'),
    tr('Supporting unlocks nothing: everything here is the same for everybody.', 'Apoiar não libera nada: tudo aqui é igual para todo mundo.'),
  )
  // with a badge open the choice is the account's, saved at once; without one it only shows how a plate looks
  let show: 'anon' | 'codename' = 'codename'
  let worth = false
  let medal: MedalId = 'lamp'
  let open = false
  return room('sup', tr('Site accounts', 'Contabilidade do Sítio'), (main, L, end) => {
    const t: Words = T[L]
    const b = books()
    const n = b.doadores.length
    const { donate, monthly, github, discord } = b.links
    let by = getNote<'new' | 'big'>('support.order', 'new')
    const out = (href: string, label: string, cls = '') => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}${icons.external}${newTab()}</a>`
    const place = (href: string | null, label: string, line: string) => `<li>${href ? out(href, label) : `<b>${label}</b>`}<span>${href ? line : t.way}</span></li>`

    main.innerHTML = `${b.demo ? `<p class="sup-demo">${t.demo}</p>` : ''}
      <section class="sup-room">
        <header><h1>${t.h}</h1><p>${t.lead}</p></header>
        <div class="sup-safe${open ? ' is-open' : ''}">
          <div class="sup-box">${safeBody}<div class="sup-ins"><div class="sup-in">${n ? envelopes(n) : `<span class="sup-moth">${moth}</span>`}</div></div><div class="sup-door">${safeDoor}</div></div>
          <button type="button" class="sup-b" data-safe aria-expanded="${open}">${open ? t.shut : t.open}</button>
          <p class="sup-said" aria-live="polite">${open ? said(n, t) : ''}</p>
        </div>
        <div class="sup-book">
          <div class="sup-pg"><h2>${t.out}</h2>
            <table><thead><tr><th scope="col">${t.what}</th><th scope="col">${t.val}</th></tr></thead><tbody>${b.custos.map((k) => row(k, t, L)).join('')}</tbody></table>
            ${sums(b.custos, t, L)}${b.custos.some((k) => k.valor === null) ? `<p class="sup-sm">${t.todoP}</p>` : ''}
            <p class="sup-sign">${b.conferidoEm ? put(t.seen, { d: dayText(b.conferidoEm, L) }) : t.unseen}</p></div>
          <div class="sup-pg"><h2>${t.inn}</h2>
            <p class="sup-n">${n ? put(n === 1 ? t.n1 : t.nn, { n }) : t.n0}</p><p>${t.pays}</p>
            <p class="sup-rule">${t.rule}</p><p>${t.thanks}</p>
            ${donate ? `${out(donate, t.give, 'sup-give')}${monthly ? out(monthly, t.month, 'sup-give is-2') : ''}<p class="sup-sm">${t.how}</p>${monthly ? '' : `<p class="sup-sm">${t.notYet}</p>`}${session().open?.login ? `<p class="sup-sm">${session().account ? t.badge : t.noBadge}</p>` : ''}` : `<div class="sup-soon"><b>${t.soon}</b><p>${t.soonP}</p></div>`}</div>
        </div>
      </section>
      <section class="sup-wall">
        <h2>${t.wall}</h2><p class="sup-wl">${n ? t.wall1 : t.wall0}</p>
        <div class="sup-case"><h3>${t.case}</h3><p>${t.caseP}</p><div class="sup-ms" role="radiogroup" aria-label="${t.case}">${MEDALS.map((m) => `<label class="sup-m"><input type="radio" name="sup-m" class="sr-only" value="${m.id}" ${m.id === medal ? 'checked' : ''}/>${medalSvg(m.id)}<b>${m.name[L]}</b><span>${m.how[L]}</span></label>`).join('')}</div></div>
        <div class="sup-try">
          <div class="sup-big"></div>
          <form class="sup-f"></form>
        </div>
        ${n > 1 ? `<div class="sup-ord" role="group" aria-label="${t.order}"><span>${t.order}</span>${(['new', 'big'] as const).map((k) => `<button type="button" data-by="${k}" aria-pressed="${by === k}">${t[k]}</button>`).join('')}</div>` : ''}
        <ul class="sup-pls">${n ? '' : Array.from({ length: 3 }, () => `<li class="sup-hole"><span class="sr-only">${t.free}</span></li>`).join('')}</ul>
      </section>
      <section class="sup-desk">
        <article><h2>${t.fan}</h2><p>${t.fanP} ${out('https://creativecommons.org/licenses/by-sa/3.0/', t.fanL)}. ${t.fanC} <a href="#/credits">${t.credits}</a>.</p></article>
        <article><h2>${t.wiki}</h2><p>${t.wikiP} ${out('https://scp-wiki.wikidot.com/', t.wikiL)}</p></article>
        <article><h2>${t.hands}</h2><p>${t.handsP} <a href="#/contact">${t.tell}</a></p><ul>${place(github, t.gh, t.ghP)}${place(discord, t.dc, t.dcP)}</ul></article>
      </section>`

    const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
    const air = loop('escritorio', 0.14)
    end(() => air.stop())

    // ---------------------------------------------------------------- the safe
    const safe = $('.sup-safe')
    const knob = $<HTMLButtonElement>('[data-safe]')
    const timers: number[] = []
    end(() => timers.forEach(clearTimeout))
    const turn = () => {
      open = !open
      timers.splice(0).forEach(clearTimeout)
      safe.classList.toggle('is-open', open)
      knob.textContent = open ? t.shut : t.open
      knob.setAttribute('aria-expanded', String(open))
      $('.sup-said').textContent = open ? said(n, t) : ''
      if (!open) return void sfx('porta-pesada', { vol: 0.5, at: 0.35 })
      const calm = reducedMotion()
      sfx('trinco', { vol: 0.6 })
      sfx('porta-metal', { vol: 0.45, at: calm ? 0 : 0.7 })
      if (n) sfx('papel', { vol: 0.5, at: calm ? 0.2 : 1.3 })
      else timers.push(window.setTimeout(() => [0, 0.09, 0.2, 0.28, 0.4].forEach((at) => hush({ f: 1500, to: 700, dur: 0.06, vol: 0.05, at })), calm ? 0 : 1300))
    }
    knob.addEventListener('click', turn)
    $('.sup-box').addEventListener('click', turn)

    // ---------------------------------------------------------------- the trial plate
    const big = $('.sup-big')
    const form = $<HTMLFormElement>('.sup-f')
    const draw = (pin = false) => {
      const m = MEDALS.find((k) => k.id === medal)!
      const who = show === 'anon' ? `<span class="sup-x"><span aria-hidden="true">${t.gone}</span><span class="sr-only">${t.anonSay}</span></span>` : `<b>${esc(session().account?.codename ?? t.none)}</b>`
      big.innerHTML = `${medalSvg(medal)}<div>${who}<span>${m.name[L]}</span>${worth ? `<span>${put(t.eg, { v: reais(20, L) })}</span>` : ''}<q>${m.line[L]}</q></div>`
      big.classList.toggle('is-pin', pin)
    }
    let whose: string | null | undefined
    const ask = () => {
      const a = session().account
      if (whose === (a?.codename ?? null)) return
      whose = a?.codename ?? null
      if (a) { show = a.wall.show; worth = a.wall.value }
      form.innerHTML = `<h3>${t.try}</h3><fieldset><legend>${t.say}</legend>${(['codename', 'anon'] as const).map((k) => `<label class="sup-c"><input type="radio" name="sup-w" value="${k}" ${show === k ? 'checked' : ''}/><span>${t.w[k]}</span></label>`).join('')}</fieldset>
        <label class="sup-c"><input type="checkbox" name="sup-v" ${worth ? 'checked' : ''}/><span>${t.worth}</span></label>
        ${a ? `<p>${a.medals.length ? t.onH : t.onM}</p>` : `<p>${t.offP}</p>${session().open?.login ? `<p><a href="#/mine">${t.offL}</a></p><p>${t.offN}</p>` : ''}`}<p class="sup-k" role="status"></p>`
      draw()
    }
    ask()
    end(onSession(ask))
    form.addEventListener('submit', (e) => e.preventDefault())
    form.addEventListener('change', async (e) => {
      const x = e.target as HTMLInputElement
      if (x.type === 'radio') show = x.value as typeof show
      else worth = x.checked
      draw()
      sfx(show === 'anon' ? 'caneta' : 'papel', { vol: 0.6 })
      if (!session().account) return
      // one at a time, so two quick changes never arrive swapped
      form.querySelectorAll('input').forEach((i) => (i.disabled = true))
      const was = session().account!.wall
      const r = await setWall(show, worth)
      const now = r.ok ? r.data.wall : was
      if (r.ok) putAccount({ wall: now })
      show = now.show
      worth = now.value
      if (!form.isConnected) return
      form.querySelectorAll('input').forEach((i) => { i.disabled = false; i.checked = i.type === 'radio' ? i.value === show : worth })
      x.focus()
      draw()
      form.querySelector('.sup-k')!.textContent = r.ok ? t.kept : t.bad
    })
    $('.sup-ms').addEventListener('change', (e) => {
      medal = (e.target as HTMLInputElement).value as MedalId
      draw(true)
      sfx('metal', { vol: 0.3, rate: 1.5 })
      note({ f: { lamp: 523, door: 587, watch: 659, year: 784 }[medal], type: 'triangle', dur: 0.5, vol: 0.06 })
    })

    // ---------------------------------------------------------------- the wall
    const wall = $('.sup-pls')
    if (n) {
      const items = new Map(b.doadores.map((d) => {
        wall.insertAdjacentHTML('beforeend', plate(d, t, L))
        return [d, wall.lastElementChild as HTMLElement] as const
      }))
      const hang = (move: boolean) => {
        const was = new Map([...items.values()].map((el) => [el, el.getBoundingClientRect()]))
        sorted(b.doadores, by).forEach((d) => wall.append(items.get(d)!))
        if (move && !reducedMotion()) items.forEach((el) => {
          const a = was.get(el)!, z = el.getBoundingClientRect()
          if (a.x !== z.x || a.y !== z.y) el.animate([{ transform: `translate(${a.x - z.x}px, ${a.y - z.y}px)`, zIndex: 2 }, { transform: 'none', zIndex: 2 }], { duration: 480, easing: 'cubic-bezier(0.3, 0.8, 0.3, 1)' })
        })
      }
      hang(false)
      main.querySelectorAll<HTMLButtonElement>('[data-by]').forEach((x) => x.addEventListener('click', () => {
        if (by === x.dataset.by) return
        by = x.dataset.by as 'new' | 'big'
        setNote('support.order', by)
        main.querySelectorAll('[data-by]').forEach((y) => y.setAttribute('aria-pressed', String(y === x)))
        hang(true)
        sfx('metal', { vol: 0.35 })
      }))
    }
  })
}
const said = (n: number, t: Words) => (n ? (n === 1 ? t.in1 : put(t.inn2, { n })) : t.in0)
