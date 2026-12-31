// SCP-343: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '343', contain: 'safe', disrupt: 'vlam', risk: 'notice', origin: 'ours', why: { disrupt: x('What he changes stays around his room: the people who visit him and the section they work in.', 'O que ele muda fica em volta do quarto: quem o visita e o setor onde essa gente trabalha.'), risk: x('The file records no harm to any visitor, and they say they leave feeling better.', 'A ficha não registra mal a nenhum visitante, e todos dizem que saem de lá melhor.') } },
  button: 'f:M4.500 9a7.500 7.500 0 0 1 15 0v5q-1 8.500-7.500 8.500T4.500 14z;h:M7 9.500q0-4.500 5-4.500t5 4.500q0 2-1.500 4H14q-2-1.500-4 0H8.500Q7 11.500 7 9.500z;c:9.800,9,1.100;c:14.200,9,1.100',
  ink: '#7fa88f',
}
