import './f682.css'
import { certificates, strike } from '../pages/scp682-end'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A huge reptile that talks and hates everything alive. It goes on moving with most of its body destroyed, and the Foundation has never managed to kill it.', 'Um réptil enorme que fala e odeia tudo o que é vivo. Ele continua andando com quase todo o corpo destruído, e a Fundação nunca conseguiu matá-lo.'),
  lay: 'wide',
  at: '50% 42%',
  ours: x('On this page, the certificate, the look of the medal, its box, the drawings and the order of the eight tests are an SCPVerse creation. The medal, its three names and the crossed-out lines are in the log. We added up the lists of the six escapes, and we took “Carlson” and “Lee Roy Carlson” to be the same person. In the game, the ten tests come from the log, except the toaster, whose request was denied there. Also ours in the game: the room, the button, the light that goes off for SCP-173 (in the log its eyes were shot), the second tries other than the peanuts, some of the damage, the departments and their signatures, the ways out, and everything it says except the line about the broom. In the file the acid covers the whole animal; the picture and the game show it lower so that you can see.',
    'Nesta página, o diploma, o desenho da medalha, a caixa, as ilustrações e a ordem dos oito testes são criação do SCPVerse. A medalha, os três nomes e as linhas riscadas estão no registro. A soma das listas das seis fugas é nossa, e tratamos “Carlson” e “Lee Roy Carlson” como a mesma pessoa. No jogo, os dez testes vêm do registro, menos a torradeira, que lá teve o pedido negado. Também é nosso no jogo: a sala, o botão, a luz que apaga para o SCP-173 (no registro, atiraram nos olhos dele), as segundas tentativas fora a do amendoim, parte dos estragos, os setores e as assinaturas, as saídas e tudo o que ele fala, menos a frase da vassoura. Na ficha, o ácido cobre o bicho inteiro; a imagem e o jogo mostram o nível mais baixo para você enxergar.'),
  page: {
    down: x('Scroll down to the medal for killing it', 'Role até a medalha por matá-lo'),
    body: certificates,
    mount: strike,
    end: {
      h: x('The box is still here', 'A caixa continua aqui'),
      p: x('It is waiting for somebody with a better idea than theirs.', 'Falta alguém com uma ideia melhor que as deles.'),
      play: x('Ten things on a bench, and the animal on the other side of the glass.', 'Dez coisas numa bancada, e ele do outro lado do vidro.'),
      tape: x('The tank, and the level going down.', 'O tanque, e o nível baixando.'),
    },
  },
}
