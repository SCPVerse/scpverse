// /contact: the gatehouse. A porter behind the glass, an incident sheet in three copies and four rubber stamps.
// The sheet leaves by the best road that exists (data/support.ts): straight to `reportUrl`, or as a filled-in issue on
// GitHub, or, while there is neither, as text to copy, and the page says so. The porter is an SCPVerse creation.
import './contact.css'
import type { View } from '../../router'
import { put, room, tr } from '../../ui/room'
import { esc, newTab, type Text } from '../../ui/scp-page'
import { isCalm, reducedMotion } from '../../ui/calm'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { icons } from '../../ui/icons'
import { backTo } from '../../ui/history'
import { inside, placeName, rooms } from '../../data/rooms'
import { getNote, setNote } from '../../store'
import { hush as quiet, loop, sfx, voice } from '../../audio/samples'
import { denySound, stampSound } from '../../audio/sound'
import { books } from '../../data/support'
import { load, session } from '../../session'

const KINDS = ['bug', 'idea', 'lore', 'rights'] as const
type Kind = (typeof KINDS)[number]
type Road = 'send' | 'github' | 'copy'
interface Draft { kind: Kind; where: string; what: string; want: string; device: boolean; lang: boolean }
const MAX = { where: 80, what: 1500, want: 800 }
/** GitHub refuses very long addresses; past this the text is cut and the whole of it stays on the page, to copy. */
const MAX_URL = 7000

