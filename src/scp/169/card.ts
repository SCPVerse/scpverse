// SCP-169: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '169', contain: 'keter', disrupt: 'ekhi', risk: 'caution', origin: 'ours', why: { disrupt: x('It is at least 2,000 kilometres long and may reach round the tip of South America.', 'Tem pelo menos 2.000 quilômetros e talvez dê a volta na ponta da América do Sul.'), risk: x('The file records only slight tremors on the islands, but a change of depth could take all of them under.', 'A ficha só registra tremores leves nas ilhas, mas uma mudança de profundidade poderia levar todas para baixo da água.') } },
  button: 's:M13 1.500L9 7.500l5 4-5.500 5 4.500 6M14 11.500l5-2M8.500 16.500l-5-1',
  ink: '#1c6f6a',
}
