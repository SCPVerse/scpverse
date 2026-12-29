import './f348.css'
import { farEnd } from '../pages/scp348-end'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A china bowl that fills with soup by itself when somebody unwell comes near. Sometimes, once the soup is finished, there is a message at the bottom.', 'Uma tigela de louça que se enche de sopa sozinha quando alguém doente chega perto. Às vezes, quando a sopa acaba, tem um recado no fundo.'),
  lay: 'full',
  at: '0% 50%',
  // told by the woman with the survey at the end of the game (../pages/scp348-end.ts); the same facts, without her voice
  file: {
    about: [
      x('A white china bowl with light blue flowers, 20 centimetres across. When a person with a small illness or injury comes near, a cough, a runny nose, a scraped knee, it fills with soup by itself, and not always the same one.', 'Uma tigela de louça branca com flores azul-claras, de 20 centímetros de largura. Quando chega perto uma pessoa com uma doença ou um machucado pequeno, tosse, nariz escorrendo, joelho ralado, ela se enche de sopa sozinha, e nem sempre é a mesma.'),
      x('From 4 to 18 years old, people usually like it and eat to the end. Sometimes a short message then appears at the bottom, printed like the rest of the pattern, in the language that person knows best. What it says fits the story between them and their father. It goes away in a few hours, or when more soup comes.', 'Quem tem de 4 a 18 anos costuma gostar e tomar até o fim. Às vezes aparece então um recado curto no fundo, impresso como o resto do desenho, na língua que a pessoa conhece melhor. O que ele diz combina com a história entre ela e o pai. Some em algumas horas, ou quando vem outra sopa.'),
      x('With grown-ups it rarely works. More than a hundred were tested, and four got a message, worn and faded. The Foundation cannot tell if the messages come from each person’s father or from the bowl.', 'Com adultos quase nunca dá certo. Mais de cem fizeram o teste, e quatro receberam recado, gasto e apagado. A Fundação não sabe dizer se os recados vêm do pai de cada um ou da tigela.'),
      x('A child had found it in the attic at home. Both parents worked full time, and on sick days the child had come to count on the soup. On the outside, in Chinese, it says “thinking of you”.', 'Uma criança a tinha achado no sótão de casa. O pai e a mãe trabalhavam o dia inteiro, e nos dias de doença ela passou a contar com a sopa. Do lado de fora está gravado, em chinês, “pensando em você”.'),
    ],
    contain: [
      x('In an ordinary locker, at Site-19. Whoever wants to run a test needs level 3 clearance or above, and has to hand in a list of who is going to eat.', 'Num armário comum, no Sítio-19. Quem quiser fazer um teste precisa ter acesso nível 3 ou mais e entregar a lista de quem vai comer.'),
      x('The tests with children were presented as a survey about school food.', 'Os testes com crianças foram apresentados como uma pesquisa sobre merenda.'),
    ],
  },
  page: {
    down: x('Scroll down to read the recipe', 'Role para ler a receita'),
    wear: (ctx) => {
      const next = ctx.root.querySelector<HTMLElement>('.sp-next')!
      const far = farEnd(ctx, () => ctx.root.querySelector<HTMLElement>('.fr-go')!.click())
      ctx.main.append(next)
      ctx.onEnd(far.off)
    },
    end: { h: x('The soup is on the table', 'A sopa está na mesa'), play: x('Eat it slowly. Sometimes there are words at the bottom.', 'Tome devagar. Às vezes tem um recado no fundo.'), tape: x('A short film. You only watch.', 'Um filme curto. É só assistir.') },
  },
}
