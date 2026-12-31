// S32: the year you stopped, as a calendar one tears back. Since 30/12/2026 it hangs at the end of the timeline (index.ts),
// and /years opens that room in front of it.
import './years.css'
import { gsap } from 'gsap'
import { put } from '../../ui/room'
import { reducedMotion } from '../../ui/calm'
import { esc } from '../../ui/scp-page'
import { cover } from '../../ui/cover'
import { icons } from '../../ui/icons'
import { getNote, setNote } from '../../store'
import { hush } from '../../audio/sound'
import { YEARS } from '../../data/years'
import { CARE, caresOf, hrefOf, loadFiles, nameOf, titleOf, type FileRow } from '../../data/files'
import type { Lang } from '../../i18n'

const YR = {
  en: { h: 'What year did you stop?', p: 'Tear the calendar back to the last year you read the wiki. We tell you what you missed.', back: 'One year back', fwd: 'One year on', ok: 'I stopped in {y}', none: 'You have not missed a thing.', head: 'Since {y}, {n} files have been written.', fav: 'The best loved of {y}: {t}.', src: 'Checked here', three: 'Three to come back with', loved: 'The one everybody read while you were away.', gentle: 'A quiet one to get back into it.', funny: 'So you can laugh a little too.', note: 'Counts and favourites come from the wiki’s list of {d}.' },
  'pt-BR': { h: 'Em que ano você parou?', p: 'Arranque as folhas até o último ano em que você leu a wiki. A gente conta o que você perdeu.', back: 'Um ano antes', fwd: 'Um ano depois', ok: 'Parei em {y}', none: 'Você não perdeu nada.', head: 'Desde {y}, {n} fichas foram escritas.', fav: 'A mais querida de {y}: {t}.', src: 'Conferido aqui', three: 'Três para voltar', loved: 'A que todo mundo leu enquanto você estava fora.', gentle: 'Uma tranquila, para pegar o jeito de novo.', funny: 'Para você rir um pouco também.', note: 'As contagens e as preferidas vêm da lista da wiki de {d}.' },
}
/** What outlives a change of language: the year on the pad, and whether the answer is open. */
export function calendar(): (box: HTMLElement, L: Lang, end: (f: () => void) => void) => void {
  let y = getNote('years.at', 2014)
  // whoever told the year at the gatehouse finds the answer already open
  let shown = !!getNote<number>('years.go', 0)
  setNote('years.go', 0)
  return (box, L, end) => {
    const s = YR[L]
    box.innerHTML = `<div class="yr-t"><div><h2 class="yr-h">${s.h}</h2><p>${s.p}</p></div><div class="yr-c"><div class="yr-p" style="position:relative"><div class="yr-s"><i></i><b role="status"></b></div></div>
      <div class="yr-n"><button type="button" data-d="-1" aria-label="${s.back}"><span style="rotate:180deg;display:grid">${icons.arrow}</span></button><button type="button" data-ok></button><button type="button" data-d="1" aria-label="${s.fwd}">${icons.arrow}</button></div></div></div><div class="yr-m"></div>`
    const num = box.querySelector('.yr-s b')!
    const list = box.querySelector('.yr-m')!
    const paint = () => {
      num.textContent = String(y)
      box.querySelector('[data-ok]')!.textContent = put(s.ok, { y })
      box.querySelector<HTMLButtonElement>('[data-d="-1"]')!.disabled = y <= 2008
      box.querySelector<HTMLButtonElement>('[data-d="1"]')!.disabled = y >= 2026
    }
    const show = async (focus: boolean) => {
      shown = true
      setNote('years.at', y)
      const d = await loadFiles().catch(() => null)
      if (!box.isConnected) return
      const at = y
      const rows = d?.rows.filter((f) => Number(f.date.slice(0, 4)) > at) ?? []
      const love = (l: FileRow[]) => [...l].sort((a, b) => b.rating - a.rating)
      const ys = Object.keys(YEARS).map(Number).filter((k) => k > at)
      const all = Array.from({ length: 2026 - at }, (_, i) => at + 1 + i)
      if (!all.length) {
        list.innerHTML = `<h3 class="yr-g" tabindex="-1">${s.none}</h3>`
        return
      }
      const top = love(rows)[0]
      const quiet = love(rows.filter((f) => f !== top && f.tags.includes('heartwarming') && !caresOf(f).length && !f.tags.includes('comedy')))[0]
      const funny = love(rows.filter((f) => f !== top && f.tags.includes('comedy') && !f.tags.some((t) => CARE[t])))[0]
      const cv = (f?: FileRow) => (f ? `<span class="cv">${cover(f)}</span>` : '')
      list.innerHTML = `<h3 class="yr-g" tabindex="-1">${put(s.head, { y: at, n: rows.length.toLocaleString(L) })}</h3><ol class="yr-l">${all
        .map((k) => {
          const f = love(rows.filter((r) => r.date.startsWith(String(k))))[0]
          return `<li><b>${k}</b><div>${(ys.includes(k) ? YEARS[k] : []).map((m) => `<p>${esc(m.t[L])} <small><a href="${m.src}" target="_blank" rel="noopener noreferrer">${s.src}</a></small></p>`).join('')}${f ? `<p>${put(s.fav, { y: k, t: `<a href="${hrefOf(f.id)}">${esc(nameOf(f, L))}</a>` })}</p>` : ''}</div>${cv(f)}</li>`
        })
        .join('')}</ol>
        <section><h3 class="yr-g">${s.three}</h3><div class="yr-3">${([[top, s.loved], [quiet, s.gentle], [funny, s.funny]] as [FileRow | undefined, string][]).filter(([f]) => f).map(([f, w]) => `<a href="${hrefOf(f!.id)}">${cv(f)}<div><b>${esc(titleOf(f!, L))}</b><span>${w}</span></div></a>`).join('')}</div>
        <p style="margin-top:34px"><small>${d ? put(s.note, { d: new Date(`${d.date}T12:00`).toLocaleDateString(L) }) : ''}</small></p></section>`
      if (focus) {
        list.querySelector<HTMLElement>('.yr-g')!.focus({ preventScroll: true })
        list.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' })
      }
    }
    const ears = new AbortController()
    end(() => ears.abort())
    box.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('button')
      if (!b || !box.isConnected) return
      if (b.dataset.d) {
        const dir = Number(b.dataset.d)
        const pad = box.querySelector('.yr-p')!
        const old = pad.querySelector('.yr-s')!.cloneNode(true) as HTMLElement
        old.classList.add('is-torn')
        old.setAttribute('aria-hidden', 'true')
        old.querySelector('b')!.removeAttribute('role')
        y = Math.max(2008, Math.min(2026, y + dir))
        paint()
        hush({ f: 2600, to: 900, q: 0.8, dur: 0.28, vol: 0.2 })
        if (!reducedMotion()) {
          pad.querySelectorAll('.is-torn').forEach((x) => x.remove())
          pad.append(old)
          gsap.to(old, { y: 260, x: dir * 130, rotate: dir * 24, opacity: 0, duration: 0.65, ease: 'power2.in', onComplete: () => old.remove() })
        }
      } else if (b.dataset.ok !== undefined) void show(true)
    }, { signal: ears.signal })
    paint()
    if (shown) void show(false)
  }
}
