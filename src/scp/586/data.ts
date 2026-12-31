// SCP-586: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '586', name: { en: 'Inscribable Object', 'pt-BR': 'Objeto Ininscritível' }, link: { id: '2602', why: { en: 'Another one that nobody manages to write about straight. There, every sentence ends up at a library.', 'pt-BR': 'Outro sobre o qual ninguém consegue escrever direito. Lá, toda frase acaba falando de uma biblioteca.' } }, cls: 'safe', label: 'Scarf', author: 'Rolaran', route: '/scp/586', site: null, signal: { en: 'SIGNAL: a storeroom sheet with one wrong word on every line but the first', 'pt-BR': 'SINAL: uma folha do depósito com uma palavra errada em cada linha, menos na primeira' }, hook: { en: 'Nobody can write about it without one wrong word. Try filling in its line.', 'pt-BR': 'Ninguém escreve sobre ele sem errar uma palavra. Tente preencher a linha dele.' } },
  room: { floor: 'near', act: x('Write one line of the inventory', 'Escreva uma linha do inventário'), line: x('A storeroom at four in the afternoon, and a sheet where the words come out wrong', 'Um depósito às quatro da tarde e uma folha em que as palavras saem trocadas') },
  care: {},
}
