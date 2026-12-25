// The badge at the top of My folder: signing in with Google, the codename, and everything a person can do with the account.
// It is one element that survives the redraws of the folder, so nothing typed in it is lost when another device writes.
import '../styles/account.css'
import { getLang, onLang, type Lang } from '../i18n'
import { answer, leave, load, onSession, put, session } from '../session'
import { donationCode, emptyHere, eraseAccount, myDataUrl, online, setWall, signIn, signInTrouble, signOut, type Wall } from '../online'
import { AGE } from '../data/legal'
import { MEDALS, medalSvg } from '../data/support'
import { logoSvg } from '../ui/insignia'
import { esc } from '../ui/scp-page'

const T = {
  en: {
    h: 'Your badge', blank: 'No badge yet', site: 'Site personnel',
    lead: 'With a badge, this folder opens on any device, and your answers in “Would you rather” are counted.',
    what: 'You sign in with Google. We receive an account number and nothing else: no name, no e-mail, no picture. The site draws a codename for you.',
    age: 'I am {n} or older', ageNo: 'Tick the box above first. A badge is only for people aged {n} or over. Everything else on the site works without one.', go: 'Continue with Google', priv: 'What we keep and for how long', terms: 'Terms of use', none: 'You can go on without a badge: the folder stays in this browser, as always.',
    bad: { denied: 'You gave up halfway, and that is fine. No badge was made.', expired: 'That took more than ten minutes and the page closed. Try again.', failed: 'Google did not confirm the sign-in. Try again in a while.' } as Record<string, string>,
    since: 'Since {d}', step: 'This folder goes to your account by itself, a little after each change.',
    data: 'Download my data', out: 'Sign out', all: 'Sign out of every device', more: 'Sign out of everything, or erase', erase: 'Erase my account', eraseP: 'It erases the badge, the copy of the folder, your votes and the sign-ins, at once. This cannot be undone. The folder in this browser stays.', eraseY: 'Press again to erase for good', fail: 'The server did not answer. Nothing changed. Try again.',
    left: 'You signed out. The folder is still in this browser. If other people use this device, empty it.', gone: 'Your account was erased. The folder is still in this browser.', empty: 'Empty this browser', keep: 'Leave it here',
    stop: {
      signed_out: 'Your sign-in has ended. The folder here is intact. Sign in again to keep the devices together.',
      too_big: 'The folder no longer fits in the account, so it stopped travelling. Nothing was lost here.',
      emptied: 'You emptied the folder on another device. What about this one?',
      other: 'The folder in this browser was with another badge. Is it yours too?',
    } as Record<string, string>,
    emptyToo: 'Empty here as well', keepThis: 'Keep what is here', join: 'It is mine, join the two', fresh: 'Not mine, start with my own',
    medals: 'Your medals', code: 'The code of your badge proves, by e-mail, that the account is yours if one day you cannot sign in. Keep it somewhere.', get: 'Show the code', help: 'Whoever supports the site with the badge open gets the medal here.', helpL: 'Site accounts', copy: 'Copy', copied: 'Copied',
    wall: 'Your plate on the wall', w: { anon: 'Without a name', codename: 'With my codename' } as Record<Wall['show'], string>, wv: 'Show the amount too', save: 'Save the plate', saved: 'Saved.',
  },
  'pt-BR': {
    h: 'Seu crachá', blank: 'Ainda sem crachá', site: 'Pessoal do Sítio',
    lead: 'Com um crachá, esta pasta abre em qualquer aparelho, e suas respostas no “Você prefere?” entram na conta.',
    what: 'Você entra com o Google. Nós recebemos um número de conta e mais nada: nem nome, nem e-mail, nem foto. O site sorteia um codinome para você.',
    age: 'Tenho {n} anos ou mais', ageNo: 'Marque a caixa aí em cima primeiro. O crachá é só para quem tem {n} anos ou mais. O resto do site funciona sem ele.', go: 'Continuar com o Google', priv: 'O que guardamos e por quanto tempo', terms: 'Termos de uso', none: 'Dá para seguir sem crachá: a pasta fica neste navegador, como sempre.',
    bad: { denied: 'Você desistiu no meio do caminho, e tudo bem. Nenhum crachá foi feito.', expired: 'Demorou mais de dez minutos e a página fechou. Tente de novo.', failed: 'O Google não confirmou a entrada. Tente de novo daqui a pouco.' } as Record<string, string>,
    since: 'Desde {d}', step: 'Esta pasta vai para a sua conta sozinha, um pouco depois de cada mudança.',
    data: 'Baixar os meus dados', out: 'Sair', all: 'Sair de todos os aparelhos', more: 'Sair de tudo ou apagar', erase: 'Apagar minha conta', eraseP: 'Apaga o crachá, a cópia da pasta, os votos e as entradas, na hora. Não tem volta. A pasta deste navegador continua aqui.', eraseY: 'Aperte de novo para apagar de vez', fail: 'O servidor não respondeu. Nada mudou. Tente de novo.',
    left: 'Você saiu. A pasta continua neste navegador. Se outras pessoas usam este aparelho, esvazie.', gone: 'Sua conta foi apagada. A pasta continua neste navegador.', empty: 'Esvaziar este navegador', keep: 'Deixar aqui',
    stop: {
      signed_out: 'Sua entrada venceu. A pasta daqui está inteira. Entre de novo para os aparelhos continuarem juntos.',
      too_big: 'A pasta não cabe mais na conta e parou de viajar. Nada se perdeu aqui.',
      emptied: 'Você esvaziou a pasta em outro aparelho. E esta aqui?',
      other: 'A pasta deste navegador estava com outro crachá. Ela também é sua?',
    } as Record<string, string>,
    emptyToo: 'Esvaziar aqui também', keepThis: 'Ficar com o que está aqui', join: 'É minha, juntar as duas', fresh: 'Não é minha, abrir só a minha',
    medals: 'Suas medalhas', code: 'O código do crachá prova, por e-mail, que a conta é sua se um dia você não conseguir entrar. Guarde em algum lugar.', get: 'Mostrar o código', help: 'Quem apoia o site com o crachá aberto recebe a medalha aqui.', helpL: 'Contabilidade do Sítio', copy: 'Copiar', copied: 'Copiado',
    wall: 'Sua placa na parede', w: { anon: 'Sem nome', codename: 'Com o meu codinome' } as Record<Wall['show'], string>, wv: 'Mostrar também o valor', save: 'Guardar a placa', saved: 'Guardado.',
  },
}
const put_ = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w)\}/g, (_, k: string) => String(o[k]))
const G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>'
const day = (iso: string, L: Lang) => new Date(iso).toLocaleDateString(L, { day: 'numeric', month: 'short', year: 'numeric' })

