// C2 and C5: getting a badge without leaving the page, and the one line that offers it. The trip through Google always comes
// back to the page the person was on, at the same height, and always goes through the box about age.
import { goPage, pageAt } from '../address'
import { getLang } from '../i18n'
import { signIn, online } from '../online'
import { codenameHere, load, onSession, session } from '../session'
import { getMine, getNote, onMine, setNote, tab } from '../store'
import { AGE } from '../data/legal'
import { GOOGLE as G } from './google'

const T = {
  en: { h: 'Get a badge', p: 'It keeps your folder and takes it to any device. Everything on the site works without one.', what: 'From Google we get only a number that identifies the account: not your name, not your e-mail, not your photo.', priv: 'Privacy', terms: 'Terms of use', age: 'I am {n} or older', no: 'Tick the box about age to go on.', go: 'Sign in with Google', back: 'Afterwards you come back to this page.', close: 'Not now', off: 'Badges are closed right now.', line: 'This exists only in this browser. A badge takes it along.', get: 'Get a badge', hide: 'Close', hi: 'You are in as {n}.', pick: 'Choose your codename', folder: 'Open my folder' },
  'pt-BR': { h: 'Criar um crachá', p: 'Ele guarda a sua pasta e leva para qualquer aparelho. Tudo no site funciona sem ele.', what: 'Do Google vem só um número que identifica a conta: nem o seu nome, nem o seu e-mail, nem a sua foto.', priv: 'Privacidade', terms: 'Termos de uso', age: 'Tenho {n} anos ou mais', no: 'Marque a caixa da idade para continuar.', go: 'Fazer login com o Google', back: 'Depois você volta para esta página.', close: 'Agora não', off: 'Os crachás estão fechados neste momento.', line: 'Isto só existe neste navegador. Um crachá leva junto.', get: 'Criar um crachá', hide: 'Fechar', hi: 'Você entrou como {n}.', pick: 'Escolher o codinome', folder: 'Abrir minha pasta' },
}
const put = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w)\}/g, (_, k: string) => String(o[k]))
const HERE = 'scpverse.trip'
export async function openSign(): Promise<void> {
  const t = T[getLang()]
  const from = document.activeElement as HTMLElement | null
  await load()
  const open = !!session().open?.login
  const box = document.createElement('dialog')
  box.className = 'bt-d sg'
  box.setAttribute('aria-labelledby', 'sg-h')
  box.innerHTML = `<form method="dialog"><h2 id="sg-h" tabindex="-1">${t.h}</h2>${open ? `<p>${t.p}</p><p>${t.what} <a href="/privacy">${t.priv}</a> · <a href="/terms">${t.terms}</a></p><label class="ac-k"><input type="checkbox" data-age /><span>${put(t.age, { n: AGE })}</span></label><p class="sg-no" role="alert"></p><p><button type="button" class="ac-go">${G}<span>${t.go}</span></button></p><p>${t.back}</p>` : `<p>${t.off}</p>`}<div class="bt-a"><button class="bt-b is-l">${t.close}</button></div></form>`
  document.body.append(box)
  box.addEventListener('close', () => { box.remove(); from?.focus({ preventScroll: true }) })
  box.addEventListener('click', (e) => {
    const el = e.target as HTMLElement
    if (el === box || el.closest('a')) return box.close()
    if (!el.closest('.ac-go')) return
    const age = box.querySelector<HTMLInputElement>('[data-age]')!
    if (!age.checked) {
      box.querySelector('.sg-no')!.textContent = t.no
      return age.focus()
    }
    tab.set('scpverse.y', String(Math.round(scrollY)))
    tab.set(HERE, '1')
    signIn(pageAt())
  })
  box.showModal()
  box.querySelector<HTMLElement>('h2')!.focus()
}

let line: HTMLElement | null = null
const shut = () => { line?.remove(); line = null }
/** One line at the foot of the page, with one thing to do. */
function show(words: string, go: string, act: () => void): void {
  shut()
  const t = T[getLang()]
  line = document.createElement('div')
  line.className = 'acct-n is-two'
  line.setAttribute('role', 'status')
  line.innerHTML = `<p>${words}</p><button type="button">${go}</button><button type="button" class="is-x">${t.hide}</button>`
  const [a, b] = line.querySelectorAll('button')
  a.addEventListener('click', () => { shut(); act() })
  b.addEventListener('click', shut)
  document.body.append(line)
}

/** Called once, when the site opens. */
export function bindSign(): void {
  if (!online()) return
  document.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('.wr-get[data-sign]')) void openSign()
  })
  // back from Google on the page they left: say it worked, once
  if (tab.get(HERE)) {
    tab.del(HERE)
    let told = false
    const off = onSession(() => {
      const a = session().account
      if (!a || told) return
      told = true
      window.setTimeout(off)
      if (pageAt() === '/mine') return
      const t = T[getLang()]
      show(put(t.hi, { n: a.codename }), a.names?.length ? t.pick : t.folder, () => goPage('/mine'))
    })
    void load()
  }
  // C5: once in a life, after the first feat or the first kept file, and only on the next page, so it never cuts a game short
  const has = () => { const m = getMine(); return m.fav.length > 0 || Object.keys(m.notes).some((k) => k.startsWith('rec.')) }
  if (getNote('me.asked', false) || codenameHere() || has()) return
  let due = false
  const off = onMine(() => { if (has()) { due = true; off() } })
  const turn = () => {
    if (!due || pageAt().startsWith('/scp/') || pageAt() === '/mine' || document.querySelector('dialog[open]')) return
    window.removeEventListener('scpverse:go', turn)
    due = false
    void load().then(() => {
      if (codenameHere() || !session().open?.login) return
      setNote('me.asked', true)
      const t = T[getLang()]
      show(t.line, t.get, () => void openSign())
    })
  }
  window.addEventListener('scpverse:go', turn)
}
