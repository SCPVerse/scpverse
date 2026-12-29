// The reading part of SCP-1845. It is read inside a suitcase: the lid holds the list, the bottom holds the books, a slip of paper
// carries his whole name, a steel tray has what the inspections took out, and the pocket has what may never be carried in.
import { esc, type PageCtx, type Text } from '../../ui/scp-page'
import { sfx } from '../../audio/samples'
import { hrefOf } from '../../data/reads'
import { figure, THINGS } from './scp1845-art'
import { BAG as B } from './scp1845-lines'

export function bagEnd({ root, L, reduced }: PageCtx) {
  const old = root.querySelector<HTMLElement>('.sp-file')!
  const [credit, ours, warn] = old.querySelectorAll<HTMLElement>('footer p')
  const links = [...old.querySelectorAll<HTMLElement>('.spf-a')], bar = old.querySelector<HTMLElement>('.acx')
  const t = (q: Text) => esc(q[L]), ps = (q: Text[]) => q.map((w) => `<p>${t(w)}</p>`).join('')
  const thing = (k: string) => `<svg class="ml-thing" viewBox="0 0 120 100" aria-hidden="true" focusable="false">${THINGS[k]}</svg>`
  const list = (h: Text, q: Text[], c: string) => `<div class="${c}"><h3>${t(h)}</h3><ul>${q.map((w) => `<li>${t(w)}</li>`).join('')}</ul></div>`
  const el = document.createElement('section')
  el.className = 'ml'
  el.setAttribute('aria-labelledby', 'ml-h')
  el.innerHTML = `
    <div class="ml-case">
      <div class="ml-lid">
        <header><h2 id="ml-h" tabindex="-1">${t(B.h)}</h2>${ps(B.open)}</header>
        <div class="ml-list">${list(B.may, B.yes, 'is-yes')}${list(B.mayNot, B.no, 'is-no')}<div class="is-wait"><h3>${t(B.wait)}</h3><p>${t(B.maybe)}</p></div><p class="ml-rule">${t(B.rule)}</p></div>
      </div>
      <div class="ml-in">
        <div class="ml-pack" aria-hidden="true">${thing('ice')}${thing('spice')}</div>
        <section class="ml-books" aria-labelledby="ml-b"><h3 id="ml-b">${t(B.books)}</h3><p>${t(B.moon)}</p>
          <div class="ml-shelf" aria-hidden="true"><b class="is-moon">${t(B.spines[0])}</b><b class="is-out">${t(B.spines[1])}</b><b class="is-out">${t(B.spines[2])}</b><b class="is-bard">${t(B.works)}<i></i><i></i><i></i><i></i><i></i></b></div>
          <p>${t(B.plays)}</p><ul class="ml-plays">${B.gone.map((g) => `<li>${t(g)}</li>`).join('')}</ul><p>${t(B.theses)}</p></section>
      </div>
    </div>
    <section class="ml-slip" aria-labelledby="ml-s"><h3 id="ml-s">${t(B.sign)}</h3>
      <p class="ml-title">${B.title.map((q) => `<span>${t(q)}</span>`).join(' ')}</p>
      <div class="ml-who">${ps(B.who)}</div></section>
    <section class="ml-tray" aria-labelledby="ml-t"><header><h3 id="ml-t">${t(B.tray)}</h3><p>${t(B.trayP)}</p></header>
      <article class="ml-cape">${thing('cape')}<div><h4>${t(B.cape)}</h4>${ps(B.capeP)}</div>
        <div class="ml-court"><div class="is-noble"><div class="ml-pet">${figure('duck')}</div><p><b>${t(B.nobles)}</b> ${t(B.nobleList)}</p></div><div class="is-serf"><div class="ml-pet">${figure('tiger')}</div><p><b>${t(B.servants)}</b> ${t(B.servantList)}</p></div></div></article>
      <article class="ml-quill">${thing('quill')}<div><h4>${t(B.quill)}</h4><p>${t(B.quillP)}</p></div></article>
      <article class="ml-paint">${thing('paint')}<h4>${t(B.paint)}</h4><div class="ml-war">${ps(B.war)}</div>
        <div class="ml-red"><h4>${t(B.red)}</h4>${ps(B.redP)}</div></article></section>
    <section class="ml-pocket" aria-labelledby="ml-p"><div class="ml-flap" aria-hidden="true"></div><h3 id="ml-p">${t(B.pocket)}</h3><div class="ml-inside"><p>${t(B.pocketShut)}</p></div></section>
    <div class="ml-bar"><h3>${t(B.bar)}</h3></div>
    <footer class="ml-foot"><div><h3>${t(B.left)}</h3><ul>${B.leftList.map((q) => `<li>${t(q)}</li>`).join('')}</ul></div>
      <div><h3>${t(B.kin)}</h3><ul class="ml-kin">${B.kinList.map(([id, n, why]) => `<li><a href="${hrefOf(id)}"><b>SCP-${id}</b> ${t(n)}</a><span>${t(why)}</span></li>`).join('')}</ul></div>
      <div class="ml-credit"></div></footer>`
  if (bar) el.querySelector('.ml-bar')!.append(bar)
  el.querySelector('.ml-credit')!.append(credit, ours, ...(warn ? [warn] : []), ...links)
  old.replaceWith(el)
  return {
    /** The pocket is written only at the end of the game: what is in it would give the end away. */
    show: () => { el.classList.add('is-open'); el.querySelector('.ml-inside')!.innerHTML = `${ps(B.pocketP)}<p class="ml-shut">${t(B.shut)}</p>` },
    open: () => { sfx('trinco', { vol: 0.5 }); el.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' }); el.querySelector<HTMLElement>('#ml-h')!.focus({ preventScroll: true }) },
  }
}
