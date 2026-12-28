// SCP-3393 to read: the file itself, cold, speaking to "you", with each property next to its proof, as the original does.
// The sheet is also the plan of the room where the reader sits: the frame is the walls, and the gaps in it are doors. A door
// shuts once the reader has gone past it, out of sight, so nobody is told before the rules at the end say it.
// Hinted at nowhere before the rules: that the file is bait and that reading wins time. The h1, the hook, the reasons of the
// class and the words a screen reader meets say nothing of it. The last door shuts and the page stops there: the file does not
// say whether you were caught. Never here: any real data of the visitor, a locked Back button, a false error.
// Dr. Mackey is never called he or she, and that you ARE Dr. Mackey, or destroyed the data, stays a guess.
import './r3393.css'
import { sfx } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { door, moved, pair, pass, shelf } from './r3393-desk'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  ok: x('Request accepted', 'Pedido aceito'),
  h: x('For your eyes only', 'Somente para seus olhos'),
  log: x('File SCP-3393. This request has been recorded.', 'Ficha SCP-3393. Este pedido ficou registrado.'),
  a1: x('There is somebody nobody can keep in their memory. This person’s face and past slip out of sight and out of mind soon after anyone finds them out.', 'Existe alguém que ninguém consegue guardar na memória. O rosto e o passado dessa pessoa somem da vista e da lembrança pouco depois de alguém descobrir.'),
  a2: x('This is the Foundation’s file on that person. Four people can open it. Three of them get a different text. The text on this page appears only to the fourth: the person the file is about.', 'Esta é a ficha da Fundação sobre essa pessoa. Quatro pessoas conseguem abrir. Três delas veem outro texto. O texto que está nesta página só aparece para a quarta: a pessoa de quem a ficha fala.'),
  a3: x('You opened it and you are reading. So the file is about you.', 'Você abriu e está lendo. Então a ficha é sobre você.'),
  lv: x('Your pass is Level 4, almost the highest there is. The Foundation tried to cancel it and could not, because nobody can find your account. Whether that comes from the same effect or from another one is not known.', 'O seu acesso é Nível 4, quase o mais alto que existe. A Fundação tentou cancelar e não conseguiu, porque ninguém acha a sua conta. Não se sabe se isso vem do mesmo efeito ou de outro.'),

  h1: x('What you cause', 'O que você causa'),
  b1: x('Some ideas stick in the head and pass from person to person, like the chorus of a song. Those are memes. What is known about you does the opposite: it comes loose and is gone. The name for that is antimeme, and the Foundation has a whole division for such cases, the Antimemetics Division.', 'Certas ideias grudam na cabeça e passam de pessoa em pessoa, como o refrão de uma música. São os memes. O que se sabe sobre você faz o contrário: se solta e some. O nome disso é antimeme, e a Fundação tem uma divisão inteira para esses casos, a Divisão Antimemética.'),
  b2: x('Only a very strong memory drug holds on to you. Three people have been given it:', 'Só um remédio de memória muito forte segura a lembrança de você. Três pessoas receberam:'),
  w1: x('whoever runs the Antimemetics Division', 'quem dirige a Divisão Antimemética'),
  w2: x('one of the O5, the council in charge of the Foundation', 'alguém do O5, o conselho que manda na Fundação'),
  w3: x('one person from the research staff', 'alguém da equipe de pesquisa'),

  h2: x('What is known about you', 'O que se sabe de você'),
  c0: x('These are guesses, but each one is at least 90% certain.', 'São suposições, mas cada uma tem pelo menos 90% de certeza.'),
  pr: x('Proof', 'Prova'),

  h3: x('How you were discovered', 'Como descobriram você'),
  d12: x('12 April 2018', '12 de abril de 2018'),
  d13: x('13 April 2018', '13 de abril de 2018'),
  m12: x('It is believed that something happened that day, nobody knows what, and that this is what made you. From then on nobody has remembered Dr. Mackey or the research.', 'Acredita-se que nesse dia aconteceu alguma coisa, ninguém sabe o quê, e que foi ela que criou você. Desde então ninguém se lembra de Dr. Mackey nem da pesquisa.'),
  m13: x('Papers about Dr. Mackey turned up at Site-31. Nobody there remembered ever working with anyone by that name.', 'Apareceram no Sítio-31 papéis sobre Dr. Mackey. Ninguém ali se lembrava de ter trabalhado com alguém com esse nome.'),
  m14: x('Where the experiments were done is still unknown. Everything about them has been destroyed, and the main suspicion falls on you.', 'Até hoje não se sabe onde os testes foram feitos. O que havia sobre eles foi destruído, e a maior suspeita recai sobre você.'),

  h4: x('What you wrote here', 'O que você escreveu aqui'),
  e0: x('This file has been changed without permission many times. In one of the versions you left, this was all it said:', 'Esta ficha já foi mudada sem autorização várias vezes. Numa das versões que você deixou, ela dizia só isto:'),
  s1: x('How to lock me up: no need, I will see to it.', 'Como me prender: nem precisa, disso cuido eu.'),
  s2: x('What I am: an accident. I should not be here, or at any rate not in this shape. I will look after it on my own, far from every one of you.', 'O que eu sou: um acidente. Eu nem devia existir, ou pelo menos não deste jeito. Eu tomo conta disto sem ajuda, longe de todos vocês.'),
  s3: x('So no studying me and no tests. This could pass to you, and I do not want that.', 'Por isso, nada de me estudar nem de fazer testes. Isto pode passar para vocês, e eu não quero.'),
  s4: x('Put down that I contain myself, and that settles it.', 'Anotem que eu me contenho por conta própria, e estamos combinados.'),

  h5: x('The attempts to catch you', 'As tentativas de pegar você'),
  f0: x('You had read the first two plans before they were carried out. How you keep finding and opening these files is still being looked into.', 'Você tinha lido os dois primeiros planos antes de eles acontecerem. Ainda se investiga como você sempre acha e abre esses arquivos.'),

  h6: x('The rules for keeping you in', 'As regras para prender você'),
  g0: x('Written for the three people who can remember you.', 'Escritas para as três pessoas que conseguem se lembrar de você.'),
  st: x('Who gave notice for each computer', 'Quem avisou que ia usar cada computador'),
  no: x('no notice', 'sem aviso'),
  g1: x('Rules like these usually open a file. Here they were left for last on purpose. The bait is this file. You always go after what is written about you, so it was left for you to find. It is long because Eta-10 needed time to surround your room.', 'Regras como estas costumam abrir uma ficha. Aqui elas ficaram por último de propósito. A isca é esta ficha. Você sempre vai atrás do que escrevem sobre você, então a ficha ficou aqui para você achar. Ela é comprida porque a Eta-10 precisava de tempo para cercar a sua sala.'),
  g2: x('The gaps in the edge of this page were the doors of your room. Each one was shut after you read past it. Go back up and look.', 'As aberturas na borda desta página eram as portas da sua sala. Cada uma foi fechada depois que você passou lendo. Suba e olhe.'),
  you: x('you', 'você'),
  op: x('Bait the Hook, result:', 'Isca no Anzol, resultado:'),
  pend: x('pending', 'pendente'),
}
const KNOWN: { p: Text; e: Text; art?: () => string }[] = [
  { p: x('You have a body.', 'Você tem corpo.'), art: () => door() + moved(), e: x('The staff report doors that open by themselves and equipment that moves by itself.', 'Os funcionários contam que portas se abrem sozinhas e que equipamentos saem do lugar sozinhos.') },
  { p: x('You go after what is written about you.', 'Você vai atrás do que escrevem sobre você.'), e: x('You are reading this file now. You have opened others without permission too, with plans for tests and for locking you up.', 'Você está lendo esta ficha agora. Também já abriu outras sem autorização, com planos de testes e de como prender você.') },
  { p: x('You want to delete it or change it.', 'Você quer apagar ou mudar o que está escrito.'), e: x('Parts of this file have been rewritten and others have vanished. One of your versions is further down.', 'Partes desta ficha foram reescritas e outras sumiram. Uma das suas versões está mais abaixo.') },
  { p: x('Your effect passes to other things.', 'O seu efeito passa para outras coisas.'), art: shelf, e: x('At Site-31, researchers said that files had disappeared from the system. All of them were still in place, and nobody could find them. The last person to open each one was you.', 'No Sítio-31, a equipe de pesquisa avisou que arquivos tinham sumido do sistema. Todos continuavam no lugar, e ninguém conseguia achar. A última pessoa a abrir cada um foi você.') },
  { p: x('You withstand memetic agents.', 'Você resiste a agentes meméticos.'), e: x('A memetic agent is an image or a text made to act on the mind of whoever sees it. One was used against you, and it did not hold you.', 'Um agente memético é uma imagem ou um texto feito para agir na mente de quem vê. Usaram um contra você, e ele não segurou.') },
  { p: x('You are inside Site-31 and do not leave.', 'Você está dentro do Sítio-31 e não sai de lá.'), e: x('Every sign of you is recent and comes from that Foundation building. So does every attempt to open this file.', 'Todos os sinais de você são recentes e vêm desse prédio da Fundação. Todas as tentativas de abrir esta ficha também.') },
  { p: x('You are Dr. Mackey, a researcher everyone forgot, or what came out of that research.', 'Você é Dr. Mackey, alguém da pesquisa que todos esqueceram, ou então é o que saiu dessa pesquisa.'), e: x('The next part tells how the name came up.', 'A parte seguinte conta como esse nome apareceu.') },
]
const TRIES: { n: Text; t: Text; r: Text; k?: string }[] = [
  { n: x('Site-31 Sweep', 'Varredura do Sítio-31'), r: x('Failed', 'Falhou'), t: x('The whole building was emptied. A field team called Eta-10, nicknamed See No Evil, went in to look for you and found nobody. You may have used areas of Site-31 that are on no plan. The search for those areas goes on.', 'Esvaziaram o prédio inteiro. Uma equipe de campo, a Eta-10, apelidada de Não Veja o Mal, entrou para procurar você e não achou ninguém. Pode ser que você tenha usado áreas do Sítio-31 que não estão em planta nenhuma. A busca por essas áreas continua.') },
  { n: x('Memetic Incapacitation', 'Paralisia Memética'), r: x('Failed', 'Falhou'), t: x('Files about you were given a memetic agent that paralyses any being that has a body and can think. You opened one and the agent went off. The file stayed open for ten minutes and was then deleted. The building was searched again, and there was no sign of you.', 'Puseram em arquivos sobre você um agente memético que paralisa qualquer ser que tenha corpo e pense. Você abriu um, e o agente disparou. O arquivo ficou aberto por dez minutos e depois foi apagado. Revistaram o prédio de novo, sem sinal de você.') },
  { n: x('Bait the Hook', 'Isca no Anzol'), r: x('Pending', 'Pendente'), k: 'open', t: x('Described in the rules, at the end of this file.', 'Está descrita nas regras, no fim desta ficha.') },
]
const RULES: Text[] = [
  x('Eta-10 stays around Site-31, passing for ordinary researchers.', 'A Eta-10 fica espalhada pelo Sítio-31, fingindo ser gente da pesquisa.'),
  x('This file opens on five computers in the building and nowhere else.', 'Esta ficha abre em cinco computadores do prédio e em nenhum outro lugar.'),
  x('Whoever is going to read it gives notice 72 hours before.', 'Quem vai ler avisa 72 horas antes.'),
  x('If it opens without notice, Eta-10 blocks every way into the room where that computer is.', 'Se ela abrir sem aviso, a Eta-10 bloqueia todas as entradas da sala onde está aquele computador.'),
  x('The room is sealed off and becomes your cell.', 'A sala fica isolada e vira a sua cela.'),
]
/** The four other computers: how wide the covered name is, and the hours. The names are never written, not even in the code. */
const WHO: Record<number, [number, string]> = { 1: [58, '10:45 – 12:00'], 2: [66, '10:30 – 11:30'], 4: [70, '11:00 – 11:45'], 5: [62, '10:00 – 11:30'] }

