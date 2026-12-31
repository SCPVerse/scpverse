// The badge at the top of My folder: signing in with Google, the codename, and everything a person can do with the account.
// C4: the card and what is to be decided now go on top; what is only administration goes to `desk`, at the end of the page.
// Each is one element that survives the redraws of the folder, so nothing typed in it is lost when another device writes.
import './account.css'
import { getLang, onLang, type Lang } from '../../i18n'
import { answer, leave, load, onSession, put, session } from '../../session'
import { donationCode, emptyHere, eraseAccount, myDataUrl, online, setWall, signIn, signInTrouble, signOut, type Wall } from '../../online'
import { AGE } from '../../data/legal'
import { LEVELS } from '../../data/clearance'
import { MEDALS, medalSvg } from '../../data/support'
import { cardSvg } from '../../ui/card'
import { foundingMedal, FOUNDING } from '../../data/founding'
import { cardNow, cleanCard, marked } from '../../data/person'
import { endSignIn, pickCodename, signIns, type SignIn } from '../../online-more'
import { kept } from '../../online'
import { GOOGLE as G } from '../../ui/google'
import { showFriends } from './show-card'
import { sectorChooser, bindSector } from './sector-choose'
import { esc } from '../../ui/scp-page'
import { setNote } from '../../store'

const T = {
  en: {
    h: 'Your badge', desk: 'Account and data', pick: 'Which of these is you?', pickP: 'Three codenames were drawn for you. Choose one now; it stays for good.', pickGo: 'Use {n}', pickNo: 'Somebody took that one a moment ago. Here are three more.',
    kept: 'Saved in your account at {t}', keptD: 'Saved in your account on {d}, at {t}', wait: 'Waiting to be saved. It goes by itself in a few minutes.', first: 'Saving in your account…', friends: 'Show my friends', clean: 'Clean the badge', whole: 'Undo what SCP-914 did', next: 'Next', devs: 'Where you are signed in', dev: 'Signed in on {d}', here: 'this device', endOne: 'Sign out there', endHere: 'Sign out here', founder: 'You came while the Site was still being built.',
    lead: 'With a badge, this folder opens on any device, and your votes at the end of each SCP are counted.',
    what: 'You sign in with Google. We receive an account number and nothing else: no name, no e-mail, no picture. The site draws a codename for you.',
    age: 'I am {n} or older', ageNo: 'Tick the box above first. A badge is only for people aged {n} or over. Everything else on the site works without one.', go: 'Continue with Google', priv: 'What we keep and for how long', terms: 'Terms of use', none: 'You can go on without a badge: the folder stays in this browser, as always.',
    bad: { denied: 'You gave up halfway, and that is fine. No badge was made.', expired: 'That took more than ten minutes and the page closed. Try again.', failed: 'Google did not confirm the sign-in. Try again in a while.' } as Record<string, string>,
    since: 'Since {d}', 
    data: 'Download my data', out: 'Sign out', all: 'Sign out of every device', more: 'Erase my account', erase: 'Erase my account', eraseP: 'It erases the badge, the copy of the folder, your votes and the sign-ins, at once. This cannot be undone. The folder in this browser stays.', eraseY: 'Press again to erase for good', fail: 'The server did not answer. Nothing changed. Try again.',
    left: 'You signed out. The folder is still in this browser. If other people use this device, empty it.', gone: 'Your account was erased. The folder is still in this browser.', empty: 'Empty this browser', keep: 'Leave it here',
    stop: {
      signed_out: 'Your sign-in has ended. The folder here is intact. Sign in again to keep the devices together.',
      too_big: 'The folder no longer fits in the account, so it stopped travelling. Nothing was lost here.',
      emptied: 'You emptied the folder on another device. What about this one?',
      other: 'The folder in this browser was with another badge. Is it yours too?',
    } as Record<string, string>,
    emptyToo: 'Empty here as well', keepThis: 'Keep what is here', join: 'It is mine, join the two', fresh: 'Not mine, start with my own',
    medals: 'Your medals', code: 'The code of your badge proves, by e-mail, that the account is yours if one day you cannot sign in. Keep it somewhere.', get: 'Show the code', codeH: 'The code of your badge', help: 'Whoever supports the site with the badge open gets the medal here.', helpL: 'Site accounts', copy: 'Copy', copied: 'Copied',
    wall: 'Your plate on the wall', w: { anon: 'Without a name', codename: 'With my codename' } as Record<Wall['show'], string>, wv: 'Show the amount too', save: 'Save the plate', saved: 'Saved.',
  },
  'pt-BR': {
    h: 'Seu crachá', desk: 'Conta e dados', pick: 'Qual destes é você?', pickP: 'Três codinomes foram sorteados para você. Escolha um agora; ele fica para sempre.', pickGo: 'Usar {n}', pickNo: 'Alguém pegou esse agora há pouco. Aqui estão outros três.',
    kept: 'Guardada na sua conta às {t}', keptD: 'Guardada na sua conta em {d}, às {t}', wait: 'Esperando para guardar. Vai sozinha em alguns minutos.', first: 'Guardando na sua conta…', friends: 'Mostrar aos amigos', clean: 'Limpar o crachá', whole: 'Desfazer o que o SCP-914 fez', next: 'Próximo', devs: 'Onde você está conectado', dev: 'Entrada de {d}', here: 'este aparelho', endOne: 'Encerrar esta', endHere: 'Sair daqui', founder: 'Você chegou com o Sítio ainda em obras.',
    lead: 'Com um crachá, esta pasta abre em qualquer aparelho, e seus votos no fim de cada SCP entram na conta.',
    what: 'Você entra com o Google. Nós recebemos um número de conta e mais nada: nem nome, nem e-mail, nem foto. O site sorteia um codinome para você.',
    age: 'Tenho {n} anos ou mais', ageNo: 'Marque a caixa aí em cima primeiro. O crachá é só para quem tem {n} anos ou mais. O resto do site funciona sem ele.', go: 'Continuar com o Google', priv: 'O que guardamos e por quanto tempo', terms: 'Termos de uso', none: 'Dá para seguir sem crachá: a pasta fica neste navegador, como sempre.',
    bad: { denied: 'Você desistiu no meio do caminho, e tudo bem. Nenhum crachá foi feito.', expired: 'Demorou mais de dez minutos e a página fechou. Tente de novo.', failed: 'O Google não confirmou a entrada. Tente de novo daqui a pouco.' } as Record<string, string>,
    since: 'Desde {d}', 
    data: 'Baixar os meus dados', out: 'Sair', all: 'Sair de todos os aparelhos', more: 'Apagar minha conta', erase: 'Apagar minha conta', eraseP: 'Apaga o crachá, a cópia da pasta, os votos e as entradas, na hora. Não tem volta. A pasta deste navegador continua aqui.', eraseY: 'Aperte de novo para apagar de vez', fail: 'O servidor não respondeu. Nada mudou. Tente de novo.',
    left: 'Você saiu. A pasta continua neste navegador. Se outras pessoas usam este aparelho, esvazie.', gone: 'Sua conta foi apagada. A pasta continua neste navegador.', empty: 'Esvaziar este navegador', keep: 'Deixar aqui',
    stop: {
      signed_out: 'Sua entrada venceu. A pasta daqui está inteira. Entre de novo para os aparelhos continuarem juntos.',
      too_big: 'A pasta não cabe mais na conta e parou de viajar. Nada se perdeu aqui.',
      emptied: 'Você esvaziou a pasta em outro aparelho. E esta aqui?',
      other: 'A pasta deste navegador estava com outro crachá. Ela também é sua?',
    } as Record<string, string>,
    emptyToo: 'Esvaziar aqui também', keepThis: 'Ficar com o que está aqui', join: 'É minha, juntar as duas', fresh: 'Não é minha, abrir só a minha',
    medals: 'Suas medalhas', code: 'O código do crachá prova, por e-mail, que a conta é sua se um dia você não conseguir entrar. Guarde em algum lugar.', get: 'Mostrar o código', codeH: 'O código do crachá', help: 'Quem apoia o site com o crachá aberto recebe a medalha aqui.', helpL: 'Contabilidade do Sítio', copy: 'Copiar', copied: 'Copiado',
    wall: 'Sua placa na parede', w: { anon: 'Sem nome', codename: 'Com o meu codinome' } as Record<Wall['show'], string>, wv: 'Mostrar também o valor', save: 'Guardar a placa', saved: 'Guardado.',
  },
}
const put_ = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w)\}/g, (_, k: string) => String(o[k]))
const day = (iso: string, L: Lang) => new Date(iso).toLocaleDateString(L, { day: 'numeric', month: 'short', year: 'numeric' })

