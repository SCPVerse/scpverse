// The reading part of SCP-002: the inspection report of a flat, filled in. The photograph of the room today is the index of its
// furniture: touching a piece marks its line, and a line marks its piece.
import type { PageCtx, Text } from '../../ui/scp-page'
import { esc } from '../../ui/scp-page'
import { sfx } from '../../audio/samples'
import { hrefOf } from '../../data/reads'
import { R, type Thing } from './scp002-lines'
import { HIT, src, under } from './scp002-see'
import { ring } from './scp002-photos'

export function report({ root, L, reduced }: PageCtx): () => void {
  const old = root.querySelector<HTMLElement>('.sp-file')!
  const [credit, ours, warn] = old.querySelectorAll<HTMLElement>('footer p')
  const links = [...old.querySelectorAll<HTMLElement>('.spf-a')], bar = old.querySelector<HTMLElement>('.acx')
  const t = (q: Text) => esc(q[L])
  const rows = (list: [Text, Text][], cls = '') => `<dl class="vl-rows ${cls}">${list.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${t(v)}</dd></div>`).join('')}</dl>`
  const goods = (list: [Thing, Text][]) => `<ul class="vl-goods">${list.map(([k, v]) => `<li><button type="button" data-t="${k}" aria-pressed="false">${t(v)}</button></li>`).join('')}</ul>`
  const cut = (w: number[]) => `<p class="vl-cut" role="img" aria-label="${t(R.cut)}">${w.map((n) => `<i style="width:${n}%"></i>`).join('')}</p>`
  const all = [...R.hereList, ...R.cameList].map(([k]) => k)
  // the same room as in the photographs, seen from above, with the flesh round it
  const plan = `<figure class="vl-plan"><svg viewBox="0 0 340 290" role="img" aria-label="${t(R.planAlt)}">
    <path class="is-flesh" d="M36 150Q22 74 92 38Q160 4 236 26Q318 48 322 132Q326 214 268 246Q222 264 206 252L142 252Q104 262 70 240Q42 214 36 150z"/>
    <path class="is-wall" d="M146 232H84V66H264V232H202"/><path class="is-win" d="M112 66h48"/><path d="M112 62.5h48M112 69.5h48M112 60v12M160 60v12"/>
    <path class="is-wall" d="M146 232v24M202 232v24"/><path class="is-thin" d="M146 256Q174 268 202 256M146 256L108 284M108 284Q122 288 146 256"/>
    <rect x="166" y="76" width="66" height="28" rx="5"/><path d="M172 84h54M199 84v20"/><rect x="88" y="104" width="34" height="58"/><rect x="126" y="124" width="20" height="20" rx="3"/><path class="is-thin" d="M130 124v20"/>
    <circle cx="247" cy="88" r="9"/><circle class="is-thin" cx="247" cy="88" r="3"/><circle cx="100" cy="118" r="7"/><path d="M240 122l18 6l-9 28l-18 -6z"/><circle cx="122" cy="196" r="17"/><path class="is-thin" d="M196 142c36 0 46 12 46 24s-10 24 -46 24s-46 -12 -46 -24s10 -24 46 -24zM196 151c24 0 32 7 32 15s-8 15 -32 15s-32 -7 -32 -15s8 -15 32 -15z"/>
    <text x="136" y="54" text-anchor="middle">${t(R.planWin)}</text><text x="212" y="282">${t(R.planHatch)}</text></svg><figcaption>${t(R.plan)}</figcaption></figure>`
  const el = document.createElement('section')
  el.className = 'vl'; el.setAttribute('aria-labelledby', 'vl-h')
  el.innerHTML = `<div class="vl-sheet">
    <header class="vl-top"><h2 id="vl-h">${t(R.h)}</h2><p>${t(R.copy)}</p></header>
    <section class="vl-s vl-one"><h3>${t(R.house)}</h3>${rows(R.houseRows, 'is-boxes')}${plan}</section>
    <section class="vl-s vl-g"><h3>${t(R.goods)}</h3>
      <div class="vl-hold"><figure class="vl-photo"><div class="vl-pic"><img src="${src('hoje')}" alt="${t(R.alt)}" width="1040" height="1144" loading="lazy" decoding="async"><svg viewBox="0 0 100 110" preserveAspectRatio="none" aria-hidden="true"></svg></div><figcaption>${t(R.photo)}</figcaption></figure></div>
      <div class="vl-list"><p class="vl-p">${t(R.goodsP)}</p><h4>${t(R.here)}</h4>${goods(R.hereList)}<h4>${t(R.came)}</h4>${goods(R.cameList)}</div>
      <div class="vl-tests"><h4>${t(R.tests)}</h4>${rows(R.testRows)}</div></section>
    <section class="vl-s"><h3>${t(R.power)}</h3><p class="vl-p">${t(R.powerP)}</p><div class="vl-out"><h4>${t(R.outage)}</h4><ol>${R.outageList.map((q) => `<li>${t(q)}</li>`).join('')}</ol></div></section>
    <section class="vl-s"><h3>${t(R.visits)}</h3>${rows(R.visitRows)}</section>
    <section class="vl-s"><h3>${t(R.came2)}</h3><div class="vl-story"><figure class="vl-field"><img src="${src('campo-com')}" alt="" width="1040" height="1144" loading="lazy" decoding="async"></figure><div>${R.story.map((q) => `<p>${t(q)}</p>`).join('')}</div></div></section>
    <section class="vl-s"><h3>${t(R.keeper)}</h3><p class="vl-name">${t(R.keeperName)}</p>${cut([96, 88, 41])}${cut([92, 97, 63])}${R.keeperP.map((q) => `<p class="vl-p">${t(q)}</p>`).join('')}</section>
    <section class="vl-s vl-cls"><h3>${t(R.cls)}</h3></section>
    <footer class="vl-foot">
      <div><h3>${t(R.left)}</h3><ul class="vl-left">${R.leftList.map((q) => `<li>${t(q)}</li>`).join('')}</ul></div>
      <div><h3>${t(R.kin)}</h3><ul class="vl-kin">${R.kinList.map(([id, name, why]) => `<li><a href="${hrefOf(id)}"><b>SCP-${id}</b> ${t(name)}</a><span>${t(why)}</span></li>`).join('')}</ul></div>
      <div class="vl-credit"></div>
    </footer></div>`
  if (bar) el.querySelector('.vl-cls')!.append(bar)
  el.querySelector('.vl-credit')!.append(credit, ours, warn, ...links)
  old.replaceWith(el)

  const svg = el.querySelector<SVGElement>('.vl-pic svg')!, pic = el.querySelector<HTMLElement>('.vl-pic'), list = [...el.querySelectorAll<HTMLButtonElement>('.vl-goods button')]
  let now: Thing | null = null
  const mark = (k: Thing | null, loud = true) => {
    now = k; list.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === k)))
    svg.innerHTML = k ? (k === 'lampA' ? ['lampA' as Thing, 'lampB' as Thing] : [k]).map((q, i) => ring(HIT[q], i + 2)).join('') : ''
    if (k && loud) sfx('caneta', { vol: 0.35 })
  }
  list.forEach((b) => b.addEventListener('click', () => mark(now === b.dataset.t ? null : (b.dataset.t as Thing))))
  pic!.addEventListener('click', (e) => {
    const b = pic!.getBoundingClientRect(), hit = under(((e.clientX - b.left) / b.width) * 100, ((e.clientY - b.top) / b.height) * 100, [...all, 'lampB'], 900 / b.width, [4400 / b.width, 4400 / b.height])
    const k = hit === 'lampB' ? 'lampA' : hit; mark(k)
    // on a phone the list is further down: go to the line
    if (k) list.find((q) => q.dataset.t === k)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: innerWidth <= 860 ? 'center' : 'nearest' })
  })
  return () => {}
}
