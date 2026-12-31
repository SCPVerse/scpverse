// SCP-738: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '738', name: { en: 'The Devil’s Deal', 'pt-BR': 'O Trato do Diabo' }, link: { id: '914', why: { en: 'Another machine that takes a request to the letter. That one needs no signature.', 'pt-BR': 'Outra peça que leva o pedido ao pé da letra. Aquela não pede assinatura.' } }, cls: 'keter', author: 'Le Blue Dude', route: '/scp/738', site: null, loc: [41.9, 12.5], signal: { en: 'SIGNAL: a quill writing, and somebody turning a page', 'pt-BR': 'SINAL: uma pena escrevendo, e alguém virando a página' }, hook: { en: 'A desk where every wish has a price. Read each word before you sign.', 'pt-BR': 'Uma mesa em que todo pedido tem preço. Leia cada palavra antes de assinar.' } },
  room: { floor: 'keter', act: x('Argue with the contract', 'Discuta o contrato'), line: x('Ask for something, hear the price and dispute every word. You can always get up', 'Peça uma coisa, ouça o preço e discuta cada palavra. Levantar sempre pode') },
  care: {},
}
