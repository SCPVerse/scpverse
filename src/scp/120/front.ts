import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A plastic paddling pool that sends one person at a time to one of eleven places, always in the same order. One is the Moon, and five are just empty space.', 'Uma piscina de plástico que manda uma pessoa por vez para um de onze lugares, sempre na mesma ordem. Um deles é a Lua, e cinco são só o espaço vazio.'),
  ours: x('The boots, the Captain, the orders, the people you meet and what each place says are SCPVerse creations. Some of the ways back are ours, and some rules are our reading of the file.', 'As botas, a Capitã, os pedidos, as pessoas que você encontra e o que se diz em cada lugar são criação do SCPVerse. Algumas das voltas são nossas, e algumas regras são leitura nossa da ficha.'),
  lay: 'left',
  at: '50% 50%',
}
