import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  ours: x('The picture is from our game: the shapes and the colours of the pipes are SCPVerse creations. The materials and the size are in the file.', 'A imagem é do nosso jogo: as formas e as cores dos canos são criação do SCPVerse. Os materiais e o tamanho estão na ficha.'),
  what: x('Over 190 km of pipes in one warehouse, made of bone, wood, glass and steel. They seem to grow when nobody is watching, and burst over anyone who tries to repair them.', 'Mais de 190 km de canos num galpão só, de osso, madeira, vidro e aço. Parecem crescer quando ninguém olha, e estouram em cima de quem tenta consertar.'),
  lay: 'wide',
  at: '50% 62%',
}
