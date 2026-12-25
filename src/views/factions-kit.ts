// What the ten rooms share: labels, file links with their credit, and small helpers.
import { esc, newTab, type Text } from '../ui/scp-page'
import { hrefOf } from '../data/files'
import type { Faction, GroupFile } from '../data/factions'

export type L = 'en' | 'pt-BR'
export type End = (f: () => void) => void
export type World = (box: HTMLElement, g: Faction, l: L, end: End) => void

const W = {
  en: { want: 'What they want', found: 'And the Foundation?', spot: 'How to recognise their things', start: 'Where to start', by: 'by', posted: 'published by' },
  'pt-BR': { want: 'O que eles querem', found: 'E a Fundação?', spot: 'Como reconhecer as coisas deles', start: 'Por onde começar', by: 'de', posted: 'publicada por' },
}
export const lab = (l: L) => W[l]
/** A titled paragraph; `tag` lets a room put it on whatever it is written on. */
export const part = (g: Faction, k: 'want' | 'found' | 'spot', l: L, cls = '') => `<section class="${cls}"><h2>${W[l][k]}</h2><p>${esc(g[k][l])}</p></section>`
export const href = (f: GroupFile) => hrefOf(f.id)
export const credit = (f: GroupFile, l: L) => `<small class="cr">${f.posted ? W[l].posted : W[l].by} ${esc(f.by)}. <a href="https://scp-wiki.wikidot.com/scp-${f.id}" target="_blank" rel="noopener noreferrer">SCP Wiki${newTab()}</a></small>`
/** Title, line and credit, the same three things in every room, dressed by each room's own style. */
export const card = (f: GroupFile, l: L, art = '') => `<li><a href="${href(f)}">${art}<span class="no">SCP-${f.id}</span><b>${esc(f.title[l])}</b><span class="wh">${esc(f.what[l])}</span></a>${credit(f, l)}</li>`
export const pick = (l: L, t: Text) => t[l]
export const el = <T extends Element = HTMLElement>(box: ParentNode, q: string) => box.querySelector<T>(q)!
export const els = <T extends Element = HTMLElement>(box: ParentNode, q: string) => [...box.querySelectorAll<T>(q)]
export const rnd = (a: number, b: number) => a + Math.random() * (b - a)
/** A loop on requestAnimationFrame that stops with the room and rests while the page is hidden or the element is off screen. */
export function loop(at: Element, end: End, f: (dt: number, t: number) => void) {
  let id = 0
  let last = 0
  let on = false
  const go = (t: number) => {
    const dt = Math.min(0.05, (t - (last || t)) / 1000)
    last = t
    f(dt, t / 1000)
    if (on) id = requestAnimationFrame(go)
  }
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting === on) return
    on = e.isIntersecting
    last = 0
    cancelAnimationFrame(id)
    if (on) id = requestAnimationFrame(go)
  })
  io.observe(at)
  end(() => {
    on = false
    io.disconnect()
    cancelAnimationFrame(id)
  })
}
