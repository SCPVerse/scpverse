// SCP-143: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '143', contain: 'euclid', disrupt: 'vlam', risk: 'danger', origin: 'ours', why: { disrupt: x('It fills one valley, and the petals only hurt whoever is among the trees.', 'Ocupa um vale só, e as pétalas só machucam quem está entre as árvores.'), risk: x('A gust shook the petals loose and killed the three people who were collecting them.', 'Uma rajada soltou as pétalas e matou as três pessoas que as recolhiam.') } },
  button: 'c#f0a3bd:12,6,4;c#f0a3bd:17.700,10.200,4;c#f0a3bd:15.500,17,4;c#f0a3bd:8.500,17,4;c#f0a3bd:6.300,10.200,4;c:12,12,2.600',
  ink: '#c65f82',
}
