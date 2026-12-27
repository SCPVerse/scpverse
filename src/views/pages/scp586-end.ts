// The end of SCP-586: the back of the inventory sheet, where the storekeeper tells the next shift what is lying on the front.
// Five words are wrong on purpose, each in a sentence about the thing itself, and each underlined with her pencil.
import type { PageCtx, Text } from '../../ui/scp-page'
import { esc } from '../../ui/scp-page'
import { it } from './scp586-art'
import { written } from './scp586-hand'
import { BACK, SLIPS } from './scp586-lines'

export function sheetBack({ root, L }: PageCtx): () => void {
  const old = root.querySelector<HTMLElement>('.sp-file')!
  const [credit, ours] = old.querySelectorAll<HTMLElement>('footer p')
  const links = [...old.querySelectorAll<HTMLElement>('.spf-a')]
  const bar = old.querySelector<HTMLElement>('.acx')
  const slip = (w: string) => `<span class="slip">${w}</span>`
  const say = (t: Text) => esc(t[L]).replace(/\*(.+?)\*/g, (_, w: string) => slip(w))
  const head = (t: Text, tag: string, id = '') => `<${tag}${id ? ` id="${id}"` : ''}><span class="sr-only">${esc(t[L])}</span><span aria-hidden="true" class="hws">${t[L].split(' ').map((w) => written(w)).join('')}</span></${tag}>`
  const el = document.createElement('section')
  el.className = 'bk'
  el.setAttribute('aria-labelledby', 'bk-h')
  // her drawing for the label: arrows to every part of it, and not one word at the other end
  const fig = `<figure class="bk-fig"><svg viewBox="0 0 320 210" aria-hidden="true" focusable="false"><g transform="translate(160 128) scale(1.9)">${it()}</g>
    <g fill="none" stroke="#2347b5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M44 58Q54 78 78 88M66 88l13 1l-3 -13M156 36Q150 60 158 80M149 70l9 11l8 -12M282 46Q274 62 252 70M264 60l-13 11l16 3M96 184Q112 172 122 156M110 160l13 -5l1 14"/><path d="M12 48h62M120 26h70M246 36h62M52 198h70" stroke-dasharray="1 7"/></g></svg><figcaption>${say(BACK.fig)}</figcaption></figure>`
  el.innerHTML = `<div class="bk-in"><header>${head(BACK.h, 'h2', 'bk-h')}<p>${say(BACK.open)}</p></header>
    <div class="bk-parts">${BACK.parts.map((q, i) => `<section class="bk-${i}">${head(q.h, 'h3')}${q.p.map((t) => `<p>${say(t)}</p>`).join('')}${i ? '' : fig}</section>`).join('')}</div>
    <div class="bk-bar">${head(BACK.bar, 'h3')}</div>
    <footer class="bk-foot"></footer></div>`
  if (bar) {
    // the page obeys its subject: in each of the two reasons one word comes out wrong
    bar.querySelectorAll('.acx-r dd').forEach((dd, i) => { const [was, is] = SLIPS[L][i]; dd.innerHTML = dd.innerHTML.replace(new RegExp(`\\b${was}\\b`), slip(is)) })
    el.querySelector('.bk-bar')!.append(bar)
  }
  el.querySelector('.bk-foot')!.append(credit, ours, ...links)
  old.replaceWith(el)
  return () => {}
}
