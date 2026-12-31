// /clock-out (C6): the end of the first day. The gatehouse again, now at night. The intern hands over his report of the day;
// the supervisor has already been through it in red. The sheet can be kept as a picture, made here on the device.
import '../../styles/gate.css'
import './clock-out.css'
import { goPage } from '../../address'
import { loop, sfx } from '../../audio/samples'
import { R, REPORT, reportSvg } from '../../data/shift-report'
import { cardNow } from '../../data/person'
import { scps } from '../../data/scps'
import type { View } from '../../router'
import { getMine, getNote, setNote } from '../../store'
import { classIcon } from '../../ui/acs-bar'
import { toPng } from '../../ui/card'
import { frameGate, gateArt, PHONE } from '../../ui/gate-art'
import { liveGate } from '../../ui/place-gate'
import { emblem, plate, type Plate } from '../../ui/place-signs'
import { logoSvg } from '../../ui/insignia'
import { reducedMotion } from '../../ui/calm'
import { room, tr as x } from '../../ui/room'
import { nextShift } from '../../ui/next-shift'
import { applyI18n } from '../../i18n'

const T = {
  title: x('End of the day', 'Fim do expediente'), h: x('You can go home now.', 'Pode ir para casa.'),
  p: x('I wrote the report of your day. The supervisor read it before you did.', 'Escrevi o relatório do seu dia. O supervisor leu antes de você.'),
  early: x('Leaving already?', 'Já vai embora?'), none: x('There is nothing to report yet. Your day has not started.', 'Ainda não tem o que relatar. O seu dia nem começou.'), start: x('Everything in one minute', 'Tudo em um minuto'),
  save: x('Keep the report', 'Guardar o relatório'), kept: x('The picture is in your downloads.', 'A imagem está nos seus downloads.'), bad: x('The picture did not come out. Try again.', 'A imagem não saiu. Tente de novo.'),
  more: x('Choose another trail', 'Escolher outra trilha'), globe: x('Back to the globe', 'Voltar ao globo'),
}
const clsOf = (id: string): Plate => { const c = scps.find((s) => s.id === id)?.cls; return c === 'euclid' || c === 'keter' ? c : 'safe' }

export function shiftEndView(): View {
  return room('so', T.title, (main, L, end) => {
    const now = getNote<{ id?: string; stops?: string[]; to?: string }>('trail.now', {})
    if (now.stops) setNote('shift.of', now.stops)
    const seen = getMine().seen
    const stops = getNote<string[]>('shift.of', []).filter((id) => seen[id] && REPORT[id])
    const ids = stops.length ? stops : Object.entries(seen).filter(([id]) => REPORT[id]).sort((a, b) => a[1].at - b[1].at).slice(-5).map(([id]) => id)
    const who = cardNow(L).name ?? (getNote('first.name', '').trim() || R.who[L])
    main.innerHTML = `<section class="so-s" aria-labelledby="so-h">${gateArt}<div class="so-in"><div class="so-t"><h1 id="so-h">${(ids.length ? T.h : T.early)[L]}</h1><p>${(ids.length ? T.p : T.none)[L]}</p></div>
      ${ids.length ? `<article class="so-p"><p class="so-org">${logoSvg()}<b>${R.org[L]}</b></p><h2>${R.h[L]}</h2><p class="so-who"><span>${R.about[L]}: <b></b></span> <span>${R.by[L]}: ${R.intern[L]}</span></p>
        <ol>${ids.map((id) => `<li>${classIcon(clsOf(id))}<div><h3>SCP-${id}</h3><p>${REPORT[id][0][L]}</p><p class="so-r">${REPORT[id][1][L]}</p></div></li>`).join('')}</ol><p class="so-r so-ok">${R.ok[L]}</p><p class="so-src">${R.fix[L]}. ${R.src[L]}.</p></article>` : ''}
      <div class="so-a">${ids.length ? `<button type="button" class="so-save">${T.save[L]}</button><a href="/trails" data-off>${T.more[L]}</a><a class="is-l" href="/" data-off>${T.globe[L]}</a>` : `<a href="/first">${T.start[L]}</a>`}<p role="status"></p></div>${ids.length ? nextShift(L) : ''}</div></section>`
    applyI18n(main)
    const name = main.querySelector('.so-who b')
    if (name) name.textContent = who
    const live = liveGate(main.querySelector<HTMLElement>('.so-s')!, reducedMotion())
    const art = main.querySelector<SVGSVGElement>('.gate-art')!
    const small = window.matchMedia('(max-width: 1000px)')
    const frame = () => {
      if (!small.matches) return frameGate(art, art.clientWidth, art.clientHeight, main.querySelector('.so-in')!.getBoundingClientRect().right, 0, 90)
      art.setAttribute('viewBox', PHONE)
      art.setAttribute('preserveAspectRatio', 'xMidYMax meet')
    }
    frame()
    window.addEventListener('resize', frame)
    const night = loop('noite', 0.14)
    end(() => { window.removeEventListener('resize', frame); live.stop(); night.stop(0.8) })
    main.querySelectorAll<HTMLAnchorElement>('[data-off]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); setNote('trail.now', {}); goPage(a.getAttribute('href')!) }))
    const b = main.querySelector<HTMLButtonElement>('.so-save')
    b?.addEventListener('click', async () => {
      b.disabled = true
      sfx('papel', { vol: 0.35 })
      const blob = await toPng(reportSvg(ids, who, L, emblem(145, 138, 96, '#26150f'), (id, a, y) => plate(clsOf(id), a, y, 38)))
      b.disabled = false
      main.querySelector('[role=status]')!.textContent = (blob ? T.kept : T.bad)[L]
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `scpverse-${L === 'en' ? 'report' : 'relatorio'}.png`
      a.click()
      window.setTimeout(() => URL.revokeObjectURL(a.href), 20_000)
    })
  })
}
