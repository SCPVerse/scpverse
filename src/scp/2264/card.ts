// SCP-2264: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '2264', contain: 'safe', disrupt: 'vlam', risk: 'danger', origin: 'ours', why: { disrupt: x('It only touches those who go through the door, and the only way to it is a hidden passage under a tower.', 'Só alcança quem passa pela porta, e só se chega a ela por uma passagem escondida debaixo de uma torre.'), risk: x('The city is addictive: eight people did not come back from the first visits. Later, out of a team of twelve, one came back alive.', 'A cidade vicia: oito pessoas não voltaram das primeiras visitas. Depois, de uma equipe de doze, só uma voltou viva.') } },
  button: 'f:M4 22.500V9.500a8 8 0 0 1 16 0v13z;l:M12 2v20.500;h:M6 11.500l4.500-2v4zM18 11.500l-4.500-2v4z;c#d99a12:14.500,18,1.500',
  ink: '#f0bd1e',
}