const T = {
  en: {
    h: 'Gatehouse', lead: 'Something broken, wrong or missing on the site? Fill in the sheet. One line already helps.', sheet: 'Incident sheet', demo: 'Test road, development only',
    ask: 'What is it?', kinds: { bug: ['Problem', 'Something broke'], idea: ['Idea', 'It could be better'], lore: ['Lore mistake', 'The file says otherwise'], rights: ['Copyright', 'A work used the wrong way'] } as Record<Kind, [string, string]>,
    where: 'Where on the site?', whereP: 'Page, room or SCP',
    what: { bug: 'What happened?', idea: 'What is the idea?', lore: 'What does the site say?', rights: 'Which work, and where is it?' } as Record<Kind, string>,
    want: { bug: 'What did you expect to happen?', idea: 'What would it make better?', lore: 'What does the file say? A link helps.', rights: 'What needs to change?' } as Record<Kind, string>,
    opt: '(if you like)', left: '{n} characters left', left1: '1 character left', along: 'Goes along with it', alongP: 'Untick whatever you would rather not send.', device: 'Device', lang: 'Site language', langName: 'English', touch: 'touch', calm: 'calm mode', screen: 'window',
    credits: 'Who made each work is in the', creditsL: 'credits',
    priv: { send: 'Only what is on this sheet goes, and it is erased within a year. Leave out your name, age and other personal data. If you want an answer, write to contato@scpverse.com.', github: 'The report becomes public on GitHub, so leave personal data out of it. You need an account there.', copy: 'Sending straight from here is not connected yet. For now you take the text with you, and nothing leaves your browser.' } as Record<Road, string>,
    privL: 'What happens to it', go: { send: 'Hand it to the porter', github: 'Open it on GitHub', copy: 'Copy the report' } as Record<Road, string>, busy: 'Handing it over…', kept: 'The draft is kept in this browser.', wipe: 'Tear up and start again', wipeQ: 'Press again to tear it up',
    end: {
      send: ['Received', 'The sheet went in', 'Your report arrived on {d}. Thank you for writing it down.'],
      github: ['One step left', 'It only arrives when you send it there', 'GitHub opened in another tab with the sheet filled in. Read it and press the button that creates the issue, which is GitHub’s word for a report. Without that, nobody gets it.'],
      copy: ['Copied', 'The report is with you', 'It has not been sent to anyone: the direct road is not connected yet. The draft stays in this browser, and when the road opens you can come back and hand it over.'],
      fail: ['Not delivered', 'The sheet came back', 'It did not go through, and nothing was lost. Try again in a while, or copy the text.'],
    } as Record<Road | 'fail', [string, string, string]>,
    noCopyH: 'Copy it from here', noCopy: 'The report has not been sent to anyone: the direct road is not connected yet, and the browser did not allow the copy. The text below is selected: copy it from there.', cut: 'The text was too long for the GitHub address and went there cut. The whole of it is below: paste it over.', text: 'Text of the report', ghAgain: 'GitHub did not open? Open it here', copy: 'Copy the text', copied: 'Copied', again: 'Back to the sheet', next: 'Fill in another sheet', trap: 'Leave this empty',
    other: 'Other doors', gh: 'GitHub', ghP: 'Code and open tasks', dc: 'Discord', dcP: 'To talk to people', way: 'on its way', sup: 'Site accounts', supP: 'How to help the site, if you want to',
    says: 'The porter says', ours: 'The porter and the gatehouse are SCPVerse creations. The site is a fan project, with no connection with the SCP Wiki.',
  },
  'pt-BR': {
    h: 'Portaria', lead: 'Alguma coisa quebrada, errada ou faltando no site? Preencha a folha. Uma linha já ajuda.', sheet: 'Folha de ocorrência', demo: 'Caminho de teste, só no desenvolvimento',
    ask: 'O que é?', kinds: { bug: ['Problema', 'Alguma coisa quebrou'], idea: ['Ideia', 'Podia ser melhor'], lore: ['Erro de lore', 'A ficha diz outra coisa'], rights: ['Direitos autorais', 'Uma obra usada do jeito errado'] } as Record<Kind, [string, string]>,
    where: 'Em que lugar do site?', whereP: 'Página, sala ou SCP',
    what: { bug: 'O que aconteceu?', idea: 'Qual é a ideia?', lore: 'O que o site diz?', rights: 'Qual obra, e onde ela está?' } as Record<Kind, string>,
    want: { bug: 'O que você esperava que acontecesse?', idea: 'O que ficaria melhor com ela?', lore: 'O que a ficha diz? Um link ajuda.', rights: 'O que precisa mudar?' } as Record<Kind, string>,
    opt: '(se quiser)', left: 'Restam {n} letras', left1: 'Resta 1 letra', along: 'Vai junto', alongP: 'Desmarque o que preferir não mandar.', device: 'Aparelho', lang: 'Idioma do site', langName: 'português', touch: 'toque', calm: 'modo calmo', screen: 'janela',
    credits: 'Quem fez cada obra está nos', creditsL: 'créditos',
    priv: { send: 'Vai só o que está nesta folha, e ela é apagada em até um ano. Deixe de fora nome, idade e outros dados seus. Se quiser resposta, escreva para contato@scpverse.com.', github: 'O relato fica público no GitHub, então deixe seus dados pessoais de fora. É preciso ter conta lá.', copy: 'O envio direto daqui ainda não está ligado. Por enquanto você leva o texto com você, e nada sai do seu navegador.' } as Record<Road, string>,
    privL: 'O que acontece com ele', go: { send: 'Entregar ao porteiro', github: 'Abrir no GitHub', copy: 'Copiar o relato' } as Record<Road, string>, busy: 'Entregando…', kept: 'O rascunho fica guardado neste navegador.', wipe: 'Rasgar e começar de novo', wipeQ: 'Aperte de novo para rasgar',
    end: {
      send: ['Recebido', 'A folha entrou', 'Seu relato chegou em {d}. Obrigado por anotar.'],
      github: ['Falta um passo', 'Só chega quando você enviar por lá', 'O GitHub abriu em outra aba com a folha preenchida. Leia e aperte o botão que cria a issue, que é como o GitHub chama um relato. Sem isso, ninguém recebe.'],
      copy: ['Copiado', 'O relato está com você', 'Ele não foi enviado para ninguém: o caminho direto ainda não está ligado. O rascunho fica neste navegador, e quando o caminho abrir você pode voltar e entregar.'],
      fail: ['Não entregue', 'A folha voltou', 'O envio não funcionou, e nada se perdeu. Tente de novo daqui a pouco, ou copie o texto.'],
    } as Record<Road | 'fail', [string, string, string]>,
    noCopyH: 'Copie por aqui', noCopy: 'O relato não foi enviado para ninguém: o caminho direto ainda não está ligado, e o navegador não deixou copiar sozinho. O texto aqui embaixo está selecionado: copie dali.', cut: 'O texto não coube no endereço do GitHub e foi para lá cortado. Ele inteiro está aqui embaixo: cole por cima.', text: 'Texto do relato', ghAgain: 'O GitHub não abriu? Abra por aqui', copy: 'Copiar o texto', copied: 'Copiado', again: 'Voltar para a folha', next: 'Preencher outra folha', trap: 'Deixe em branco',
    other: 'Outras portas', gh: 'GitHub', ghP: 'O código e as tarefas abertas', dc: 'Discord', dcP: 'Para conversar', way: 'a caminho', sup: 'Contabilidade do Sítio', supP: 'Como ajudar o site, se você quiser',
    says: 'O porteiro diz', ours: 'O porteiro e a portaria são criação do SCPVerse. O site é um projeto de fã, sem ligação com a SCP Wiki.',
  },
}
type Words = (typeof T)['en']
/** What the porter says. The same lines wait to be recorded in pesquisa/falas/contact.json. */
const SAY = {
  hello: tr('Yes, I am listening. What happened?', 'Pois não, pode falar. O que aconteceu?'),
  bug: tr('Broken, then. Tell me what you touched just before.', 'Quebrou, então. Me conte no que você mexeu logo antes.'),
  idea: tr('An idea. Those are rare at this window. Go on.', 'Uma ideia. Coisa rara neste guichê. Pode falar.'),
  lore: tr('Somebody read the file properly. What does it say?', 'Alguém leu a ficha direito. O que ela diz?'),
  rights: tr('That one I pass on first. Say which work and where it is.', 'Essa eu passo na frente. Diga qual obra e onde ela está.'),
  empty: tr('The sheet is blank in the middle. One line is enough.', 'A folha está em branco no meio. Uma linha basta.'),
  stuck: tr('No need for pretty words. Write it the way you would tell me.', 'Não precisa escrever bonito. Escreva como você me contaria.'),
  send: tr('It is in the tray. Mind the step on your way out.', 'Está na bandeja. Cuidado com o degrau na saída.'),
  github: tr('I filled it in. You sign it over there.', 'Eu preenchi. Quem assina é você, do lado de lá.'),
  copy: tr('My tray has no bottom yet. Keep your copy.', 'Minha bandeja ainda não tem fundo. Guarde a sua via.'),
  fail: tr('It came back. Not your fault. Try again in a while.', 'Voltou. Não foi culpa sua. Tente daqui a pouco.'),
} satisfies Record<string, Text>

