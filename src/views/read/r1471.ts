// SCP-1471 to read: a steamed bathroom mirror. Somebody who looked at the photos for more than 90 hours writes on it with a
// finger, because reflecting things are where the figure can now be seen. The hours go down the glass and are written larger
// each time; through the strokes there is a piece of the figure, nearer each time. That it tries to speak is kept for the end,
// and the last mark is on the other side of the glass.
import './r1471.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { clear, figure, finger, wiped } from './r1471-glass'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: x('closer', 'mais perto'),
  what: x('SCP-1471 is a free phone app. It sends photos, and the same strange figure is in all of them, closer and closer to whoever installed it.', 'O SCP-1471 é um aplicativo grátis de celular. Ele manda fotos, e em todas aparece a mesma figura estranha, cada vez mais perto de quem o instalou.'),
  me: x('I installed it. The app is called MalO, it is 9.8 MB and it does not say who made it. It left no icon on my screen, and none of the programs that delete apps could remove it. Every 3 to 6 hours a message came with one photo.', 'Eu instalei. O aplicativo se chama MalO, tem 9,8 MB e não diz quem fez. Não deixou ícone na tela, e nenhum programa de apagar aplicativos deu conta dele. A cada 3 a 6 horas chegava uma mensagem com uma foto.'),
  here: x('I am writing with my finger on the bathroom mirror while the steam lasts. The reason for the mirror comes further down.', 'Escrevo com o dedo no espelho do banheiro, enquanto o vapor dura. O motivo de ser no espelho vem mais embaixo.'),
  h24: x('The first 24 hours', 'As primeiras 24 horas'),
  p24: x('The photos were of places I always go: the bakery, the bus stop. I was not in them. The figure was: large, standing like a person, with black hair and, where a face should be, a skull like a dog’s.', 'As fotos eram de lugares aonde eu sempre vou: a padaria, o ponto de ônibus. Eu não aparecia. A figura, sim: grande, de pé como gente, de cabelo preto e, no lugar do rosto, um crânio parecido com o de um cachorro.'),
  h48: x('After 48 hours', 'Depois de 48 horas'),
  p48: x('Now they were places I had only just left. I would get home, the phone would buzz, and there was the street I had come along, with the figure in it.', 'Passaram a ser lugares de onde eu tinha acabado de sair. Eu chegava em casa, o celular vibrava, e na foto estava a rua por onde vim, com a figura nela.'),
  h72: x('After 72 hours', 'Depois de 72 horas'),
  p72: x('The photo was of me, at that very moment, with the phone in my hand. The figure was next to me. I looked round and saw only the kitchen.', 'A foto era minha, naquele mesmo instante, com o celular na mão. A figura estava ao meu lado. Virei o rosto e só vi a cozinha.'),
  h90: x('After 90 hours', 'Depois de 90 horas'),
  p90: [
    x('The figure came out of the phone. I began to see it from the corner of my eye, and in anything that reflects: a shop window, a spoon, this mirror.', 'A figura saiu do celular. Comecei a vê-la no canto do olho e em tudo o que reflete: vitrine, colher, este espelho.'),
    x('Those who stop looking at the photos before 90 hours are rid of it. I did not know that, and I went on opening them. For me it is for good.', 'Quem para de olhar as fotos antes das 90 horas se livra. Eu não sabia, e continuei abrindo. Para mim ficou para sempre.'),
  ],
  took: x('Some people came for my phone. They were from the SCP Foundation, which collects what science cannot explain and locks it away. They watch the app stores for MalO, lock from a distance any phone that has it, and send someone to fetch it. Then they take out the battery, give the phone a number and put it away.', 'Vieram buscar o meu celular. Era gente da Fundação SCP, que recolhe e tranca o que a ciência não explica. Ela vigia as lojas de aplicativos atrás do MalO, trava de longe o celular de quem o instalou e manda alguém buscar. Depois tira a bateria, dá um número ao aparelho e guarda.'),
  cls: x('How the Foundation classes SCP-1471:', 'A classificação do SCP-1471 na Fundação:'),
  calm: [
    x('The figure has never hurt me. The Foundation has no record of it attacking anyone.', 'A figura nunca me fez mal. A Fundação não tem registro de nenhum ataque.'),
    x('In the store, the page of the app promised that I would stop feeling alone. It also promised there would be no ads. Both turned out to be true.', 'Na loja, a página do aplicativo prometia que eu ia parar de me sentir só. Prometia também que não teria propaganda. As duas coisas eram verdade.'),
  ],
  signs: x('I think the figure is trying to tell me something. It makes signs in the mirror, and I cannot understand them. The Foundation cannot either. So today I wrote my question in the place where the figure appears:', 'Acho que a figura tenta me dizer alguma coisa. Ela faz sinais no espelho, e eu não entendo. A Fundação também não. Então hoje escrevi a minha pergunta no lugar onde a figura aparece:'),
  ask: [x('what do', 'o que você'), x('you want?', 'quer?')],
  end: x('The steam is going. This mark I did not make. It is on the inside of the mirror.', 'O vapor está indo embora. Este traço não fui eu que fiz. Ele está do lado de dentro do espelho.'),
}

