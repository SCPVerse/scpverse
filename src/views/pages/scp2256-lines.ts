// SCP-2256: every word on the page. Facts come from the article by qntm; the woman with the notebooks and her lines are ours.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** What she says, low, often without finishing. Keys are also the names of the recordings: 2256.<key>. */
export const SAY: Record<string, Text> = {
  start: x('Look at the paper, and the animal stays in the corner of your eye. Draw it in one line, bottom to top.', 'Olhe para o papel, que o bicho aparece no canto da vista. Risque ele de baixo para cima.'),
  look: x('Not straight at it. See, it goes… Come back to the paper.', 'Direto, não. Viu, ele some… Volte para o papel.'),
  fits: x('That’s it, loose like that. See the speck on the water? It’s a fishing boat.', 'Isso, solto assim. Está vendo o cisco na água? É um barco de pesca.'),
  more: x('Two more, behind it. One line for each.', 'Vêm mais dois atrás. Um risco para cada.'),
  loose: x('Keep it loose. What you correct, the paper loses.', 'Mais solto. O que você corrige, o papel perde.'),
  lost: x('There. The one you took most care over. Start another.', 'Pronto. Logo o mais caprichado. Comece outro.'),
  words: x('Write it down too. Go over the words you want to keep.', 'Escreva também. Passe a mão nas palavras que você quer guardar.'),
  number: x('Numbers go first. “Tall” has been in my notebook since 1992.', 'Número vai embora primeiro. “Altos” está no meu caderno desde 1992.'),
  legend: x('Here comes the rest. On the island they say these are spirits, and that they keep the sky from touching the sea.', 'Aí vem o resto. Na ilha dizem que são espíritos, e que não deixam o céu encostar no mar.'),
  trip: x('And that they get distracted… That one tripped. Eyes on the paper, give it time.', 'E que se distraem… Aquele tropeçou. Olhos no papel, dê um tempo a ele.'),
  back: x('There. The sky is back where it goes.', 'Pronto. O céu voltou para o lugar.'),
  camera: x('No. The film comes out blank in minutes. And it looks straight at them all the same.', 'Não. O filme fica em branco em minutos. E ela olha direto para eles do mesmo jeito.'),
  lid: x('The cap stays on.', 'A tampa fica.'),
  enough: x('That’s enough. Let them go by.', 'Chega. Deixe eles passarem.'),
  ask: x('Seven. In April last year it was nineteen. And all we did was look, so… Do you want to see one more day?', 'Sete. Em abril do ano passado eram dezenove. E a gente só olhou, então… Quer ver mais um dia?'),
  day1: x('Four. The others may have gone around the island.', 'Quatro. Os outros podem ter dado a volta na ilha.'),
  day2: x('Two.', 'Dois.'),
  day3: x('One. It keeps stopping for…', 'Um. Ele fica parando para esperar os…'),
  day4: x('None today. Good weather, too.', 'Hoje não veio nenhum. E o tempo está bom.'),
  close: x('Thank you. Listen, you can still hear them.', 'Obrigada. Escute, ainda dá para ouvir.'),
  shut: x('Thank you. I’ll lock up the post.', 'Obrigada. Eu tranco o posto.'),
}
/** The leaf of words: what each one is, and whether the paper can hold it. */
export const WORDS: { t: Text; holds: boolean }[] = [
  { t: x('tall', 'altos'), holds: true },
  { t: x('1,000 metres', '1.000 metros'), holds: false },
  { t: x('they walk slowly', 'andam devagar'), holds: true },
  { t: x('4 tonnes', '4 toneladas'), holds: false },
  { t: x('on top of the sea', 'por cima do mar'), holds: true },
]
export const T = {
  h: x('Very Tall Things', 'Coisas muito altas'),
  paper: x('Page of the notebook. Left and right choose the place, Enter draws a line.', 'Folha do caderno. Esquerda e direita escolhem o lugar, Enter risca.'),
  sea: x('The horizon. Hold Space to look straight at it.', 'O horizonte. Segure Espaço para olhar direto.'),
  camera: x('Lift the camera', 'Levantar a câmera'),
  month: x('April 2004', 'abril de 2004'),
  turn: x('Turn the page', 'Virar a folha'),
  write: x('Write: ', 'Escrever: '),
  written: x('Written: ', 'Escrito: '),
  gone: x('Faded from the page: ', 'Sumiu da folha: '),
  close: x('Close the notebook', 'Fechar o caderno'),
  stay: x('One more day', 'Mais um dia'),
  open: x('Open the notebook', 'Abrir o caderno'),
  one: x('Line drawn.', 'Risco feito.'),
  fades: x('The line fades from the page.', 'O risco some da folha.'),
  step: x('a step on the water, far away', 'um passo na água, longe'),
  last: x('a step, almost too far to hear', 'um passo, longe demais'),
  // the end, read in the dark
  end1: x('The last one died near Tokelau, on 30 October 2006.', 'O último morreu perto de Tokelau, em 30 de outubro de 2006.'),
  end2: x('The team never found out whether it was all the watching.', 'A equipe nunca soube se foi de tanto olhar.'),
  end3: x('Your page stays in the notebook. It gets paler every day.', 'A sua folha ficou no caderno. Ela clareia um pouco por dia.'),
  // coming back
  same: x('Your page, from today. The horizon is empty.', 'A sua folha, de hoje. O horizonte está vazio.'),
  one1: x('Your page, one day later. It is already paler.', 'A sua folha, um dia depois. Já está mais clara.'),
  days: x('Your page, {n} days later. It is paler again.', 'A sua folha, {n} dias depois. Clareou mais.'),
  week: x('The drawing has left the paper. What you wrote is still there.', 'O desenho saiu do papel. O que você escreveu continua aí.'),
}
export const HERE = [
  x('Draw what stands on the horizon without looking straight at it. Your eyes follow your hand: over the paper you can see the animals, over the sky they fade.', 'Desenhe o que está de pé no horizonte sem olhar direto. Seus olhos vão para onde a mão está: no papel, você os vê; no céu, eles somem.'),
  x('Draw loose lines. What is corrected too many times leaves the paper, and so do numbers.', 'Risque solto. O que é corrigido vezes demais some do papel, e os números também.'),
  x('With the keyboard: Tab reaches the horizon and the page. On the page, the arrows choose the place and Enter draws. On the horizon, hold Space to look.', 'No teclado: Tab chega ao horizonte e à folha. Na folha, as setas escolhem o lugar e Enter risca. No horizonte, segure Espaço para olhar.'),
]