type Said = '' | 'age' | 'fail' | 'left' | 'gone' | 'saved' | 'denied' | 'expired' | 'failed'
/** The section, kept by whoever shows the folder. `changed` hears that the account came or went; `stop` ends the listening. */
export function badge(changed: () => void): { el: HTMLElement; stop: () => void } {
  const el = document.createElement('section')
  el.className = 'ac'
  el.hidden = true
  let said: Said = online() ? ((signInTrouble() as Said | null) ?? '') : ''
  let armed = 0
  let old = false

  const card = (name: string, line: string, on: boolean) => `<div class="ac-c${on ? '' : ' is-blank'}"><i class="ac-h" aria-hidden="true"></i><span class="ac-l" aria-hidden="true">${logoSvg()}</span><b>${esc(name)}</b><span>${esc(line)}</span></div>`
  const draw = () => {
    const L = getLang()
    const t = T[L]
    const { asked, open, account: a, stop } = session()
    el.hidden = !asked || !open || !(open.login || a)
    if (el.hidden) return
    const say = (s: string, tone = '') => `<p class="ac-s${tone}" role="status">${s}</p>`
    const word = said === 'age' ? put_(t.ageNo, { n: AGE }) : said === 'fail' ? t.fail : t.bad[said]
    const after = said === 'left' || said === 'gone' ? `<div class="ac-q"><p role="status">${said === 'left' ? t.left : t.gone}</p><div><button type="button" class="b" data-a="clear">${t.empty}</button><button type="button" class="b is-l" data-a="stay">${t.keep}</button></div></div>` : ''
    if (!a) {
      el.innerHTML = `<h2>${t.h}</h2>${after}<div class="ac-g">${card(t.blank, t.site, false)}<div>
        ${stop === 'signed_out' ? say(t.stop.signed_out, ' is-warn') : ''}<p>${t.lead}</p><p>${t.what} <a href="#/privacy">${t.priv}</a> · <a href="#/terms">${t.terms}</a></p>
        <label class="ac-k"><input type="checkbox" data-age ${old ? 'checked' : ''}/><span>${put_(t.age, { n: AGE })}</span></label>
        ${word ? say(word, ' is-warn') : ''}
        <button type="button" class="ac-go" data-a="in">${G}<span>${t.go}</span></button><p class="ac-m">${t.none}</p></div></div>`
      return
    }
    const ask = stop === 'emptied' || stop === 'other'
    const w = a.wall
    el.innerHTML = `<h2>${t.h}</h2>
      ${stop ? `<div class="ac-q"><p role="status">${t.stop[stop]}</p>${ask ? `<div>${stop === 'emptied' ? `<button type="button" class="b" data-a="empty">${t.emptyToo}</button><button type="button" class="b is-l" data-a="keep">${t.keepThis}</button>` : `<button type="button" class="b" data-a="join">${t.join}</button><button type="button" class="b is-l" data-a="empty">${t.fresh}</button>`}</div>` : ''}</div>` : ''}
      <div class="ac-g">${card(a.codename, put_(t.since, { d: day(a.since, L) }), true)}<div>
        ${stop ? '' : `<p>${t.step}</p>`}
        ${a.medals.length ? `<h3>${t.medals}</h3><ul class="ac-ms">${a.medals.map((m) => `<li>${medalSvg(m.medal)}<b>${MEDALS.find((x) => x.id === m.medal)!.name[L]}</b><span>${day(`${m.day}T12:00:00`, L)}</span></li>`).join('')}</ul>` : ''}
        ${open!.support ? `<p>${t.help} <a href="#/support">${t.helpL}</a></p>` : ''}<p>${t.code}</p><p class="ac-d">${a.code ? `<output>${esc(a.code)}</output><button type="button" class="b is-l" data-a="copy">${t.copy}</button>` : `<button type="button" class="b is-l" data-a="code">${t.get}</button>`}</p>
        ${a.medals.length ? `<form class="ac-w"><fieldset><legend>${t.wall}</legend>${(['anon', 'codename'] as const).map((k) => `<label class="ac-k"><input type="radio" name="ac-w" value="${k}" ${w.show === k ? 'checked' : ''}/><span>${t.w[k]}</span></label>`).join('')}
          <label class="ac-k"><input type="checkbox" name="value" ${w.value ? 'checked' : ''}/><span>${t.wv}</span></label></fieldset><button class="b is-l">${t.save}</button></form>` : ''}
        ${word ? say(word, ' is-warn') : said === 'saved' ? say(t.saved) : ''}
        <p class="ac-b"><a class="b is-l" href="${myDataUrl()}" download>${t.data}</a><button type="button" class="b is-l" data-a="out">${t.out}</button></p>
        <details${armed ? ' open' : ''}><summary>${t.more}</summary><p><button type="button" class="b is-l" data-a="all">${t.all}</button></p><p>${t.eraseP}</p><p><button type="button" class="b is-red" data-a="erase">${armed ? t.eraseY : t.erase}</button></p></details></div></div>`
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
  el.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-a]')
    if (!b || b.disabled) return
    e.stopPropagation()
    b.disabled = true
    await acts[b.dataset.a!](b)
    b.disabled = false
    if (!el.contains(document.activeElement) && !b.isConnected) el.querySelector<HTMLElement>('[role="status"], h2')?.scrollIntoView({ block: 'nearest' })
  })
  el.addEventListener('change', (e) => {
    const x = e.target as HTMLInputElement
    if (x.matches('[data-age]')) {
      old = x.checked
      if (said === 'age') tell('')
    }
  })
  el.addEventListener('submit', async (e) => {
    e.preventDefault()
    const f = e.target as HTMLFormElement
    const show = (f.elements.namedItem('ac-w') as RadioNodeList).value as Wall['show']
    const r = await setWall(show, (f.elements.namedItem('value') as HTMLInputElement).checked)
    if (!r.ok) return tell('fail')
    said = 'saved'
    put({ wall: r.data.wall })
  })
  const offs = [onSession(() => { draw(); changed() }), onLang(draw)]
  if (online()) void load(true)
  draw()
  return { el, stop: () => { offs.forEach((f) => f()); clearTimeout(armed) } }
}
