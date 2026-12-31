// SCP-426: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  // Only level 3 and above may know that it exists. The reason speaks as the toaster, like the page does.
  acs: {
    id: '426', clear: 3, contain: 'euclid', disrupt: 'vlam', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('I affect whoever talks about me or lives with me, and nothing happened to the person in the next cell.', 'Eu afeto quem fala de mim ou convive comigo, e nada aconteceu com a pessoa da cela ao lado.'),
      risk: x('After two months near me, people try to do what I do, and three members of one family died of it.', 'Depois de dois meses perto de mim, as pessoas tentam fazer o que eu faço, e três pessoas de uma família morreram assim.'),
    },
  },
  button: 'f#d9a05a:M6.500 2.500h4.500V9H6.500zM13 2.500h4.500V9H13z;f:M2.500 11q0-3.500 3.500-3.500h12q3.500 0 3.500 3.500v11h-19z;d:17.500,14.500,1.700',
  ink: '#d32f1e',
}