export const view = () => readPage({
  id: '1471',
  name: x('MalO ver1.0.0', 'MalO ver1.0.0'),
  hook: x('A free app that sends photos with the same strange figure in them, closer each time. This page is a steamed mirror where somebody who installed it writes what happened.', 'Um aplicativo grátis que manda fotos com a mesma figura estranha, cada vez mais perto. Esta página é um espelho embaçado onde uma pessoa que instalou escreve o que aconteceu.'),
  author: 'LurkD',
  acs: {
    contain: 'euclid', origin: 'ours',
    why: {
      disrupt: x('It turns up in app stores on the internet, so it can reach any phone, anywhere.', 'Aparece em lojas de aplicativos da internet, então pode chegar a qualquer celular, em qualquer lugar.'),
      risk: x('Whoever installs it can end up seeing the figure outside the phone. If they go on looking at the photos, that never stops.', 'Quem instala pode passar a ver a figura fora do celular. Se continuar olhando as fotos, isso não passa mais.'),
    },
  },
  ours: x('Whoever writes, the bathroom, the places in the photos, the question and the mark at the end are SCPVerse creations. The figure was drawn from the description in the file.', 'Quem escreve, o banheiro, os lugares das fotos, a pergunta e o traço do fim são criação do SCPVerse. A figura foi desenhada a partir da descrição da ficha.'),
  next: { id: '4999', name: x('Someone to Watch Over Us', 'Alguém para Velar por Nós'), why: x('Another silent visitor. This one sits with people who are dying alone.', 'Outra visita que não fala. Esta se senta com quem está morrendo sozinho.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const hour = (n: string, h: Text, q: Text[], see: [number, number, number], runs: number[][]) => `
      <section class="g-h is-${n}"><svg class="g-far" viewBox="0 0 600 900" aria-hidden="true">${figure}</svg><h2><span class="sr-only">${t(h)}</span>${finger(`${n} h`, n, see, runs)}</h2><div class="g-p">${q.map((k) => `<p>${t(k)}</p>`).join('')}</div></section>`
    return `
    <div class="g-fog">
      <header class="g-top"><h1><span class="sr-only">${t(T.h)}</span>${finger(T.h[L], 'h', [188, 46, 0.07], L === 'en' ? [[88, 106, 34], [287, 106, 22]] : [[152, 106, 40], [463, 98, 32]])}</h1>
        <p class="g-lead">${t(T.what)}</p><div class="g-two"><p>${t(T.me)}</p><p>${t(T.here)}</p></div></header>
      ${hour('24', T.h24, [T.p24], [108, 14, 0.17], [[70, 106, 30]])}
      ${hour('48', T.h48, [T.p48], [40, 2, 0.28], [[57, 110, 34], [118, 106, 20]])}
      ${hour('72', T.h72, [T.p72], [2, -14, 0.4], [[38, 110, 40]])}
      ${hour('90', T.h90, T.p90, [-46, -52, 0.56], [[48, 110, 26], [116, 108, 42]])}
      <section class="g-took"><p>${t(T.took)}</p></section>
      <section class="g-near">${wiped()}<div class="g-calm">${T.calm.map((k) => `<p>${t(k)}</p>`).join('')}</div></section>
      <section class="g-ask"><p>${t(T.signs)}</p><h2><span class="sr-only">${T.ask.map(t).join(' ')}</span>${finger(T.ask[0][L], 'q', [96, -30, 0.4], [[L === 'en' ? 64 : 41, 108, 30]])}${finger(T.ask[1][L], 'r', [40, -60, 0.5], [[L === 'en' ? 172 : 104, 108, 26]])}</h2></section>
    </div>
    <section class="g-end">${clear()}<i class="g-veil" aria-hidden="true"></i><p>${t(T.end)}</p></section>
    <footer class="g-wall"><div class="g-class"><p class="g-cls">${t(T.cls)}</p>${p.bar}</div><div class="g-hand2">${p.next}</div><div class="g-foot"><p>${p.credit}</p><p>${p.ours}</p><p>${p.source}${p.licence}</p></div></footer>`
  },
  mount: ({ root, reduced, onEnd }) => {
    if (reduced) return
    const veil = root.querySelector<HTMLElement>('.g-veil')!
    veil.classList.add('is-on')
    const eye = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      veil.classList.remove('is-on')
      eye.disconnect()
    }, { threshold: 0.45 })
    eye.observe(root.querySelector('.g-clear')!)
    onEnd(() => eye.disconnect())
  },
})
