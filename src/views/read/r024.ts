// SCP-024 to read: the cardboard sleeve of the tape, unfolded and laid flat. Front, spine and back become the page. The front
// is the show as the tape has it; the back is the same course as the winner told it, with the same places and fewer people;
// the spine is what the Foundation does. Told by whoever commands the guards, because only that person knows which of the six
// buildings is the real one. The crowd is drawn on the front with no comment: only the last lines of the back speak of it.
import './r024.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { scene, street, studios } from './r024-stage'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: x('Winners go home', 'Quem ganha vai para casa'),
  what: x('SCP-024 is an abandoned television studio. Whoever walks in hears a voice on the intercom, inviting them to a show with prizes. The winner walks away with a prize. The losers vanish.', 'O SCP-024 é um estúdio de televisão abandonado. Quem entra ouve uma voz no interfone, que convida para um programa de prêmios. Quem ganha vai embora com um prêmio. Quem perde some.'),
  me: x('The studio is kept closed by the SCP Foundation, which looks after things no one can explain. I command its guards here. After each show a videotape of it turns up in the letterbox outside. This page is the cardboard sleeve of one of them, opened out. I wrote on both sides.', 'Quem mantém o estúdio fechado é a Fundação SCP, que cuida de coisas sem explicação. Eu chefio os guardas dela aqui. Depois de cada programa, uma fita de vídeo com a gravação aparece na caixa de correio, do lado de fora. Esta página é a capa de papelão de uma delas, aberta. Escrevi dos dois lados.'),
  tape: x('What is on the tape', 'O que está na fita'),
  tapeP: [
    x('Before anything starts, the voice warns them: it is very dangerous, and whoever loses does not leave. Saying no is allowed. Whoever says no is put out in the street at once.', 'Antes de começar, a voz avisa: é muito perigoso, e quem perde não sai. Dá para dizer não. Quem diz não é posto na rua na mesma hora.'),
    x('Whoever says yes faces a long obstacle course. The course and the rules change with every show, and sometimes it is played in teams.', 'Quem diz sim enfrenta uma longa pista de obstáculos. A pista e as regras mudam a cada programa, e às vezes se joga em equipe.'),
    x('The voice gives advice along the way. If someone breaks a rule, it calls people in masks and costumes, who take that person off the course. When they all lose, it says it is sorry, and it sounds as if it means it.', 'A voz dá conselhos pelo caminho. Se alguém quebra uma regra, ela chama gente de máscara e fantasia, que tira a pessoa da pista. Quando todos perdem, ela diz que sente muito, e parece sentir mesmo.'),
    x('At the end the lights go out. The winner appears outside the building holding a prize, a real and ordinary one.', 'No fim as luzes se apagam. Quem ganhou aparece do lado de fora do prédio com um prêmio na mão, comum e de verdade.'),
  ],
  do: x('What we do', 'O que nós fazemos'),
  doP: [
    x('The studio cannot be moved. So the Foundation built five copies around it and put guards on all six buildings. My guards do not know whether theirs is the real one. Only those of us in command do, which is why I left this blank:', 'O estúdio não pode ser levado para outro lugar. Então a Fundação construiu cinco cópias em volta e pôs guardas nos seis prédios. Meus guardas não sabem se o deles é o verdadeiro. Só quem está no comando sabe, e por isso deixei isto em branco:'),
    x('Cutting the power and the transmissions changes nothing inside. Guards and researchers are forbidden to enter. I have never been in.', 'Cortar a luz e as transmissões não muda nada lá dentro. Guardas e pesquisadores são proibidos de entrar. Eu nunca entrei.'),
  ],
  field: x('Real building:', 'Prédio verdadeiro:'), blank: x('left blank', 'em branco'),
  told: x('What the winners told me', 'O que me contou quem ganhou'),
  toldP: [
    x('Winners cannot go back in, and neither can those who said no. They walk up to the door and something they cannot see stops them. So all I can do is ask.', 'Quem ganhou não consegue entrar de novo, nem quem disse não. A pessoa chega à porta e esbarra em alguma coisa que não dá para ver. Então só me resta perguntar.'),
    x('Where the losers go, we never found out. The Foundation once sent in twelve prisoners carrying trackers, devices that show where a person is. The signal stopped. Either the trackers were destroyed or they are somewhere no signal comes out of.', 'Para onde vai quem perde, nós não descobrimos. Uma vez a Fundação mandou entrar doze prisioneiros com rastreadores, aparelhos que mostram onde alguém está. O sinal parou. Ou os rastreadores foram destruídos, ou estão num lugar de onde sinal nenhum sai.'),
    x('I asked about those people in masks. The winners talk about enormous shadows.', 'Perguntei por aquela gente de máscara. Quem ganhou fala de sombras enormes.'),
  ],
  last: x('And I asked about the audience, because on the tape there is a crowd cheering from beginning to end. The winners say they never saw an audience. Or a camera.', 'E perguntei pela plateia, porque na fita há uma multidão torcendo do começo ao fim. Quem ganhou diz que não viu plateia. Nem câmera.'),
  cls: x('How SCP-024 is classed', 'A classificação do SCP-024'),
  end: x('The letterbox by the main door. The next tape will be in here.', 'A caixa de correio, ao lado da porta principal. A próxima fita vai estar aqui.'),
}

