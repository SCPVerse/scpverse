import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A black statue of a person, with no face and no hands. When nobody is watching, it goes without a sound to right behind someone, and so far it has never attacked.', 'Uma estátua preta de uma pessoa, sem rosto e sem mãos. Quando ninguém vigia, ela vai sem barulho para bem atrás de alguém, e até hoje nunca atacou.'),
  ours: x('Rui, Lia, the night shift, the things in the room and what the statue does here are SCPVerse creations.', 'O Rui, a Lia, o turno da noite, as coisas da sala e o que a estátua faz aqui são criação do SCPVerse.'),
  lay: 'side',
  at: '52% 50%',
}
