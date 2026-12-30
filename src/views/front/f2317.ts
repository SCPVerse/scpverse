import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A cellar door that opens onto another world. Its file has six versions, and each one shows that the one before was lying.', 'Uma porta de porão que dá em outro mundo. A ficha dela tem seis versões, e cada uma mostra que a anterior mentia.'),
  ours: x('Summary in our own words. The drawing, the notes and some of what happens here are SCPVerse creations.', 'Resumo com nossas palavras. O desenho, as notas e parte do que acontece aqui são criação do SCPVerse.'),
  lay: 'left',
  at: '50% 60%',
}
