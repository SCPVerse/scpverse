// The file that was not in the list. It opens when somebody asks for it. The words were checked against the original on 29/12/2026.
import { box, h3, head, p, same, say, sees, x, type Bit } from './r6820-kit'

const GEN = same('Genevieve'), IT = same('#name#'), DOC = x('Dr ##', 'Dr. ##')
const ORDER = x('#name# must be destroyed as soon as possible.', '#name# deve ser destruído o quanto antes.')
const mute = x('says nothing', 'não diz nada'), blur = x('cannot be understood', 'não dá para entender')

export const three: Bit[] = [
  box('d-third-in',
    head([
      [x('Item', 'Item'), same('#name#'), 'is-n'],
      [x('Clearance', 'Acesso'), same('##')],
      [x('Class', 'Classe'), x('*Perfect*', '*Perfeito*')],
      [x('Status', 'Situação'), x('*Whole*', '*Inteiro*')],
    ]),
    box('f-cols',
      box('', h3(x('Orders', 'Ordens')),
        (L) => `<p class="f-eleven" data-f="68">${Array.from({ length: 11 }, (_, i) => `<span${i ? ' aria-hidden="true"' : ''}>${p('', ORDER)(L).replace(/^<p[^>]*>|<\/p>$/g, '')}</span>`).join(' ')}</p>`,
        p('68', x('Staff may not speak to #name#, *in case it answers*. Whoever tries to *learn the truth* without permission will be taken away by force.', 'Os funcionários não podem falar com #name#, *porque ele pode responder*. Quem tentar *saber a verdade* sem permissão será retirado à força.')),
        p('69 70', x('Because it keeps escaping, is hard to hold and is utterly *disgusting*, #name# must be *tortured*, with acid. The *putrid* are to do their best to keep all the land around it empty, for fifty kilometres.', 'Como vive fugindo, é difícil de prender e é muito *repugnante*, #name# deve ser *torturado* com ácido. Os *podres* farão o possível para manter vazia toda a terra em volta, por cinquenta quilômetros.'))),
      box('',
        h3(x('Description', 'Descrição')),
        p('71', x('#name# is a large creature, vaguely like a reptile, of unknown origin. It notices everything. For a short time it was kept near SCP-079, and the two made complex plans together. #name# seems to understand *what is really going on here*.', '#name# é uma criatura grande, vagamente como um réptil, de origem desconhecida. Repara em tudo. Por pouco tempo ficou perto do SCP-079, e os dois fizeram planos complicados juntos. #name# parece entender *o que está acontecendo aqui de verdade*.')),
        p('70', x('It is as strong and as fast as the *threat* requires. Its body grows and shrinks *as it pleases*, when it eats *reality* or sheds it. Whatever it takes in feeds it, a body or an idea. There is *invariability* in its nostrils: they draw *survival* out of any liquid. It has been seen *purging and purifying* with 87% of that body destroyed or rotten.', 'É forte e rápido na medida da *ameaça*. O corpo cresce e encolhe *como ele quer*, quando come *realidade* ou se livra dela. Tudo o que ele engole o alimenta, corpo ou ideia. Há *invariabilidade* nas narinas dele: elas tiram *sobrevivência* de qualquer líquido. Já foi visto *limpando e purificando* com 87% desse corpo destruído ou podre.')),
        p('70', x('No fewer than seven people may face it. It has tried to escape seventeen times. Six times it did.', 'Só se enfrenta com sete pessoas ou mais. Tentou fugir dezessete vezes. Conseguiu seis.'))))),

  // the photograph is the last thing on the paper. The paper goes out and its three lights stay: they are what she sees
  box('d-dark',
  box('d-photo', '<div class="f-photo"></div>', p('70', x('*Repulsive.* #name# shortly after an escape, still marked by the acid.', '*Repulsivo.* #name# pouco depois de uma fuga, ainda marcado pelo ácido.'), 'f-p f-note')),
  '<div class="f-dots" aria-hidden="true"><div><i></i><i></i><i></i></div></div>',
  box('d-dream',
    box('f-wrap f-log', h3(x('Part of the recording of a *nightmare*', 'Trecho da gravação de um *pesadelo*'), 'f-name'),
      say('72', GEN, x('Now. Why did you kill those farmers?', 'Agora. Por que você matou aqueles fazendeiros?')),
      say('72', IT, x('…', '…'), 0, mute),
      say('73', GEN, x('If you don’t talk, we’ll… wait. Where… am I?', 'Se você não falar, nós vamos… espera. Onde… eu estou?')),
      say('73', IT, x('…', '…'), 0, blur),
      say('73', GEN, x('No, I… I don’t understand.', 'Não, eu… eu não entendo.')),
      say('73', IT, x('…', '…'), 0, blur),
      say('73', GEN, x('You… we got rid of you. We wiped you out again and again, everywhere we could reach.', 'Você… nós apagamos você. Apagamos de novo e de novo, de todo lugar que conseguimos.')),
      say('73', IT, x('…', '…'), 0, mute),
      say('73', GEN, x('What did we do wrong? We were defending ourselves. You have hated us since the day we found you.', 'O que fizemos de errado? A gente estava se defendendo. Você nos odeia desde o dia em que o encontramos.')),
      say('74', IT, x('*You are…*', '*Você é…*')),
      say('74', DOC, x('That microphone only picks up so much! Move it closer!', 'Esse microfone só capta até certo ponto! Ponha mais perto!'), 0, x('to Genevieve', 'para Genevieve')),
      sees('74', x('She holds the microphone nearer. In the dark, three points of light blink back. The *warm smell of hatred* turns her stomach, and she vomits.', 'Ela aproxima o microfone. No escuro, três pontos de luz piscam de volta. O *cheiro morno do ódio* revira o estômago dela, e ela vomita.'))),
    '<div class="f-eyes"></div>',
    box('f-wrap f-log is-end', say('74', IT, x('*You are… disgusting…*', '*Você é… repugnante…*')),
      sees('75', x('Acid begins to rise in the chamber. It is Genevieve’s chamber. The microphone slips from her hand and dissolves. After that there is only her screaming.', 'O ácido começa a subir na câmara. É a câmara de Genevieve. O microfone escapa da mão dela e se desfaz. Depois disso, só se ouvem os gritos dela.'))))),
]
