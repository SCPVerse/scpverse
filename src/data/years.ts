// S32: what happened to the SCP Wiki, year by year. One line each, with where it was checked (2026-12-23).
import type { Text } from '../ui/scp-page'
const W = 'https://scp-wiki.wikidot.com/'
const P = 'https://en.wikipedia.org/wiki/'
const CON = `${W}contest-archive`
const SCP = `${P}SCP_Foundation`
const BOOK = `${P}There_Is_No_Antimemetics_Division`
export interface Mark { t: Text; src: string }
const m = (en: string, pt: string, src: string): Mark => ({ t: { en, 'pt-BR': pt }, src })
export const YEARS: Record<number, Mark[]> = {
  2008: [m('In July the wiki moved to Wikidot, where it still lives.', 'Em julho a wiki se mudou para o Wikidot, onde está até hoje.', `${W}history-of-the-universe-part-one`)],
  2009: [m('The Mass Edit: staff went through every file and threw out the weak ones.', 'A Mass Edit: a equipe revisou todas as fichas e jogou fora as fracas.', `${W}history-of-the-universe-part-two`)],
  2010: [m('A big short-story contest opened in January.', 'Um grande concurso de contos começou em janeiro.', `${W}history-of-the-universe-part-three`)],
  2011: [m('A contest decided who would be SCP-1000. Bigfoot won.', 'Um concurso decidiu quem seria o SCP-1000. Deu Pé-grande.', CON)],
  2012: [m('The game Containment Breach came out in April and brought a crowd to the wiki.', 'O jogo Containment Breach saiu em abril e trouxe uma multidão para a wiki.', SCP)],
  2013: [m('The author of SCP-173 released its text under a free licence.', 'O autor do SCP-173 liberou o texto com licença livre.', SCP)],
  2014: [m('A contest asked for a Foundation gone wrong: the Dystopia Contest.', 'Um concurso pediu uma Fundação que deu errado: o Dystopia Contest.', SCP)],
  2015: [m('qntm began There Is No Antimemetics Division, chapter by chapter, on the wiki.', 'qntm começou There Is No Antimemetics Division na wiki, capítulo por capítulo.', BOOK)],
  2017: [m('An eel won SCP-3000.', 'Uma enguia venceu o SCP-3000.', CON), m('The game SCP: Secret Laboratory came out in December.', 'O jogo SCP: Secret Laboratory saiu em dezembro.', `${P}SCP:_Secret_Laboratory`)],
  2018: [m('SCP-4000 went to a forest that must not be named.', 'O SCP-4000 ficou com uma floresta que não pode ser nomeada.', `${W}scp4000contesthub`)],
  2019: [m('Control, a big game with the wiki in its blood, came out in August.', 'Control, um jogo grande com a wiki no sangue, saiu em agosto.', SCP), m('A man in Russia registered the Foundation’s name and logo as his own.', 'Um homem na Rússia registrou o nome e o logo da Fundação como dele.', SCP)],
  2020: [m('SCP-5000 asked “Why?”.', 'O SCP-5000 perguntou “Por quê?”.', CON), m('The wiki raised money to fight the Russian trademark in court.', 'A wiki juntou dinheiro para brigar na justiça pela marca russa.', SCP), m('The short film SCP: Overlord came out on YouTube.', 'O curta SCP: Overlord saiu no YouTube.', SCP)],
  2021: [m('SCP-6000 took readers to the Wanderers’ Library.', 'O SCP-6000 levou os leitores à Biblioteca dos Errantes.', CON)],
  2022: [m('The famous photo left the SCP-173 page, to follow the site’s licence. The sculpture is Izumi Kato’s.', 'A foto famosa saiu da página do SCP-173, por causa da licença do site. A escultura é de Izumi Kato.', `${P}SCP-173`), m('The Russian trademark was cancelled in October.', 'A marca russa foi cancelada em outubro.', SCP)],
  2023: [m('GoblinCon filled the numbers that had been broken for years.', 'O GoblinCon preencheu os números que estavam quebrados havia anos.', CON)],
  2024: [m('SCP-8000 was won by PlaguePJP.', 'PlaguePJP venceu o SCP-8000.', CON), m('A four-part web series told the story of the Antimemetics Division.', 'Uma websérie em quatro partes contou a história da Divisão de Antimemética.', BOOK)],
  2025: [m('SCP-9000 is The Trench, by J Dune.', 'O SCP-9000 é The Trench, de J Dune.', CON), m('In November, qntm’s book came out through a big publisher, with “the Organization” in place of the Foundation.', 'Em novembro, o livro de qntm saiu por uma grande editora, com “a Organização” no lugar da Fundação.', BOOK)],
  2026: [m('We Need to Talk About Fifty-Five became a short film, out in February.', 'We Need to Talk About Fifty-Five virou curta-metragem, lançado em fevereiro.', BOOK), m('Two feature films are announced for 2027: V/H/S: SCP and one by Neon, still without a title.', 'Dois longas estão anunciados para 2027: V/H/S: SCP e um da Neon, ainda sem título.', SCP)],
}
