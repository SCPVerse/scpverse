// SCP-1295: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '1295', contain: 'keter', disrupt: 'keneq', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('Away from the diner, the area affected grows every hour: a hundred metres with one of them, a kilometre with another.', 'Longe da lanchonete, a área afetada cresce a cada hora: cem metros com um deles, um quilômetro com outro.'),
      risk: x('Near one of them, people try to eat metal and toxic waste. Two of them, together, put whoever is near in a coma.', 'Perto de um deles, as pessoas tentam comer metal e lixo tóxico. Dois deles, juntos, põem em coma quem está perto.'),
    },
  },
  button: 'f:M3 8h13v8q0 5-5 5H8q-5 0-5-5z;s:M16 10.500h2q3 0 3 2.500t-3 2.500h-2M7 1.500q-2 2 0 4M12 1.500q-2 2 0 4',
  ink: '#d98a5f',
}