const porter = `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="400" fill="#f3c969"/><path d="M0 0h400v96H0z" fill="#dda945"/>
  <g><rect x="22" y="112" width="104" height="122" rx="4" fill="#7b4a22"/><rect x="30" y="120" width="88" height="106" fill="#a5672f"/>${[0, 1, 2, 3, 4, 5].map((i) => { const x = 46 + (i % 3) * 28, y = 134 + Math.floor(i / 3) * 48; return `<circle cx="${x}" cy="${y}" r="3" fill="#43240f"/>${i === 4 ? '' : `<g stroke="#f7e6b8" stroke-width="4" fill="none"><circle cx="${x}" cy="${y + 9}" r="5"/><path d="M${x} ${y + 14}v15M${x} ${y + 22}h6M${x} ${y + 28}h6"/></g>`}` }).join('')}</g>
  <g><circle cx="334" cy="164" r="38" fill="#fffaf0" stroke="#0f3d4a" stroke-width="8"/><g class="ctt-hh"><path d="M334 164V142" stroke="#0f3d4a" stroke-width="6" stroke-linecap="round"/></g><g class="ctt-mh"><path d="M334 164V134" stroke="#0f3d4a" stroke-width="4" stroke-linecap="round"/></g><circle cx="334" cy="164" r="4" fill="#b3261e"/></g>
  <path d="M196 0v44" stroke="#0f3d4a" stroke-width="5"/><path d="M150 72q4-30 46-30t46 30z" fill="#0f3d4a"/><ellipse cx="196" cy="73" rx="28" ry="7" fill="#fff6cf"/>
  <g class="ctt-man"><path d="M74 400q2-92 82-104h84q80 12 82 104z" fill="#264a7c"/><path d="M160 292l38 44 38-44-10-22h-56z" fill="#f4efe2"/><path d="M190 322l8 10 8-10 8 68h-32z" fill="#8c2a2a"/><path d="M156 296l-16 14 34 46 24-20zM240 296l16 14-34 46-24-20z" fill="#1b365e"/>
    <path d="M98 356h34v12H98z" fill="#d9a63c"/><path d="M174 262h48v34q-24 20-48 0z" fill="#b97f5a"/>
    <path d="M140 188q0-58 58-58t58 58v34q0 58-58 58t-58-58z" fill="#cf9670"/><ellipse cx="138" cy="208" rx="11" ry="17" fill="#c18561"/><ellipse cx="258" cy="208" rx="11" ry="17" fill="#c18561"/>
    <path d="M142 180q-4 26 4 36l8-30zM254 180q4 26-4 36l-8-30z" fill="#c9c4b8"/>
    <g class="ctt-ey"><ellipse cx="174" cy="204" rx="13" ry="10" fill="#fffaf0"/><ellipse cx="222" cy="204" rx="13" ry="10" fill="#fffaf0"/><g class="ctt-pu"><circle cx="174" cy="204" r="5.5" fill="#2a1a10"/><circle cx="222" cy="204" r="5.5" fill="#2a1a10"/></g></g>
    <path d="M158 188q15-10 30-2M208 186q15-8 30 2" stroke="#b7b1a3" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M198 204q-12 24-2 28 6 2 12-2" fill="none" stroke="#a56c49" stroke-width="5" stroke-linecap="round"/>
    <path d="M198 238q-20-12-36 6 16 14 36 4 20 10 36-4-16-18-36-6z" fill="#dcd6c8"/><path class="ctt-mo" d="M184 257q14 6 28 0" stroke="#7d4a30" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M132 168q-2-62 66-62t66 62z" fill="#1b365e"/><path d="M126 168q72-24 144 0l6 14q-78-20-156 0z" fill="#0c1f3a"/><circle cx="198" cy="138" r="13" fill="#d9a63c"/><circle cx="198" cy="135" r="4" fill="#7a4f12"/><path d="M196 136h4l3 9h-10z" fill="#7a4f12"/></g></svg>`

