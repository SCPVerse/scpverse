// SCP-423: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '423', name: { en: 'Self-Inserting Character', 'pt-BR': 'O Personagem que se Insere' }, link: { id: '1230', why: { en: 'Another one who lives in a book, and is glad to have company.', 'pt-BR': 'Outro que mora num livro e gosta de companhia.' } }, cls: 'safe', author: 'DrEverettMann', route: '/scp/423', site: null, loc: [30.3, -97.7], hook: { en: 'His name is Fred. He gets into any story on paper, always at the back.', 'pt-BR': 'O nome dele é Fred. Ele entra em qualquer história em papel, sempre lá no fundo.' } },
  room: { floor: 'near', act: x('Find Fred in a story', 'Ache o Fred numa história'), line: x('Bring a journal close to a story and read it again. There is one person too many', 'Chegue um caderno perto de uma história e leia de novo. Tem uma pessoa a mais') },
  care: { line: ['death'] },
}