type Said = '' | 'taken' | 'age' | 'fail' | 'left' | 'gone' | 'saved' | 'denied' | 'expired' | 'failed'
/** The section, kept by whoever shows the folder. `changed` hears that the account came or went; `stop` ends the listening. */
export function badge(changed: () => void): { el: HTMLElement; desk: HTMLElement; stop: () => void } {
  const el = document.createElement('section')
  el.className = 'ac'
  const desk = document.createElement('section')
  desk.className = 'ac-desk'
  desk.hidden = true
  let devices: SignIn[] | null = null
  let said: Said = online() ? ((signInTrouble() as Said | null) ?? '') : ''
  let armed = 0
  let old = false

  const picture = (L: Lang) => {
    const c = cardNow(L)
    return `<div class="ac-c${c.finish === 4 ? ' is-fine' : ''}">${cardSvg(c, L, `role="img" aria-label="${esc(`${T[L].h}: ${c.name ?? c.rank}`)}"`)}</div>`
  }
  const savedLine = (L: Lang) => {
    const t = T[L]
    if (kept.waiting) return kept.at ? t.wait : t.first
    if (!kept.at) return ''
    const at = new Date(kept.at)
    const time = at.toLocaleTimeString(L, { hour: '2-digit', minute: '2-digit' })
    return at.toDateString() === new Date().toDateString() ? put_(t.kept, { t: time }) : put_(t.keptD, { t: time, d: day(at.toISOString(), L) })
  }
  const say = (s: string, tone = '') => `<p class="ac-s${tone}" role="status">${s}</p>`
  const draw = () => {
    const L = getLang()
    const t = T[L]
    const k = L === 'en' ? 'en' : 'pt'
    const { asked, open, account: a, stop } = session()
    const c = cardNow(L)
    const lv = LEVELS[c.level as 0]
    const word = said === 'age' ? put_(t.ageNo, { n: AGE }) : said === 'fail' ? t.fail : t.bad[said]
    const after = said === 'left' || said === 'gone' ? `<div class="ac-q"><p role="status">${said === 'left' ? t.left : t.gone}</p><div><button type="button" class="b" data-a="clear">${t.empty}</button><button type="button" class="b is-l" data-a="stay">${t.keep}</button></div></div>` : ''
    const ask = stop === 'emptied' || stop === 'other'
    const question = stop && a ? `<div class="ac-q"><p role="status">${t.stop[stop]}</p>${ask ? `<div>${stop === 'emptied' ? `<button type="button" class="b" data-a="empty">${t.emptyToo}</button><button type="button" class="b is-l" data-a="keep">${t.keepThis}</button>` : `<button type="button" class="b" data-a="join">${t.join}</button><button type="button" class="b is-l" data-a="empty">${t.fresh}</button>`}</div>` : ''}</div>` : ''
    const names = a?.names?.length ? `<div class="ac-pick"><h3>${t.pick}</h3><p>${said === 'taken' ? t.pickNo : t.pickP}</p><div>${a.names.map((n) => `<button type="button" data-a="name" data-n="${esc(n)}" aria-label="${esc(put_(t.pickGo, { n }))}">${cardSvg({ ...c, name: n }, L, 'aria-hidden="true"')}</button>`).join('')}</div></div>` : ''
    const signin = !a && asked && open?.login ? `<div class="ac-in"><p>${t.lead}</p><p>${t.what} <a href="/privacy">${t.priv}</a> · <a href="/terms">${t.terms}</a></p>
        ${stop === 'signed_out' ? say(t.stop.signed_out, ' is-warn') : ''}<label class="ac-k"><input type="checkbox" data-age ${old ? 'checked' : ''}/><span>${put_(t.age, { n: AGE })}</span></label>
        ${word ? say(word, ' is-warn') : ''}<button type="button" class="ac-go" data-a="in">${G}<span>${t.go}</span></button><p class="ac-m">${t.none}</p></div>` : ''
    const open2 = !!el.querySelector('.sc[open]')
    el.innerHTML = `${after}${question}${names || `<div class="ac-g">${picture(L)}<div>
        <h2>${esc(c.name ?? t.h)}</h2><p class="ac-lv"><b>${L === 'en' ? 'Level' : 'Nível'} ${c.level}, ${c.rank}.</b> ${lv.opens[k]}</p>${c.level < 4 ? `<p class="ac-nx"><b>${t.next}:</b> ${LEVELS[(c.level + 1) as 0].how[k]}</p>` : ''}
        ${c.founder ? `<p class="ac-fd">${foundingMedal()}<span><b>${FOUNDING[L]}</b>${t.founder}</span></p>` : ''}
        ${sectorChooser(L, open2)}
        <p class="ac-b"><button type="button" class="b" data-a="friends">${t.friends}</button>${marked() ? `<button type="button" class="b is-l" data-a="clean">${t.clean}</button>` : ''}${c.finish != null ? `<button type="button" class="b is-l" data-a="whole">${t.whole}</button>` : ''}</p>
        ${a && !stop ? `<p class="ac-kept" data-kept role="status">${savedLine(L)}</p>` : ''}${signin}</div></div>`}`
    desk.hidden = !a
    if (!a) return void (desk.innerHTML = '')
    const w = a.wall
    desk.innerHTML = `<h2>${t.desk}</h2>
        ${a.medals.length ? `<div><h3>${t.medals}</h3><ul class="ac-ms">${a.medals.map((m) => `<li>${medalSvg(m.medal)}<b>${MEDALS.find((x) => x.id === m.medal)!.name[L]}</b><span>${day(`${m.day}T12:00:00`, L)}</span></li>`).join('')}</ul></div>` : ''}
        <div><h3>${t.devs}</h3><ul class="ac-dv">${(devices ?? []).map((d) => `<li><span>${put_(t.dev, { d: day(`${d.day}T12:00:00`, L) })}${d.here ? `, <b>${t.here}</b>` : ''}</span><button type="button" class="b is-l" data-a="${d.here ? 'out' : 'end'}" data-id="${esc(d.id)}">${d.here ? t.endHere : t.endOne}</button></li>`).join('')}</ul>${(devices?.length ?? 0) > 1 ? `<p><button type="button" class="b is-l" data-a="all">${t.all}</button></p>` : devices ? '' : `<p><button type="button" class="b is-l" data-a="out">${t.out}</button></p>`}</div>
        <div><h3>${t.codeH}</h3>${open!.support ? `<p>${t.help} <a href="/support">${t.helpL}</a></p>` : ''}<p>${t.code}</p><p class="ac-d">${a.code ? `<output>${esc(a.code)}</output><button type="button" class="b is-l" data-a="copy">${t.copy}</button>` : `<button type="button" class="b is-l" data-a="code">${t.get}</button>`}</p></div>
        ${a.medals.length ? `<form class="ac-w"><fieldset><legend>${t.wall}</legend>${(['anon', 'codename'] as const).map((x) => `<label class="ac-k"><input type="radio" name="ac-w" value="${x}" ${w.show === x ? 'checked' : ''}/><span>${t.w[x]}</span></label>`).join('')}
          <label class="ac-k"><input type="checkbox" name="value" ${w.value ? 'checked' : ''}/><span>${t.wv}</span></label></fieldset><button class="b is-l">${t.save}</button></form>` : ''}
        ${word ? say(word, ' is-warn') : said === 'saved' ? say(t.saved) : ''}
        <p class="ac-b"><a class="b is-l" href="${myDataUrl()}" download>${t.data}</a></p>
        <details${armed ? ' open' : ''}><summary>${t.more}</summary><p>${t.eraseP}</p><p><button type="button" class="b is-red" data-a="erase">${armed ? t.eraseY : t.erase}</button></p></details>`
  }
  let whose = ''
  /** C6: the list is asked for once per account, and again after one of them ends. */
  const askDevices = async () => {
    const who = session().account?.codename ?? ''
    if (who === whose) return
    whose = who
    devices = who ? await signIns() : null
    if (who) draw()
  }
  const tell = (s: Said) => {
    said = s
    draw()
  }

  const acts: Record<string, (b: HTMLButtonElement) => Promise<unknown> | unknown> = {
    in: () => {
      if (!old) {
        tell('age')
        el.querySelector<HTMLElement>('[data-age]')!.focus()
      } else signIn('/mine')
    },
    out: async () => ((await signOut()) ? (leave(), tell('left')) : tell('fail')),
    all: async () => ((await signOut(true)) ? (leave(), tell('left')) : tell('fail')),
    erase: async (b) => {
      if (!armed) {
        b.textContent = T[getLang()].eraseY
        armed = window.setTimeout(() => { armed = 0; draw() }, 6000)
        return
      }
      clearTimeout(armed)
      armed = 0
      if (await eraseAccount()) {
        leave()
        tell('gone')
      } else tell('fail')
    },
    name: async (b) => {
      const r = await pickCodename(b.dataset.n!)
      if (r.ok) {
        said = ''
        put({ codename: r.data.codename, names: null })
      } else if (r.error === 'taken') {
        await load(true)
        tell('taken')
      } else if (r.error === 'already') await load(true)
      else tell('fail')
    },
    end: async (b) => {
      const r = await endSignIn(b.dataset.id!)
      if (!r.ok) return tell('fail')
      if (r.data.out) return leave(), tell('left')
      devices = r.data.sessions
      draw()
    },
    friends: () => showFriends(),
    clean: () => { cleanCard(); draw(); changed() },
    whole: () => { setNote('me.finish', null); draw() },
    clear: () => {
      emptyHere()
      tell('')
      window.dispatchEvent(new Event('scpverse:mine'))
    },
    stay: () => tell(''),
    empty: async () => { await answer('empty'); window.dispatchEvent(new Event('scpverse:mine')) },
    keep: () => answer('keep'),
    join: () => answer('join'),
    code: async () => {
      const code = await donationCode()
      if (!code) return tell('fail')
      said = ''
      put({ code })
    },
    copy: async (b) => {
      try {
        await navigator.clipboard.writeText(session().account!.code!)
        b.textContent = T[getLang()].copied
      } catch {
        getSelection()?.selectAllChildren(el.querySelector('output')!)
      }
    },
  }
  const onClick = async (e: Event) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-a]')
    if (!b || b.disabled) return
    e.stopPropagation()
    b.disabled = true
    await acts[b.dataset.a!](b)
    b.disabled = false
    const box = desk.contains(e.currentTarget as Node) ? desk : el
    if (!box.contains(document.activeElement) && !b.isConnected) box.querySelector<HTMLElement>('[role="status"], h2')?.scrollIntoView({ block: 'nearest' })
  }
  el.addEventListener('click', onClick)
  desk.addEventListener('click', onClick)
  bindSector(el, draw)
  el.addEventListener('change', (e) => {
    const x = e.target as HTMLInputElement
    if (x.matches('[data-age]')) {
      old = x.checked
      if (said === 'age') tell('')
    }
  })
  desk.addEventListener('submit', async (e) => {
    e.preventDefault()
    const f = e.target as HTMLFormElement
    const show = (f.elements.namedItem('ac-w') as RadioNodeList).value as Wall['show']
    const r = await setWall(show, (f.elements.namedItem('value') as HTMLInputElement).checked)
    if (!r.ok) return tell('fail')
    said = 'saved'
    put({ wall: r.data.wall })
  })
  const onKept = () => {
    const p = el.querySelector('[data-kept]')
    if (p) p.textContent = savedLine(getLang())
  }
  window.addEventListener('scpverse:kept', onKept)
  const offs = [onSession(() => { draw(); changed(); void askDevices() }), onLang(draw), () => window.removeEventListener('scpverse:kept', onKept)]
  draw()
  if (online()) void load(true)
  return { el, desk, stop: () => { offs.forEach((f) => f()); clearTimeout(armed) } }
}