export const view = () => readPage({
  id: '3393',
  name: x('For Your Eyes Only', 'Somente Para Seus Olhos'),
  hook: x('The Foundation’s file on somebody that everybody forgets. This version only opens for that person, and the one who opened it was you.', 'A ficha da Fundação sobre alguém que todo mundo esquece. Esta versão só abre para essa pessoa, e quem abriu foi você.'),
  author: 'Captain Kirby',
  acs: {
    contain: 'euclid', origin: 'ours',
    why: {
      disrupt: x('So far, signs of this have only been seen inside one Foundation building, Site-31.', 'Até agora, só se viu sinal disto dentro de um prédio da Fundação, o Sítio-31.'),
      risk: x('No injury is recorded. What is found out about this person soon slips out of sight and out of memory, and the same can happen to files.', 'Nenhum ferido foi registrado. O que se descobre sobre essa pessoa logo some da vista e da memória, e o mesmo pode acontecer com arquivos.'),
    },
  },
  ours: x('The sheet drawn as a room, its doors, the people outside, the pass, the drawings and the hours of the computers are SCPVerse creations. The facts are from the file, told in other words, and so is the version “you” wrote. The page only pretends: it knows nothing about you, and nothing was closed. The file does not say how the third attempt ended.', 'A folha desenhada como uma sala, as portas, as pessoas do lado de fora, o crachá, os desenhos e as horas dos computadores são criação do SCPVerse. Os fatos são da ficha, contados com outras palavras, e a versão que “você” escreveu também. A página só faz de conta: ela não sabe nada sobre você, e nada foi fechado. A ficha não diz como terminou a terceira tentativa.'),
  left: [
    x('After the sweep, the Foundation decided that your going unseen is more than an effect on the mind of whoever looks.', 'Depois da varredura, a Fundação concluiu que não verem você é mais do que um efeito na mente de quem olha.'),
    x('Since the memetic agent went off, the file first concludes that such an attack can reach you.', 'Como o agente memético disparou, a ficha primeiro conclui que esse tipo de ataque atinge você.'),
    x('The other three see a different text because of memetic agents placed inside the document itself.', 'As outras três pessoas veem outro texto por causa de agentes meméticos postos dentro do próprio documento.'),
    x('Whoever found out that the missing files were still in place is on the research staff, and the name is blacked out.', 'Quem descobriu que os arquivos sumidos continuavam no lugar é da equipe de pesquisa, e o nome está coberto.'),
  ],
  kin: [
    { id: '2521', name: x('●●|●●●●●|●●|●', '●●|●●●●●|●●|●'), why: x('It also goes after what is written about it. Drawings, it lets through.', 'Também vai atrás do que escrevem sobre ele. Desenho, ele deixa passar.') },
    { id: '3309', name: x('Where We Go When We Fade, Fade Away', 'Para Onde Vamos Quando Sumimos'), why: x('Here, memories vanish. There, the files themselves go blank.', 'Aqui somem as lembranças. Lá, as próprias fichas ficam em branco.') },
    { id: '2439', name: x('[SLOT UNALLOCATED]', '[VAGA NÃO ALOCADA]'), why: x('A file that prisoners hide from the Foundation. Reading it also shuts you in.', 'Uma ficha que os presos escondem da Fundação. Ler também prende.') },
  ],
  next: { id: '055', name: x('[unknown]', '[desconhecido]'), why: x('Another antimeme. It is kept in a room, and whoever sees it forgets what it is.', 'Outro antimeme. Fica guardado numa sala, e quem o vê esquece o que é.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L]).replace(/(Eta-10|(?:Site|Sítio)-31|Dr\. Mackey)/g, '<span class="b-nb">$1</span>')
    const hr = (s: string) => (L === 'en' ? s : s.replace(/:/g, 'h'))
    const gap = (side: 'l' | 'r', last = '') => `<div class="b-door is-${side}${last}" aria-hidden="true"><i class="b-arc"></i><i class="b-leaf"></i>${pair()}</div>`
    const bar = (w: number) => `<i class="b-bar" style="width:${w}px"></i>`
    const strip = `<div class="b-strip" aria-hidden="true"><b>${t(T.st)}</b>${[1, 2, 3, 4, 5].map((n) => { const b = WHO[n]; return `<div${b ? '' : ' class="is-blank"'}><b>${n}</b>${b ? `<i style="width:${b[0]}%"></i><span>${hr(b[1]).replace(' – ', '<br>')}</span>` : `<em>${t(T.no)}</em>`}</div>` }).join('')}</div>`
    return `<div class="b-site">
      <article class="b-room">
        <header class="b-top">${gap('r')}
          <div class="b-say"><p class="b-ok">${t(T.ok)}</p><h1>${t(T.h)}</h1><p class="b-log">${t(T.log)}</p>
            <div class="b-lead"><p>${t(T.a1)}</p><p>${t(T.a2)}</p><p class="b-it">${t(T.a3)}</p></div></div>
          <figure class="b-id">${pass()}<figcaption>${t(T.lv)}</figcaption></figure>
        </header>
        <section class="b-anti">${gap('l')}<h2>${t(T.h1)}</h2><div><p>${t(T.b1)}</p></div>
          <div><p>${t(T.b2)}</p><ul class="b-three"><li>${t(T.w1)}</li><li>${bar(64)}${t(T.w2)}</li><li>${bar(118)}${t(T.w3)}</li></ul></div></section>
        <section class="b-known">${gap('r')}<h2>${t(T.h2)}</h2><p class="b-sure">${t(T.c0)}</p>
          <ol>${KNOWN.map((k) => `<li><div><h3>${t(k.p)}</h3>${k.art ? `<div class="b-marks">${k.art()}</div>` : ''}</div><p><b>${t(T.pr)}</b> ${t(k.e)}</p></li>`).join('')}</ol></section>
        <section class="b-found">${gap('l')}<h2>${t(T.h3)}</h2>
          <div class="b-days"><p><b>${t(T.d12)}</b> ${t(T.m12)}</p><p><b>${t(T.d13)}</b> ${t(T.m13)}</p></div><p class="b-gone">${t(T.m14)}</p></section>
        <section class="b-wrote">${gap('r')}<div><h2>${t(T.h4)}</h2><p>${t(T.e0)}</p></div>
          <blockquote class="b-slip">${[T.s1, T.s2, T.s3, T.s4].map((s) => `<p>${t(s)}</p>`).join('')}</blockquote></section>
        <section class="b-tries">${gap('l')}<h2>${t(T.h5)}</h2>
          ${TRIES.map((r) => `<div class="b-try${r.k ? ` is-${r.k}` : ''}"><h3>${t(r.n)}</h3><b class="b-res">${t(r.r)}</b><p>${t(r.t)}</p></div>`).join('')}<p class="b-read">${t(T.f0)}</p></section>
        <section class="b-rules is-turn">${gap('r')}<h2>${t(T.h6)}</h2><p class="b-sure">${t(T.g0)}</p>
          <ol>${RULES.map((r) => `<li>${t(r)}</li>`).join('')}</ol>${strip}
          <p class="b-why">${t(T.g1)}</p><p class="b-why">${t(T.g2)}</p></section>
        <section class="b-last">${gap('l', ' is-end')}<b class="b-you">${t(T.you)}</b><p>${t(T.op)} <b>${t(T.pend)}</b></p></section>
      </article>
      <div class="b-under"><section class="b-cls">${p.bar}</section><div class="b-next">${p.next}</div>${p.left}
        <footer class="b-small"><p>${p.credit}</p><p>${p.ours}</p><p class="b-li">${p.source}${p.licence}</p></footer></div>
    </div>`
  },
  mount: ({ root, reduced, later, onEnd }) => {
    const all = [...root.querySelectorAll<HTMLElement>('.b-door')], last = all.pop()!
    // a door shuts when it is already above the screen: found shut, never seen moving. In calm mode too, for nothing moves in sight
    const past = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return
      past.unobserve(e.target)
      e.target.classList.add('is-shut')
    }), { rootMargin: '100000px 0px -100% 0px', threshold: 1 }) // the whole door, above the top edge: a jump to the end counts too
    all.forEach((d) => past.observe(d))
    onEnd(() => past.disconnect())
    if (reduced) { last.classList.add('is-shut', 'is-still'); return }
    // only the last one is seen shutting, once, when the end of the room is in sight
    const eye = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return
      eye.disconnect()
      later(500, () => last.classList.add('is-shut'))
      later(1900, () => sfx('trinco', { vol: 0.35 }))
    }, { threshold: 0.9 })
    eye.observe(last)
    onEnd(() => eye.disconnect())
  },
})
