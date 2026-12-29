// R15: the words of the Foundation, once. gloss.ts opens them where they stand in a page; /words lists them all, and the search
// finds them. The three at the end are words of the readers, about the wiki itself, and never show up inside a page's text.
import type { Lang } from '../i18n'

type Two = Record<Lang, string>
export interface Word { id: string; name: Two; is: Two; /** How it looks inside a sentence. Without it, the word only lives on its page. */ re?: Record<Lang, RegExp>; /** Other ways to look for it. */ say?: string; /** Said in this language alone. */ only?: Lang; go?: { href: string; t: Two } }
export interface Shelf { h: Two; p: Two; words: Word[] }
const x = (en: string, pt: string): Two => ({ en, 'pt-BR': pt })

export const WORDS: Shelf[] = [
  { h: x('On the door of the cell', 'Na porta da cela'), p: x('The class says how much work it is to keep the thing.', 'A classe diz o trabalho que dá guardar a coisa.'), words: [
    { id: 'safe', name: x('Safe', 'Safe'), re: { en: /\bSafe\b/, 'pt-BR': /\bSafe\b/ }, say: 'seguro classe class', is: x('Class: we know how to keep it, every time. It says nothing about being harmless.', 'Classe: sabemos guardar, sempre dá certo. Não quer dizer que seja inofensivo.') },
    { id: 'euclid', name: x('Euclid', 'Euclid'), re: { en: /\bEuclid\b/, 'pt-BR': /\bEuclid\b/ }, say: 'euclideo classe class', is: x('Class: we do not fully understand it, so it can still surprise us.', 'Classe: não entendemos direito, então ainda pode nos surpreender.') },
    { id: 'keter', name: x('Keter', 'Keter'), re: { en: /\bKeter\b/, 'pt-BR': /\bKeter\b/ }, say: 'classe class', is: x('Class: hard to keep. It gets out, or takes huge effort not to.', 'Classe: difícil de guardar. Escapa, ou dá um trabalho enorme para não escapar.') },
    { id: 'thaumiel', name: x('Thaumiel', 'Thaumiel'), re: { en: /\bThaumiel\b/, 'pt-BR': /\bThaumiel\b/ }, say: 'taumiel classe class', is: x('Class: an anomaly the Foundation uses to contain others.', 'Classe: uma anomalia que a Fundação usa para conter outras.') },
    { id: 'apollyon', name: x('Apollyon', 'Apollyon'), re: { en: /\bApollyon\b/, 'pt-BR': /\bApollyon\b/ }, say: 'apolion classe class', is: x('Class: cannot be contained, and will end badly.', 'Classe: não dá para conter, e vai acabar mal.') },
  ] },
  { h: x('In the corridor', 'No corredor'), p: x('Who works here, and what can go wrong.', 'Quem trabalha aqui, e o que pode dar errado.'), words: [
    { id: 'amnestic', name: x('Amnestic', 'Amnéstico'), re: { en: /\bamnestics?\b/i, 'pt-BR': /\bamnésticos?\b/i }, say: 'esquecer remedio memoria forget', is: x('Drugs that erase chosen memories, so witnesses go home and forget.', 'Remédios que apagam lembranças escolhidas. A testemunha volta para casa e esquece.') },
    { id: 'class-d', name: x('Class-D', 'Classe-D'), re: { en: /\bClass-D( personnel)?\b/i, 'pt-BR': /\bClasse[- ]D\b/i }, say: 'classe d class d presos cobaia prisoner', is: x('People, usually prisoners, whom the Foundation uses in dangerous tests.', 'Pessoas, quase sempre presas, que a Fundação usa em testes perigosos.') },
    { id: 'task-force', name: x('Mobile Task Force (MTF)', 'Força-tarefa móvel (FTM)'), re: { en: /\b(Mobile Task Force|MTF)s?\b/, 'pt-BR': /\b([Ff]orças?-tarefas?( m[óo]ve(l|is))?|FTM)\b/ }, say: 'mtf equipe soldado', is: x('A specialised team sent out when something has to be found or caught.', 'Equipe especializada que sai quando é preciso achar ou capturar alguma coisa.'), go: { href: '/mtf', t: x('Meet the task forces', 'Conhecer as forças-tarefa') } },
    { id: 'group', name: x('Group of Interest', 'Grupo de interesse'), re: { en: /\bGroups? of Interest\b/i, 'pt-BR': /\b[Gg]rupos? de interesse\b/ }, say: 'goi gdi faccao', is: x('Any organisation outside the Foundation that deals in anomalies.', 'Qualquer organização de fora da Fundação que mexe com anomalias.'), go: { href: '/factions', t: x('Knock on their doors', 'Bater na porta deles') } },
    { id: 'o5', name: x('O5', 'O5'), re: { en: /\bO5\b/, 'pt-BR': /\bO5\b/ }, say: 'conselho council chefe boss', is: x('The thirteen people who run the Foundation. Nobody knows their names.', 'As treze pessoas que mandam na Fundação. Ninguém sabe os nomes.') },
    { id: 'cognitohazard', name: x('Cognitohazard', 'Risco cognitivo'), re: { en: /\bcognitohazard\w*/i, 'pt-BR': /\b(risco cognitivo|cognitoperigo\w*)/i }, say: 'cognitohazard cognitoperigo', is: x('Something that harms you when you see it, hear it or understand it.', 'Algo que faz mal quando você vê, ouve ou entende.') },
    { id: 'memetic', name: x('Memetic', 'Memético'), re: { en: /\bmemetic\w*/i, 'pt-BR': /\bmemétic\w*/i }, say: 'meme memetica', is: x('An idea that spreads and changes whoever takes it in.', 'Uma ideia que se espalha e muda quem a recebe.') },
    { id: 'breach', name: x('Containment breach', 'Quebra de contenção'), re: { en: /\bcontainment breach(es)?\b/i, 'pt-BR': /\b(quebra|falha|violação) de contenção\b/i }, say: 'containment breach fuga escapou', is: x('When an anomaly gets out of where it is kept.', 'Quando uma anomalia escapa de onde estava guardada.') },
  ] },
  { h: x('Among readers', 'Na conversa dos leitores'), p: x('Words about the wiki itself. You will not find them in a file.', 'Palavras sobre a própria wiki. Dentro de uma ficha elas não aparecem.'), words: [
    { id: 'canon', name: x('Canon', 'Cânone'), say: 'canone canonico headcanon universo oficial', is: x('A group of stories that share the same world and agree with each other. There are many, and none is the official one.', 'Um grupo de histórias que dividem o mesmo mundo e combinam entre si. Existem vários, e nenhum é o oficial.'), go: { href: '/foundation#stories', t: x('Why the stories contradict each other', 'Por que as histórias se contradizem') } },
    { id: 'tale', name: x('Tale', 'Conto'), say: 'conto historia tale story', is: x('A story set in this world that is not written as a file. It has no number.', 'Uma história passada neste mundo que não é escrita como ficha. Não tem número.'), go: { href: '/trails#tr-hut', t: x('Five long stories to start with', 'Cinco histórias longas para começar') } },
    { id: 'skip', only: 'en', name: x('Skip', 'Skip'), is: x('Slang for an SCP, mostly in conversation: the letters S-C-P said as one word. Files rarely use it.', 'Gíria em inglês para um SCP.') },
  ] },
]
