// /privacy and /terms: two sheets pinned to the office wall. The words live in data/legal.ts.
import './privacy.css'
import type { View } from '../../router'
import { room, tr } from '../../ui/room'
import { rating } from '../../ui/rating'
import { paperHtml, privacy, terms } from '../../data/legal'

const sheet = (which: typeof privacy, other: string, en: string, pt: string): View =>
  room('prv', tr(which.en.title, which['pt-BR'].title), (main, L) => {
    main.innerHTML = `<article>${paperHtml(which[L], L)}</article><aside>${rating()}<p><a href="/${other}">${L === 'en' ? en : pt}</a></p><p><a href="/mine">${L === 'en' ? 'My folder' : 'Minha pasta'}</a></p><p><a href="/notice">${L === 'en' ? 'Content warnings' : 'Avisos de conteúdo'}</a></p></aside>`
  })
export const privacyView = () => sheet(privacy, 'terms', 'Terms of use', 'Termos de uso')
export const termsView = () => sheet(terms, 'privacy', 'Privacy', 'Privacidade')
