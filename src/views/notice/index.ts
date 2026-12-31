// What a visitor should know before going in: this is horror fiction, what stays in the browser, what leaves it.
// Every line says what the code does today. The full policy is in data/legal.ts: the two change on the same day.
import './notice.css'
import { tr, room } from '../../ui/room'
import { calmToggle } from '../../ui/topbar'
import { setHere } from '../../ui/here'
import { session } from '../../session'
import { rating } from '../../ui/rating'
import type { View } from '../../router'

const MAIL = 'contato@scpverse.com'
const T = {
  en: {
    h: 'Content warnings',
    a: 'This is horror fiction',
    a1: 'Expect scares, sudden sounds, flashing lights, monsters and death. None of it ever happened.',
    a2: 'Some files deal with heavy subjects. When we know which ones, the file says so before the text.',
    a3: 'If flashing lights or loud sounds are bad for you, turn calm mode on first. It takes out the flashes, the shaking and the siren, but an effect may still slip through.',
    a4: 'SCPVerse is made by fans and has no connection with the SCP Wiki.',
    b: 'What stays on your device',
    b1: 'The files you opened and kept, your records, how far you got on each page, what you wrote on some of them, drafts, volume and language. All of it is kept in this browser. We only receive a copy if you make an account.',
    b2: 'To erase your history, open <a href="/mine">My folder</a> and empty it. To erase everything, language and volume included, clear the data of this site in your browser.',
    b3: 'The camera is only used on SCP-173, and only if you turn it on. The picture is read on your device. It is not recorded or sent.',
    c: 'What leaves it',
    c1: 'We have no ads and no tracking tools. An account is optional, and the only lasting cookie is the one that keeps you signed in to it.',
    c2: 'Cloudflare delivers the site. Like any host, it receives your internet address and the kind of browser you use. We use the address only to stop abuse and to count who is here now, and we do not keep it.',
    c3: 'A report from the <a href="/contact">gatehouse</a> comes to us and is erased within a year. Leave personal data out.',
    c3g: 'A report from the <a href="/contact">gatehouse</a> goes to GitHub for now, where you send it with your own account and anyone can read it. Leave personal data out.',
    c5: 'Some things are done by everybody together. A note you leave on a wall is one of our ready phrases, with no name on it. The vigil of SCP-173 receives only how many seconds the cell was on your screen. The cell for two sends the other person only whether your eyes are open, and “I am going to blink”. Votes and the work of the sectors need an account.',
    c4: 'Links to other sites, such as the SCP Wiki, follow the rules of those sites.',
    all: 'The whole privacy text', q: 'Questions about this?',
  },
  'pt-BR': {
    h: 'Avisos de conteúdo',
    a: 'Aqui é ficção de terror',
    a1: 'Tem susto, som de repente, luz piscando, monstro e morte. Nada disso aconteceu.',
    a2: 'Algumas fichas falam de assuntos pesados. Quando sabemos quais são, a ficha avisa antes do texto.',
    a3: 'Se luz piscando ou som alto faz mal a você, ligue antes o modo calmo. Ele tira os clarões, os tremores e a sirene, mas algum efeito ainda pode escapar.',
    a4: 'O SCPVerse é feito por fãs e não tem ligação com a SCP Wiki.',
    b: 'O que fica no seu aparelho',
    b1: 'As fichas que você abriu e guardou, seus recordes, até onde você foi em cada página, o que escreveu em algumas delas, rascunhos, volume e idioma. Tudo isso fica neste navegador. Só recebemos uma cópia se você criar uma conta.',
    b2: 'Para apagar o seu histórico, abra <a href="/mine">Minha pasta</a> e esvazie. Para apagar tudo, até idioma e volume, limpe os dados deste site no navegador.',
    b3: 'A câmera só é usada no SCP-173, e só se você ligar. A imagem é lida no seu aparelho. Ela não é gravada nem enviada.',
    c: 'O que sai dele',
    c1: 'Não temos anúncios nem ferramentas de rastreio. A conta é opcional, e o único cookie que dura é o que mantém você dentro dela.',
    c2: 'Quem entrega o site é a Cloudflare. Como qualquer hospedagem, ela recebe o seu endereço de internet e o tipo do seu navegador. Nós usamos o endereço só para barrar abuso e contar quem está aqui agora, e não guardamos.',
    c3: 'O relato feito na <a href="/contact">portaria</a> chega até nós e é apagado em até um ano. Deixe seus dados pessoais de fora.',
    c3g: 'Por enquanto, o relato feito na <a href="/contact">portaria</a> vai para o GitHub, onde você envia com a sua conta e qualquer pessoa pode ler. Deixe seus dados pessoais de fora.',
    c5: 'Algumas coisas são feitas por todo mundo junto. O bilhete que você deixa na parede é uma frase pronta nossa, sem nome nenhum. A vigília do SCP-173 recebe só por quantos segundos a cela ficou na sua tela. A cela para dois manda para a outra pessoa só se os seus olhos estão abertos e o “vou piscar”. Votos e o trabalho dos setores pedem conta.',
    c4: 'Os links para outros sites, como a SCP Wiki, seguem as regras de lá.',
    all: 'O texto inteiro de privacidade', q: 'Dúvida sobre isto?',
  },
}

export const noticeView = (): View => {
  setHere(tr('Read what to expect here and what stays in your browser.', 'Leia o que esperar daqui e o que fica no seu navegador.'))
  return room('ntc', tr('Content warnings', 'Avisos de conteúdo'), (main, L) => {
    const t = T[L]
    const list = (...x: string[]) => `<ul>${x.map((s) => `<li>${s}</li>`).join('')}</ul>`
    main.innerHTML = `<div class="ntc-g">
      <h1>${t.h}</h1>
      <section class="ntc-a"><h2>${t.a}</h2>${list(t.a1, t.a2, t.a3)}<div class="ntc-r">${rating()}</div><div class="ntc-c">${calmToggle()}</div><p>${t.a4}</p></section>
      <section class="ntc-b"><h2>${t.b}</h2>${list(t.b1, t.b2, t.b3)}</section>
      <section class="ntc-o"><h2>${t.c}</h2>${list(t.c1, t.c2, session().open?.contact ? t.c3 : t.c3g, t.c5, t.c4)}<p><a href="/privacy">${t.all}</a></p><p>${t.q} <a href="mailto:${MAIL}">${MAIL}</a></p></section>
    </div>`
  })
}
