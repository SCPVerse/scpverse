// SCP-701: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '701', name: { en: 'The Hanged King’s Tragedy', 'pt-BR': 'A Tragédia do Rei Enforcado' }, link: { id: '426', why: { en: 'Another one that changes what people say, and they do not notice.', 'pt-BR': 'Outro que muda o que as pessoas dizem, e elas não percebem.' } }, cls: 'euclid', author: 'tinwatchman', route: '/scp/701', site: null, signal: { en: 'SIGNAL: a small theatre, one line that is not in the book', 'pt-BR': 'SINAL: um teatro de bairro, uma fala que não está no livro' }, hook: { en: 'A play in five acts. Sometimes the actors leave the script and swear nothing has changed.', 'pt-BR': 'Uma peça em cinco atos. Às vezes os atores saem do texto e juram que nada mudou.' } },
  room: { floor: 'far', act: x('Whisper the lines', 'Sopre as falas'), line: x('You are under the stage, with the book. An actress has forgotten her words', 'Você está embaixo do palco, com o livro. Uma atriz esqueceu a fala') },
  care: { line: ['death'] },
}