const lone = (s: string) => s.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '$1')
const deviceOf = (t: Words): string => {
  const u = navigator.userAgent
  const b = /(Edg|OPR|SamsungBrowser|Firefox|FxiOS|CriOS|Chrome)\/(\d+)/.exec(/Edg\//.test(u) ? u.slice(u.indexOf('Edg/')) : /OPR\//.test(u) ? u.slice(u.indexOf('OPR/')) : u)
  const name = b ? `${{ Edg: 'Edge', OPR: 'Opera', SamsungBrowser: 'Samsung Internet', FxiOS: 'Firefox', CriOS: 'Chrome' }[b[1]] ?? b[1]} ${b[2]}` : /Safari\//.test(u) ? `Safari ${/Version\/(\d+)/.exec(u)?.[1] ?? ''}`.trim() : '?'
  const os = /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iOS' : /Windows/.test(u) ? 'Windows' : /Mac OS X/.test(u) ? (navigator.maxTouchPoints > 1 ? 'iPadOS' : 'macOS') : /Linux/.test(u) ? 'Linux' : '?'
  return [name, os, `${t.screen} ${innerWidth}×${innerHeight}`, ...(matchMedia('(pointer: coarse)').matches ? [t.touch] : []), ...(isCalm() ? [t.calm] : [])].join(', ')
}

const NOTE = 'contact.draft'
export function contactView(): View {
  setHere(
    tr('Tell us about a problem, an idea or a mistake. Pick a stamp, write what happened and hand in the sheet.', 'Conte um problema, uma ideia ou um erro. Escolha um carimbo, escreva o que aconteceu e entregue a folha.'),
    tr('What you write stays in this browser until you hand it in.', 'O que você escreve fica neste navegador até você entregar.'),
  )
  const b = books()
  const { reportUrl, github, discord } = b.links
  const road: Road = reportUrl ? 'send' : github ? 'github' : 'copy'
  const prev = backTo('/contact')?.href ?? ''
  const fresh = (): Draft => ({ kind: 'bug', where: '', what: '', want: '', device: true, lang: true })
  const blank = fresh()
  // a draft with a field of another shape (an edited file) must not lock the door for good
  const old = Object.entries(getNote<Partial<Draft>>(NOTE, {})).filter(([k, v]) => typeof v === typeof blank[k as keyof Draft] && (k !== 'kind' || KINDS.includes(v as Kind)))
  let d: Draft = { ...blank, ...Object.fromEntries(old) }
  const written = () => !!(d.what.trim() || d.want.trim())
  // the page the visitor came from is filled in, unless there is an older draft about another one
  let auto = !written() && !d.where.trim()
  /** Where the sheet is: on the desk, or at one of its ends. Survives a change of language. */
  let end: { how: Road | 'fail'; at: Date; copied: boolean; cut: boolean } | null = null
  let line: keyof typeof SAY = 'hello'

  return room('ctt', tr('Gatehouse', 'Portaria'), (main, L, off) => {
    const t: Words = T[L]
    const names = new Map([...rooms, ...inside].flatMap((r) => [r.name.en, r.name['pt-BR']].map((x) => [x.toLowerCase(), r.href] as const)))
    const here = prev ? placeName(prev, L) : null
    if (here) names.set(here.toLowerCase(), prev)
    if (auto && here) d.where = here
    const keep = () => setNote(NOTE, written() || (!auto && d.where.trim()) ? d : undefined)
    const device = deviceOf(t)
    const link = (href: string, label: string, cls = '') => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}${icons.external}${newTab()}</a>`

    const report = () => {
      const w = lone(d.where.trim())
      const path = names.get(w.toLowerCase())
      return [
        `${t.kinds[d.kind][0]} · SCPVerse`,
        ...(w ? [`${t.where} ${w}${path ? ` (${path})` : ''}`] : []),
        `\n${t.what[d.kind]}\n${lone(d.what.trim())}`,
        ...(d.want.trim() ? [`\n${t.want[d.kind]}\n${lone(d.want.trim())}`] : []),
        ...(d.device || d.lang ? [''] : []),
        ...(d.device ? [`${t.device}: ${device}`] : []),
        ...(d.lang ? [`${t.lang}: ${t.langName}`] : []),
      ].join('\n')
    }
    /** The new-issue address, already filled in. Cuts by whole characters, so no letter arrives broken. */
    const issue = (): { url: string; cut: boolean } => {
      const first = [...lone(d.what.trim()).replace(/\s+/g, ' ')]
      const title = `[${t.kinds[d.kind][0]}] ${first.slice(0, 60).join('')}${first.length > 60 ? '…' : ''}`
      const make = (body: string) => `${github!.replace(/\/+$/, '')}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`
      const all = [...report()]
      if (make(all.join('')).length <= MAX_URL) return { url: make(all.join('')), cut: false }
      let lo = 0, hi = all.length
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1
        if (make(`${all.slice(0, mid).join('')}…`).length <= MAX_URL) lo = mid
        else hi = mid - 1
      }
      return { url: make(`${all.slice(0, lo).join('')}…`), cut: true }
    }

    const door = (href: string | null, label: string, what: string) => `<li>${href ? link(href, label) : `<b>${label}</b>`}<span>${href ? what : t.way}</span></li>`
    main.innerHTML = `${b.demo ? `<p class="ctt-demo">${t.demo}</p>` : ''}<div class="ctt-g">
      <div class="ctt-l"><header><h1>${t.h}</h1><p>${t.lead}</p></header>
        <div class="ctt-w"><div class="ctt-gl">${porter}</div><div class="ctt-tr"><i></i></div></div>
        <p class="ctt-say" aria-live="polite"><span class="sr-only">${t.says}: </span><q></q></p></div>
      <div class="ctt-r"></div></div>
      <section class="ctt-o"><h2>${t.other}</h2><ul>${door(github, t.gh, t.ghP)}${door(discord, t.dc, t.dcP)}<li><a href="/support">${t.sup}</a><span>${t.supP}</span></li></ul><p>${t.ours}</p></section>`
    const side = main.querySelector<HTMLElement>('.ctt-r')!
    const man = main.querySelector<HTMLElement>('.ctt-w')!
    const speech = main.querySelector<HTMLElement>('.ctt-say q')!
    const say = (k: keyof typeof SAY, aloud = true) => {
      line = k
      speech.textContent = SAY[k][L]
      if (!aloud) return
      man.classList.remove('is-talk')
      void man.offsetWidth
      man.classList.add('is-talk')
      void voice(`contact.${k}`, { through: 'pa' })
    }
    say(line, false)
    const air = loop('chuva', 0.13)
    const timers: number[] = []
    let stop: AbortController | null = null
    let gone = false
    /** Turnstile, only when the owner turned it on. */
    let robot: { token: string; reset: () => void } | null = null
    const now = new Date()
    man.style.setProperty('--hh', `${(now.getHours() % 12) * 30 + now.getMinutes() / 2}deg`)
    man.style.setProperty('--mh', `${now.getMinutes() * 6}deg`)
    const hint = stuck(() => say('stuck'), { after: 40, when: () => !end && !d.what.trim() })
    off(() => {
      gone = true
      air.stop()
      hint.stop()
      stop?.abort()
      quiet()
      timers.forEach(clearTimeout)
    })

    const area = (id: 'what' | 'want') => `<div class="ctt-fd"><label for="ctt-${id}"><span data-l="${id}">${t[id][d.kind]}</span>${id === 'want' ? ` <small>${t.opt}</small>` : ''}</label>
      <textarea id="ctt-${id}" rows="${id === 'what' ? 5 : 3}" maxlength="${MAX[id]}" ${id === 'what' ? 'aria-required="true"' : ''}>${esc(d[id])}</textarea><p class="ctt-ct" data-c="${id}" aria-live="polite"></p></div>`

    // ---------------------------------------------------------------- the sheet
    const sheet = (focus = false) => {
      side.innerHTML = `<form class="ctt-f" novalidate><h2>${t.sheet}</h2><span class="ctt-mk" aria-hidden="true"></span>
        <fieldset><legend>${t.ask}</legend><div class="ctt-ks">${KINDS.map((k) => `<label class="ctt-k k-${k}"><input type="radio" name="ctt-k" value="${k}" class="sr-only" ${d.kind === k ? 'checked' : ''}/><i aria-hidden="true"></i><b>${t.kinds[k][0]}</b><span>${t.kinds[k][1]}</span></label>`).join('')}</div></fieldset>
        <div class="ctt-fd"><label for="ctt-where">${t.where} <small>${t.opt}</small></label><input id="ctt-where" type="text" list="ctt-list" maxlength="${MAX.where}" autocomplete="off" placeholder="${t.whereP}" value="${esc(d.where)}" /><datalist id="ctt-list">${rooms.map((r) => `<option value="${esc(r.name[L])}"></option>`).join('')}</datalist></div>
        ${area('what')}${area('want')}
        <p class="ctt-cr" ${d.kind === 'rights' ? '' : 'hidden'}>${t.credits} <a href="/credits">${t.creditsL}</a>.</p>
        <fieldset class="ctt-al"><legend>${t.along}</legend><p>${t.alongP}</p>${(['device', 'lang'] as const).map((k) => `<label class="ctt-tg"><input type="checkbox" data-t="${k}" ${d[k] ? 'checked' : ''}/><span><b>${t[k]}</b> ${k === 'device' ? esc(device) : t.langName}</span></label>`).join('')}</fieldset>
        <div class="ctt-tp" aria-hidden="true"><label>${t.trap}<input type="text" name="website" tabindex="-1" autocomplete="off" /></label></div>
        <div class="ctt-hm" hidden></div>
        <p class="ctt-pv">${t.priv[road]}${road === 'send' ? ` <a href="/privacy">${t.privL}</a>` : ''}</p>
        <div class="ctt-bs"><button type="submit" class="ctt-go">${t.go[road]}${road === 'github' ? icons.external : ''}</button><button type="button" class="ctt-wp" data-wipe>${t.wipe}</button></div><p class="ctt-kp">${t.kept}</p></form>`
      const f = side.querySelector<HTMLFormElement>('form')!
      const count = (id: 'what' | 'want') => {
        const n = MAX[id] - d[id].length
        f.querySelector(`[data-c="${id}"]`)!.textContent = n > 120 ? '' : n === 1 ? t.left1 : put(t.left, { n })
      }
      const mark = (hit: boolean) => {
        const m = f.querySelector<HTMLElement>('.ctt-mk')!
        m.textContent = t.kinds[d.kind][0]
        m.className = `ctt-mk k-${d.kind}${hit ? ' is-hit' : ''}`
        f.querySelector('[data-l="what"]')!.textContent = t.what[d.kind]
        f.querySelector('[data-l="want"]')!.textContent = t.want[d.kind]
        f.querySelector<HTMLElement>('.ctt-cr')!.hidden = d.kind !== 'rights'
      }
      mark(false)
      count('what')
      count('want')
      f.addEventListener('input', (e) => {
        const x = e.target as HTMLInputElement
        if (x.id === 'ctt-where') {
          d.where = x.value
          auto = false
        } else if (x.id === 'ctt-what' || x.id === 'ctt-want') {
          const id = x.id.slice(4) as 'what' | 'want'
          d[id] = x.value
          count(id)
          if (id === 'what') x.removeAttribute('aria-invalid')
        } else return
        keep()
      })
      f.addEventListener('change', (e) => {
        const x = e.target as HTMLInputElement
        if (x.name === 'ctt-k') {
          d.kind = x.value as Kind
          mark(true)
          stampSound()
          say(d.kind)
        } else if (x.dataset.t) {
          d[x.dataset.t as 'device' | 'lang'] = x.checked
          sfx('papel', { vol: 0.4 })
        } else return
        keep()
      })
      f.addEventListener('focusin', () => man.classList.add('is-look'))
      f.addEventListener('focusout', () => man.classList.remove('is-look'))
      let armed = 0
      f.querySelector('[data-wipe]')!.addEventListener('click', (e) => {
        const b = e.currentTarget as HTMLElement
        if (written() && !armed) {
          b.textContent = t.wipeQ
          armed = window.setTimeout(() => ((armed = 0), (b.textContent = t.wipe)), 6000)
          return
        }
        clearTimeout(armed)
        sfx('papel-grande', { vol: 0.6 })
        d = fresh()
        auto = true
        if (here) d.where = here
        keep()
        say('hello')
        sheet(true)
      })
      f.addEventListener('submit', (e) => {
        e.preventDefault()
        if (stop) return
        if (!d.what.trim()) {
          const a = f.querySelector<HTMLTextAreaElement>('#ctt-what')!
          a.setAttribute('aria-invalid', 'true')
          a.focus()
          denySound()
          return say('empty')
        }
        void leave(f)
      })
      robot = null
      if (road === 'send') void load().then(async () => {
        const key = session().open?.turnstile
        const at = f.querySelector<HTMLElement>('.ctt-hm')!
        if (!key || !at.isConnected) return
        const { person } = await import('../../ui/person')
        at.hidden = false
        robot = await person(at, key, L)
      }).catch(() => {})
      if (focus) f.querySelector<HTMLInputElement>('input[name="ctt-k"]:checked')!.focus({ preventScroll: true })
    }

    // ---------------------------------------------------------------- the roads out
    const copyText = async (s: string) => {
      try {
        await navigator.clipboard.writeText(s)
        return true
      } catch {
        return false
      }
    }
    const finish = (how: Road | 'fail', o: { copied?: boolean; cut?: boolean } = {}) => {
      end = { how, at: new Date(), copied: !!o.copied, cut: !!o.cut }
      ending(true)
      say(how)
      if (how === 'fail') denySound()
      else stampSound()
    }
    const leave = async (f: HTMLFormElement) => {
      // the bait was taken: probably a machine. A person whose browser filled it in still keeps the text.
      if (f.querySelector<HTMLInputElement>('[name="website"]')!.value) return finish('fail')
      if (road === 'copy') return finish('copy', { copied: await copyText(report()) })
      if (road === 'github') {
        const { url, cut } = issue()
        window.open(url, '_blank', 'noopener,noreferrer')
        return finish('github', { cut })
      }
      const go = f.querySelector<HTMLButtonElement>('.ctt-go')!
      go.disabled = true
      go.textContent = t.busy
      f.classList.add('is-in')
      sfx('papel', { vol: 0.6 })
      const cut = (stop = new AbortController())
      const late = window.setTimeout(() => cut.abort(), 12000)
      timers.push(late)
      const w = d.where.trim()
      const body = { v: 1, kind: d.kind, where: lone(w), path: names.get(w.toLowerCase()) ?? null, what: lone(d.what.trim()), want: lone(d.want.trim()), device: d.device ? device : null, lang: d.lang ? L : null, ...(robot ? { turnstile: robot.token } : {}) }
      const seen = new Promise((r) => timers.push(window.setTimeout(r, reducedMotion() ? 0 : 750)))
      const ok = await fetch(reportUrl!, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: cut.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }).then((r) => r.ok, () => false)
      clearTimeout(late)
      if (gone) return
      await seen
      stop = null
      if (gone) return
      if (!ok) {
        robot?.reset()
        return finish('fail')
      }
      finish('send')
      d = fresh()
      auto = true
      keep()
    }

    // ---------------------------------------------------------------- the ends
    const ending = (focus = false) => {
      const e = end!
      const [mark, title, body] = t.end[e.how]
      const own = e.how !== 'send'
      const missed = e.how === 'copy' && !e.copied
      side.innerHTML = `<section class="ctt-e e-${e.how}"><span class="ctt-mk is-hit k-${e.how === 'fail' ? 'bug' : e.how === 'send' ? 'idea' : 'lore'}" aria-hidden="true">${missed ? t.end.github[0] : mark}</span><h2>${missed ? t.noCopyH : title}</h2>
        <p>${missed ? t.noCopy : put(body, { d: e.at.toLocaleString(L, { dateStyle: 'long', timeStyle: 'short' }) })}</p>${e.cut ? `<p><b>${t.cut}</b></p>` : ''}
        ${e.how === 'github' ? `<p>${link(issue().url, t.ghAgain)}</p>` : ''}
        ${own ? `<label for="ctt-out">${t.text}</label><textarea id="ctt-out" readonly rows="12">${esc(report())}</textarea>` : ''}
        <div class="ctt-bs">${own ? `<button type="button" class="ctt-go" data-again>${t.again}</button><button type="button" class="ctt-wp" data-copy>${t.copy}</button>` : `<button type="button" class="ctt-go" data-next>${t.next}</button>`}</div></section>`
      const text = side.querySelector<HTMLTextAreaElement>('#ctt-out')
      if (focus) {
        focusEnd(side.querySelector<HTMLElement>('.ctt-e')!)
        const top = side.getBoundingClientRect().top
        if (top < 0 || top > innerHeight * 0.6) side.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'instant' : 'smooth' })
        if (missed && text) timers.push(window.setTimeout(() => (text.focus({ preventScroll: true }), text.select()), 120))
      }
      side.querySelector('[data-copy]')?.addEventListener('click', async (ev) => {
        const x = ev.currentTarget as HTMLElement
        if (await copyText(text!.value)) {
          x.textContent = t.copied
          sfx('papel', { vol: 0.5 })
        } else {
          text!.focus()
          text!.select()
        }
      })
      side.querySelector('[data-again], [data-next]')!.addEventListener('click', () => {
        end = null
        if (auto && here) d.where = here
        say('hello')
        sheet(true)
        sfx('papel', { vol: 0.5 })
      })
    }
    if (end) ending()
    else sheet()
  })
}
