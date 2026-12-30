import './f093.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A red stone disc that changes colour in each person’s hand. Whoever holds it can walk through a mirror and come out in an empty country.', 'Um disco de pedra vermelha que muda de cor na mão de cada pessoa. Quem o segura consegue atravessar um espelho e sair num país vazio.'),
  ours: x('Control’s lines, the questions, the slips of paper and some moments of the trip were written by SCPVerse, and the tests are shorter here. The world you find comes from the file and its test records, by NekoChris.', 'As falas do Controle, as perguntas, os papéis datilografados e alguns momentos da viagem foram escritos pelo SCPVerse, e aqui os testes são mais curtos. O mundo que você encontra vem da ficha e dos registros de teste, de NekoChris.'),
  lay: 'card',
}