export const view = () => readPage({
  id: '024',
  name: x('Game Show of Death', 'Game Show da Morte'),
  hook: x('An abandoned studio where a voice invites people to a show with prizes. This page is the sleeve of one of its tapes: what the recording shows, and what the winners tell.', 'Um estúdio abandonado onde uma voz convida para um programa de prêmios. Esta página é a capa de uma das fitas: o que a gravação mostra e o que conta quem ganhou.'),
  author: 'SpoonOfEvil',
  acs: {
    contain: 'euclid', origin: 'ours',
    why: {
      disrupt: x('It stays where it is and only reaches those who go in. But it cannot be moved, and a group has already broken in.', 'Fica parado e só atinge quem entra. Mas não pode ser levado embora, e um grupo já invadiu o prédio.'),
      risk: x('Saying no is enough to get out. Those who accept may vanish, and some shows end with no winner.', 'Basta dizer não para sair. Quem aceita pode sumir, e há programas que terminam sem vencedor.'),
    },
  },
  ours: x('The guard commander, the sleeve and its drawings are SCPVerse creations. The file does not describe any obstacle, costume or prize: the ones here are made up.', 'Quem chefia os guardas, a capa e os desenhos são criação do SCPVerse. A ficha não descreve nenhum obstáculo, fantasia ou prêmio: os daqui são inventados.'),
  next: { id: '1733', name: x('Season Opener', 'A Abertura da Temporada'), why: x('Another recording. In this one, the people inside begin to notice.', 'Outra gravação. Nesta, quem está dentro começa a perceber.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const ps = (a: Text[]) => a.map((q) => `<p>${t(q)}</p>`).join('')
    return `
    <div class="t-net">
      <section class="t-front t-card">
        <div class="t-open"><i class="t-cur" aria-hidden="true"></i><div class="t-beam"><h1>${t(T.h)}</h1><p class="t-lead">${t(T.what)}</p><p>${t(T.me)}</p></div><i class="t-cur is-r" aria-hidden="true"></i></div>
        ${scene('tape')}
        <div class="t-seats"><h2>${t(T.tape)}</h2>${ps(T.tapeP)}</div>
      </section>
      <section class="t-spine t-card"><b class="t-no" aria-hidden="true">024</b><div class="t-do"><h2>${t(T.do)}</h2><p>${t(T.doP[0])}</p><p class="t-field"><span>${t(T.field)}</span><i><span class="sr-only">${t(T.blank)}</span></i></p><p>${t(T.doP[1])}</p></div>${studios()}</section>
      <section class="t-back t-card">
        <div class="t-ask"><h2>${t(T.told)}</h2>${ps(T.toldP)}</div>
        ${scene('told')}
        <div class="t-seats"><p>${t(T.last)}</p></div>
        <div class="t-small"><p>${p.credit}</p><p>${p.ours}</p><p>${p.source}${p.licence}</p></div>
      </section>
      <section class="t-flap"><h2>${t(T.cls)}</h2>${p.bar}</section>
    </div>
    <section class="t-end">${street()}<div class="t-mail"><p>${t(T.end)}</p>${p.next}</div></section>`
  },
})
