import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A copy of our Voyager 1 probe that appeared near the Earth in 1982. Its golden record holds music and pictures from a people with three arms and three legs.', 'Uma cópia da nossa sonda Voyager 1 que apareceu perto da Terra em 1982. O disco de ouro dela guarda música e imagens de um povo com três braços e três pernas.'),
  ours: x('The way you use the record, the choice and drawing of the pictures, the people and the music added here are SCPVerse creations. The message is retold in our words. Some points are our reading of the file.', 'O jeito de usar o disco, a escolha e o desenho das figuras, as pessoas e a música acrescentada aqui são criação do SCPVerse. A mensagem foi recontada com as nossas palavras. Alguns pontos são leitura nossa da ficha.'),
  lay: 'card',
  at: '50% 50%',
  // who wrote the message, and why, is what the record is there to tell
  file: {
    about: [
        x('A copy of the Voyager 1 probe that appeared some 35,000 km above the Earth on 25 September 1982 and fell into the Pacific two days later. It was put together from incomplete plans, and several of its parts never worked. It carried a gold-plated record like the one we sent, with our own playing instructions, except that the star map leads to Gliese 445.', 'Uma cópia da sonda Voyager 1 que surgiu a uns 35 mil km da Terra em 25 de setembro de 1982 e caiu no Pacífico dois dias depois. Foi montada com planos incompletos, e várias peças nunca funcionaram. Trazia um disco banhado a ouro como o que mandamos, com as nossas instruções de uso, só que o mapa de estrelas leva a Gliese 445.'),
        x('The record holds about two hours of music and humming, part of a Beethoven quartet, and pictures of a people with three legs, three arms and three beaked snouts. Most show their daily life. The ones of their planet show it failing, with everything in orbit in ruins.', 'O disco guarda umas duas horas de música e zumbido, um trecho de um quarteto de Beethoven e imagens de um povo com três pernas, três braços e três focinhos com bico. A maioria mostra a vida deles. As do planeta mostram um mundo em colapso, com tudo o que havia em órbita em ruínas.'),
        x('A message in 55 languages goes with it. It says who made the probe, and why they answered.', 'Uma mensagem em 55 línguas vem junto. Ela conta quem fez a sonda e por que respondeu.'),
    ],
    contain: [
        x('The probe is at Site-15, inside a Faraday cage of 15 by 15 by 20 metres, so that none of its signals get out.', 'A sonda fica no Site-15, dentro de uma gaiola de Faraday de 15 por 15 por 20 metros, para nenhum sinal dela sair.'),
        x('The record is kept in an ordinary locker for electronic parts, and a decoded copy in another. Radio telescopes keep watch on Gliese 445.', 'O disco fica num armário comum de peças eletrônicas, e uma cópia decodificada em outro. Radiotelescópios vigiam a estrela Gliese 445.'),
    ],
  },
}
