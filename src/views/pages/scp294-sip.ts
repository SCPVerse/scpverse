// What happens to whoever drinks it (P21). The machine only pours; the guard decides what gets drunk, and the page
// pays for the rest. `sip` reads a cup and says which effect it has; `effects` plays it over the page; `later` is the
// other end of the pipe: the file says it takes the liquid from somewhere, so somebody ends up writing a note.
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
import { plain, type Kind, type Look } from './scp294-list'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Fx = 'guard' | 'wake' | 'warm' | 'cold' | 'fizz' | 'tint' | 'salt' | 'slow' | 'glow' | 'dusk' | 'grey' | 'fear' | 'red' | 'music' | 'light' | 'sleep' | 'mirror' | 'life' | 'hush' | 'forget' | 'rain' | 'burst' | 'float' | 'paper' | 'boil' | 'plain' | 'brain'
interface Told { s: number; say: Text; led?: Text }
export const SIP: Record<Fx, Told> = {
  guard: { s: 0, say: x('A gloved hand came in from the right and took the cup. Two guards watch this machine, and this is what they are for.', 'Uma mão de luva entrou pela direita e levou o copo. Dois guardas vigiam esta máquina, e é para isso que eles servem.'), led: x('CUP SEIZED', 'COPO RETIDO') },
  wake: { s: 14, say: x('You are awake. So is everything else in here.', 'Você acordou. Tudo aqui dentro também.') },
  warm: { s: 14, say: x('It goes down warm, and the tiles go with it.', 'Desce quente, e os azulejos vão junto.') },
  cold: { s: 14, say: x('Your forehead hurts for a second. The break room is catching it too.', 'Doeu a testa por um segundo. A copa está sentindo também.') },
  fizz: { s: 11, say: x('Up the nose. The machine heard that.', 'Subiu pelo nariz. A máquina ouviu.'), led: x('BLESS YOU', 'SAÚDE') },
  tint: { s: 16, say: x('Fresh. For a while you see everything through it.', 'Fresco. Por um tempo, você vê tudo através dele.') },
  salt: { s: 12, say: x('You drank that. All of it. The machine is already offering water.', 'Você bebeu isso. Tudo. A máquina já está oferecendo água.') },
  slow: { s: 14, say: x('It takes a while to go down. Everything here takes a while now.', 'Demora para descer. Agora tudo aqui demora.') },
  glow: { s: 14, say: x('It lands gently. The light in here has got better, and nobody touched it.', 'Cai bem. A luz daqui ficou melhor, e ninguém mexeu nela.') },
  dusk: { s: 16, say: x('It is six in the evening, somewhere you used to live.', 'São seis da tarde, num lugar onde você já morou.') },
  grey: { s: 16, say: x('The colours went out for a walk. They know the way back.', 'As cores foram dar uma volta. Elas sabem voltar.') },
  fear: { s: 12, say: x('The room got bigger and the light got smaller. It passes. It is passing.', 'A copa ficou maior e a luz ficou menor. Passa. Já está passando.') },
  red: { s: 11, say: x('Your ears are hot. The machine is not going to argue with you.', 'Suas orelhas esquentaram. A máquina não vai discutir com você.') },
  music: { s: 40, say: x('You feel it more than you hear it. Press the keys of the machine.', 'Você sente mais do que ouve. Aperte as teclas da máquina.'), led: x('PLAY SOMETHING', 'TOQUE ALGUMA COISA') },
  light: { s: 14, say: x('You swallowed it and it is still shining. Keep your mouth closed in the corridor.', 'Você engoliu, e continua aceso. No corredor, fique de boca fechada.') },
  sleep: { s: 9, say: x('You closed your eyes for a moment. The guard put a coat over your shoulders and says it was somebody else.', 'Você fechou os olhos um instante. O guarda pôs um casaco nas suas costas e diz que não foi ele.') },
  mirror: { s: 14, say: x('It went down before you drank it. The display noticed.', 'Desceu antes de você beber. O visor percebeu.') },
  life: { s: 15, say: x('You remember every cup.', 'Você se lembra de todos os copos.') },
  hush: { s: 12, say: x('You drank nothing. It worked: listen.', 'Você bebeu nada. Funcionou: escute.') },
  forget: { s: 10, say: x('You drank something. Nobody can tell you what, starting with you. The counter looks clean.', 'Você bebeu alguma coisa. Ninguém sabe dizer o quê, a começar por você. O balcão parece limpo.'), led: x('HAVE WE MET?', 'EU CONHEÇO VOCÊ?') },
  rain: { s: 14, say: x('Salty. It rains a little, indoors, and then it is lighter than before.', 'Salgado. Chove um pouco, dentro da copa, e depois fica mais leve do que antes.') },
  burst: { s: 8, say: x('You moved the cup. Water at 200 °C does not wait: all of it became steam at once. The guard had already pulled you back by the collar.', 'Você mexeu no copo. Água a 200 °C não espera: virou vapor toda de uma vez. O guarda já tinha puxado você pela gola.') },
  float: { s: 13, say: x('For a moment down was somewhere else. The cups came back to the counter by themselves.', 'Por um momento, o chão ficou em outro lugar. Os copos voltaram sozinhos para o balcão.') },
  paper: { s: 0, say: x('There is nothing in it for you. The drink is the drawing, and it is for somebody who lives on paper.', 'Aí dentro não tem nada para você. A bebida é o desenho, e é para alguém que mora no papel.') },
  boil: { s: 8, say: x('The machine pushed the cup aside to make room for the next one. Water at 200 °C does not take a push: it became steam all at once, two metres around. Nobody had touched it. That was the idea.', 'A máquina empurrou o copo para dar lugar ao próximo. Água a 200 °C não aguenta empurrão: virou vapor toda de uma vez, dois metros em volta. Ninguém tinha encostado nele. Ainda bem.') },
  plain: { s: 0, say: x('Exactly what it says on the display. You feel fine.', 'Exatamente o que estava no visor. Você está bem.') },
  brain: { s: 13, say: x('For thirteen seconds you know how this machine works. You should have written it down.', 'Por treze segundos, você sabe como esta máquina funciona. Era para ter anotado.') },
}
/** Why the guard took it: each sort of cup gets its own sentence. */
export const TOOK: Partial<Record<Kind, Text>> = {
  booze: x('The guard took the cup and poured it down the sink without looking at it. “On duty.” Yours or theirs, it was not clear.', 'O guarda levou o copo e virou na pia sem olhar. “Em serviço.” Seu ou dele, não ficou claro.'),
  metal: x('Your hand got as far as the heat. A thick glove took the cup out by the bottom, and the paper was cold.', 'Sua mão chegou até o calor. Uma luva grossa tirou o copo por baixo, e o papel estava frio.'),
  body: x('The guard took the cup, put a lid on it and stuck a label on the lid. The label has a question mark.', 'O guarda levou o copo, pôs uma tampa e colou uma etiqueta na tampa. Na etiqueta tem um ponto de interrogação.'),
}
/** Which effect a cup has. Unknown words always give the same one, so asking twice proves something. */
export function sip(q: string, k: Kind, look: Look): Fx {
  const p = plain(q)
  const is = (r: RegExp) => r.test(p)
  if (is(/surpr|qualquer coisa|anything|tanto faz|whatever/) && k === 'danger') return 'burst'
  if (is(/amnes|forget|esquec|lethe|\b055\b|segredo|secret|redacted|expung|expurg|tarja|censur|censor|classified|confidential|confidencia|sigilos/)) return 'forget'
  if (k === 'danger' || k === 'metal' || k === 'booze') return 'guard'
  if (is(/tear|lagrima|choro|crying/) && k === 'body') return 'rain'
  if (k === 'body' || look === 'glow' && k !== 'impossible' && k !== 'feeling') return 'guard'
  if (is(/nitrog|oxygen|oxigen|heli|hidrog|hydrog|argon|neon|metan|methan|co2|\bar\b|\bair\b/)) return 'guard'
  if (is(/cassy|\b085\b/)) return 'paper'
  if (is(/music|musica|song|cancao|samba|funk|pagode|jazz|rock|forro|sertanejo|bossa|carnaval|festa|party/)) return 'music'
  if (is(/my life|minha vida|minha historia|historia da minha|my life story|memor|lembranc/)) return 'life'
  if (is(/dark matter|materia escura|dark energy|energia escura/)) return 'float'
  if (is(/nothing|\bnada\b|empty|vazio|\bvoid\b|silen|\bescur|\bdark(ness)?$/)) return 'hush'
  if (is(/ghost|fantasma|ectoplas|assombra|poltergeist|espirito|spirit|alma penada/)) return 'float'
  if (is(/hangover|ressaca|\bdor\b|pain|fever|febre|enxaqueca|migraine|headache/)) return 'grey'
  if (is(/dream|sonho|sleep|sono|nightmare|pesadelo|camomil|chamomile|valerian/)) return 'sleep'
  if (is(/\btime\b|\btempo\b|yesterday|ontem|tomorrow|amanha|future|futuro|\bpast\b|passado|deja vu/)) return 'mirror'
  if (is(/knowledge|conheciment|sabedoria|wisdom|intell?ig|answer|resposta|ideia|idea|matematica|math|\b294\b|maquina|machine|codigo|\bcode\b(?! red)|\bbug\b|software|python|linux|chatgpt|claude|gemini|copilot|chatbot|artificial/)) return 'brain'
  if (is(/moonlight|\blua\b|luar|sunlight|\bsol\b|sunshine|\blight\b|\bluz\b|rainbow|arco iris|eletric|electric|lightning|raio|\bstars?\b|estrela|aurora|\bfire\b|fogo|galax|galaxia|milky way|via lactea|nebul|supernova/)) return 'light'
  if (k === 'feeling') return is(/saudade|longing|nostalg|homesick|infancia|childhood|falta/) ? 'dusk' : is(/sad|trist|depress|lonel|solid|grief|luto|melanc|decep|disapp|arrep|regret|culpa|guilt|vergonha|shame|tedio|boredom/) ? 'grey' : is(/fear|medo|terror|panic|anx|ansied|stress|estress|preocup|pavor|horror/) ? 'fear' : is(/anger|raiva|\bhate\b|odio|\brage\b|furia|vinga|revenge|inveja|envy|ciume|jealous|ranco/) ? 'red' : is(/preguica|laziness|calm|peace|\bpaz\b|sosseg|tranquil|rest|descanso|patien|pacienc|focus|foco|disciplin|concentra/) ? 'slow' : 'glow'
  if (is(/monday|segunda|reuniao|meeting|boleto|imposto|\btax|burocra|bureau|prazo|deadline|transito|traffic|\bfila\b|trabalho|\bwork\b|relatorio|report/)) return 'grey'
  if (is(/coffee|cafe|cofee|cfae|espresso|expresso|\bmate\b|chimarrao|energ|red ?bull|monster|cafein|caffein|cappu|capuc|latte|mocha|pingado|terere|ristretto|cold brew/)) return 'wake'
  if (is(/salt|salgad|do mar|sea|ocean|oceano|\bmar\b|shoyu|soja|soy|salmoura|brine/) && !is(/leite|milk/)) return 'salt'
  if (is(/jello|jell o|jelly|gelatin|sagu|chimia|honey|\bmel\b|syrup|melad|caramel|doce|dulce|condens|brigadeiro|nutella|geleia|\bjam\b|calda|ganache|chocolate derretido|melted|marshmallow/)) return 'slow'
  if (k !== 'fizz' && is(/petricho?r|terra molhada|\brain|chuva|\bdew\b|orvalho|storm|tempest/)) return 'rain'
  if (k === 'food') return look === 'hot' ? 'warm' : 'salt'
  if (k === 'fizz' || look === 'fizz') return 'fizz'
  if (k === 'cold') return look === 'still' && is(/^(water|agua|h2o)|mineral|torneira|potavel|tap water/) ? 'plain' : 'cold'
  if (k === 'hot') return look === 'cold' ? 'cold' : 'warm'
  if (k === 'fruit') return 'tint'
  let h = 7
  for (const c of p) h = (h * 31 + c.charCodeAt(0)) % 9973
  return (['float', 'tint', 'mirror', 'light'] as Fx[])[h % 4]
}

// ---- later: somebody else was going to drink that
export interface Note { id: string; /** Shown after this many more cups, or after the time, whichever comes first. */ cups: number; min: number; t: Text }
const LATER: [RegExp, Note][] = [
  [/\bjoe\b/, { id: 'joe', cups: 3, min: 40, t: x('Joseph is out of the infirmary. He is well. He asks everybody to stop ordering this.', 'O Joseph saiu da enfermaria. Está bem. Ele pede que todo mundo pare de pedir isso.') }],
  [/meu sangue|my blood|sangue humano|human blood|your blood/, { id: 'blood', cups: 2, min: 20, t: x('Infirmary: your test came back normal. You are one cup short. Sit down for a while.', 'Enfermaria: seu exame deu normal. Está faltando um copo. Fique um pouco sentado.') }],
  [/\b075\b/, { id: '075', cups: 1, min: 5, t: x('Report 075-07: it breached containment at the exact time of an order on this machine. Whoever ordered, please do not order again.', 'Relatório 075-07: houve quebra de contenção na hora exata de um pedido nesta máquina. Quem pediu, por favor, não peça de novo.') }],
  [/leucemia|leuk/, { id: 'd151839', cups: 3, min: 30, t: x('Infirmary: D-151839 was well for fifteen days. Today the blood test is what it was before. We thought you should know.', 'Enfermaria: o D-151839 passou quinze dias bem. Hoje o exame de sangue voltou a ser o que era. Achamos que você ia querer saber.') }],
  [/met rx|metrx|garam masala|composto do lab|mistura do lab/, { id: 'mix', cups: 2, min: 25, t: x('Laboratory: the jar was sealed, locked in and 25 metres from the machine. It is one cup short. The seal is whole.', 'Laboratório: o pote estava lacrado, trancado e a 25 metros da máquina. Falta um copo. O lacre está inteiro.') }],
  [/\b(ouro|gold)\b/, { id: 'gold', cups: 3, min: 60, t: x('Audit: six kilos missing from the vault. The door was not opened. The bars are all there, only thinner.', 'Auditoria: faltam seis quilos no cofre. A porta não foi aberta. As barras estão todas lá, só que mais finas.') }],
  [/coffee|cafe|espresso|expresso/, { id: 'coffee', cups: 2, min: 30, t: x('Who emptied my thermos? I had just made it. It was closed, and it was in my hand. (3rd floor)', 'Quem esvaziou a minha garrafa térmica? Eu tinha acabado de passar o café. Ela estava fechada e na minha mão. (3º andar)') }],
  [/sangue de cristo|blood of christ|agua benta|holy water|sangue de jesus/, { id: 'chapel', cups: 2, min: 45, t: x('From the chapel: we are missing a little of something. We are not angry. We would just like to know.', 'Da capela: está faltando um pouquinho de uma coisa. Ninguém ficou bravo. A gente só queria saber.') }],
  [/\b999\b|slime|gosma|geleca/, { id: '999', cups: 2, min: 20, t: x('SCP-999 is fine. It lost a cup of itself, thought it was a game and wants to know when it is its turn.', 'O SCP-999 está ótimo. Perdeu um copo dele mesmo, achou que era brincadeira e quer saber quando é a vez dele.') }],
  [/nitrog/, { id: 'n2', cups: 3, min: 40, t: x('Laboratory 4: the tank lost pressure for one second. It is sealed. I will go on saying that it is sealed.', 'Laboratório 4: o tanque perdeu pressão por um segundo. Ele é lacrado. Vou continuar dizendo que ele é lacrado.') }],
  [/wiper|limpador|antifreeze|anticongel|arrefec|coolant|brake|freio|gasolin|petrol/, { id: 'car', cups: 2, min: 30, t: x('To the owner of the grey car: it is not leaking. It is the coffee machine again.', 'Ao dono do carro cinza: não é vazamento. É a máquina de café de novo.') }],
  [/\b(coca|cola|coke|guarana|refri\w*|soda|fanta|sprite|tubaina)\b/, { id: 'soda', cups: 3, min: 50, t: x('The snack machine downstairs sold me a sealed bottle with nothing in it. Second time this week.', 'A máquina de lanche lá de baixo me vendeu uma garrafa lacrada sem nada dentro. Segunda vez na semana.') }],
  [/\b(laranja|orange|limao|limonada|lemon|lemonade|maca|apple|uva|grape|coco|coconut|manga|mango)\b/, { id: 'fruit', cups: 3, min: 45, t: x('From the cafeteria: today’s fruit is hollow. The peel is perfect. Please do not blame the cook.', 'Do refeitório: a fruta de hoje está oca. A casca está perfeita. Não reclamem com o cozinheiro.') }],
  [/leite|milk/, { id: 'milk', cups: 3, min: 60, t: x('A farmer rang the front desk and hung up without knowing how to put it.', 'Um fazendeiro ligou para a portaria e desligou sem saber como explicar.') }],
  [/sopa|soup|caldo|canja|feijao|ramen/, { id: 'soup', cups: 2, min: 30, t: x('I made soup for twelve. It was twelve. I counted. (Kitchen)', 'Fiz sopa para doze. Eram doze. Eu contei. (Cozinha)') }],
  [/minha vida|my life/, { id: 'life', cups: 3, min: 60, t: x('An envelope arrived for you: 538 pages, typed. The last one is still blank.', 'Chegou um envelope para você: 538 páginas, datilografadas. A última ainda está em branco.') }],
  [/\b(amor|love)\b/, { id: 'love', cups: 2, min: 30, t: x('To whom it may concern: accounting has been sighing since this morning. All of accounting.', 'A quem interessar: a contabilidade está suspirando desde cedo. A contabilidade inteira.') }],
  [/tinta|paint|\bink\b|nanquim/, { id: 'ink', cups: 2, min: 30, t: x('Every pen on this floor died in the same minute. This was written in pencil.', 'Todas as canetas deste andar acabaram no mesmo minuto. Este bilhete está a lápis.') }],
]
export const later = (q: string) => LATER.find(([r]) => r.test(plain(q)))?.[1] ?? null
export const noteOf = (id: string) => LATER.find(([, n]) => n.id === id)?.[1] ?? null

// ---- over the page
type Paint = (g: CanvasRenderingContext2D, w: number, h: number, t: number, k: number, c: string) => void
const rnd = (i: number) => Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1
const puff = (g: CanvasRenderingContext2D, px: number, py: number, r: number, c: string, a: number) => {
  if (a <= 0.002 || r <= 0) return
  const q = g.createRadialGradient(px, py, 0, px, py, r)
  q.addColorStop(0, c)
  q.addColorStop(1, 'rgb(255 255 255 / 0)')
  g.globalAlpha = Math.min(1, a)
  g.fillStyle = q
  g.fillRect(px - r, py - r, r * 2, r * 2)
  g.globalAlpha = 1
}
/** Frost: ferns that grow in from the frame, always the same ones. */
const frost: Paint = (g, w, h, _t, k) => {
  g.strokeStyle = '#eefaff'
  g.lineCap = 'round'
  const n = Math.round((w + h) / 34)
  for (let i = 0; i < n; i++) {
    const side = i % 4
    const u = rnd(i + 3)
    const px = side === 0 ? u * w : side === 1 ? w : side === 2 ? u * w : 0
    const py = side === 0 ? 0 : side === 1 ? u * h : side === 2 ? h : u * h
    const a = [Math.PI / 2, Math.PI, -Math.PI / 2, 0][side] + (rnd(i + 9) - 0.5) * 1.3
    const corner = 1 + Math.abs(u - 0.5) * 1.6
    const len = (40 + rnd(i + 5) * 90) * corner * k * Math.min(1, w / 900 + 0.35)
    g.globalAlpha = 0.72 * k
    g.lineWidth = 2.4
    g.beginPath()
    g.moveTo(px, py)
    g.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len)
    g.stroke()
    g.lineWidth = 1.3
    g.beginPath()
    for (let j = 1; j < 9; j++) {
      const f = j / 9
      const bx = px + Math.cos(a) * len * f
      const by = py + Math.sin(a) * len * f
      const bl = len * 0.34 * (1 - f)
      for (const z of [-1, 1]) {
        g.moveTo(bx, by)
        g.lineTo(bx + Math.cos(a + z * 1.05) * bl, by + Math.sin(a + z * 1.05) * bl)
      }
    }
    g.stroke()
  }
  g.globalAlpha = 1
  for (const [cx, cy] of [[0, 0], [w, 0], [0, h], [w, h]]) puff(g, cx, cy, Math.min(w, h) * 0.5, '#ffffff', 0.4 * k)
}
const steam = (thick: number): Paint => (g, w, h, t, k) => {
  for (let i = 0; i < 26; i++) {
    const f = (t * (0.05 + rnd(i) * 0.05) + rnd(i + 40)) % 1
    puff(g, w * rnd(i + 11) + Math.sin(t * 0.5 + i) * 30, h * (1.08 - f * 1.1), 90 + f * 190, '#ffffff', thick * k * Math.sin(f * Math.PI))
  }
}
const bubbles: Paint = (g, w, h, t, k) => {
  for (let i = 0; i < 70; i++) {
    const sp = 0.09 + rnd(i) * 0.16
    const f = (t * sp + rnd(i + 70)) % 1
    const r = 4 + rnd(i + 5) * 15
    const px = w * rnd(i + 21) + Math.sin(t * 2 + i) * 9
    const py = h * (1.05 - f * 1.15)
    g.globalAlpha = 0.6 * k
    g.strokeStyle = '#ffffff'
    g.lineWidth = 2
    g.beginPath()
    g.arc(px, py, r, 0, 7)
    g.stroke()
    g.fillStyle = '#ffffff'
    g.beginPath()
    g.arc(px - r * 0.35, py - r * 0.35, r * 0.18, 0, 7)
    g.fill()
  }
  g.globalAlpha = 1
}
const rain: Paint = (g, w, h, t, k) => {
  g.strokeStyle = '#dff2f6'
  g.lineWidth = 1.6
  g.globalAlpha = 0.5 * k
  g.beginPath()
  for (let i = 0; i < 110; i++) {
    const f = (t * (0.5 + rnd(i) * 0.4) + rnd(i + 9)) % 1
    const px = w * rnd(i + 31)
    const py = h * (f * 1.15 - 0.1)
    g.moveTo(px, py)
    g.lineTo(px - 2, py + 20)
  }
  g.stroke()
  g.globalAlpha = 1
}
const wash = (c: string, a: number, edge = false): Paint => (g, w, h, _t, k) => {
  const q = g.createRadialGradient(w / 2, h * 0.46, edge ? Math.min(w, h) * 0.24 : 0, w / 2, h * 0.46, Math.hypot(w, h) * 0.58)
  q.addColorStop(0, edge ? 'rgb(0 0 0 / 0)' : c)
  q.addColorStop(1, edge ? c : 'rgb(0 0 0 / 0)')
  g.globalAlpha = a * k
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  g.globalAlpha = 1
}
const light: Paint = (g, w, h, t, k, c) => {
  g.globalCompositeOperation = 'soft-light'
  for (let i = 0; i < 7; i++) puff(g, w * (0.1 + 0.8 * rnd(i + 4)) + Math.sin(t * 0.3 + i * 2) * 60, h * 0.1 + rnd(i) * h * 0.35, 260, i % 2 ? '#fffbe6' : c, 0.9 * k)
  g.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 40; i++) puff(g, w * rnd(i + 60) + Math.sin(t * 0.4 + i) * 24, h * ((rnd(i + 2) + t * 0.012 * (1 + rnd(i))) % 1), 5 + rnd(i) * 7, '#fff7cf', k * (0.45 + 0.4 * Math.sin(t * 1.4 + i)))
}
const lids: Paint = (g, w, h, t, k) => {
  // eyes that close twice and then give up for a while
  const shut = Math.min(1, k * 1.15) * (t < 2 ? 0.55 + 0.45 * Math.cos(t * 3) ** 2 : 1)
  g.fillStyle = '#0b0608'
  g.globalAlpha = 0.95
  const d = h * 0.62 * shut
  g.beginPath()
  g.moveTo(0, 0)
  g.lineTo(0, d - h * 0.14)
  g.quadraticCurveTo(w / 2, d + h * 0.12, w, d - h * 0.14)
  g.lineTo(w, 0)
  g.moveTo(0, h)
  g.lineTo(0, h - d + h * 0.14)
  g.quadraticCurveTo(w / 2, h - d - h * 0.12, w, h - d + h * 0.14)
  g.lineTo(w, h)
  g.fill()
  g.globalAlpha = 1
}
const notes: Paint = (g, w, h, t, k, c) => {
  g.fillStyle = c
  for (let i = 0; i < 16; i++) {
    const f = (t * 0.09 + rnd(i + 2)) % 1
    const px = w * rnd(i + 17) + Math.sin(t * 1.6 + i) * 26
    const py = h * (1.05 - f * 1.15)
    const z = 0.8 + rnd(i) * 0.9
    g.save()
    g.translate(px, py)
    g.scale(z, z)
    g.rotate(Math.sin(t * 1.6 + i) * 0.2)
    g.globalAlpha = 0.72 * k * Math.sin(f * Math.PI)
    g.beginPath()
    g.ellipse(0, 0, 9, 6.5, -0.4, 0, 7)
    g.fill()
    g.fillRect(6, -34, 3, 33)
    g.beginPath()
    g.moveTo(8, -34)
    g.quadraticCurveTo(22, -26, 17, -10)
    g.quadraticCurveTo(18, -22, 8, -24)
    g.fill()
    g.restore()
  }
  g.globalAlpha = 1
}
const PAINT: Partial<Record<Fx, Paint>> = {
  warm: (g, w, h, t, k, c) => (wash('#ff9a3c', 0.34)(g, w, h, t, k, c), steam(0.16)(g, w, h, t, k, c)),
  cold: frost, fizz: bubbles, rain, light, sleep: lids, music: notes, burst: (g, w, h, t, k, c) => steam(0.95)(g, w, h, t * 2.4, k, c), boil: (g, w, h, t, k, c) => steam(0.95)(g, w, h, t * 2.4, k, c),
  glow: (g, w, h, t, k, c) => (wash(c, 0.4)(g, w, h, t, k, c), light(g, w, h, t, k * 0.6, c)),
  dusk: (g, w, h, t, k, c) => (wash('#e0702a', 0.42)(g, w, h, t, k, c), wash('#22153f', 0.5, true)(g, w, h, t, k, c)),
  fear: wash('#050308', 0.82, true), red: wash('#a3120c', 0.8, true), hush: wash('#0c2a2b', 0.6, true), slow: wash('#7a4208', 0.45, true),
}
/** Plays one effect at a time over the page, and always puts the page back. */
export function effects(root: HTMLElement, cv: HTMLCanvasElement, reduced: boolean) {
  const g = cv.getContext('2d')!
  let raf = 0
  let end = 0
  let now: Fx | null = null
  const clear = () => {
    cancelAnimationFrame(raf)
    clearTimeout(end)
    if (now) root.classList.remove(`is-${now}`)
    root.style.removeProperty('--sip')
    now = null
    cv.hidden = true
  }
  return {
    clear,
    get now() {
      return now
    },
    play(fx: Fx, color: string, over?: () => void) {
      clear()
      const s = SIP[fx].s
      if (!s) return
      now = fx
      root.style.setProperty('--sip', color)
      root.classList.add(`is-${fx}`)
      const paint = PAINT[fx]
      if (paint) {
        cv.hidden = false
        const w = (cv.width = innerWidth)
        const h = (cv.height = innerHeight)
        const from = performance.now()
        const frame = (at: number) => {
          const t = Math.max(0, at - from) / 1000
          const k = Math.min(1, t / (fx === 'burst' || fx === 'boil' ? 0.5 : 1.6)) * Math.min(1, Math.max(0, (s - t) / 2.4))
          g.clearRect(0, 0, w, h)
          paint(g, w, h, t, k * k * (3 - 2 * k), color)
          if (t < s) raf = requestAnimationFrame(frame)
        }
        // calm: the same picture, still
        if (reduced) paint(g, w, h, 1.3, fx === 'sleep' ? 0.5 : 0.8, color)
        else raf = requestAnimationFrame(frame)
      }
      end = window.setTimeout(() => {
        clear()
        over?.()
      }, s * 1000)
    },
  }
}
/** Page 1 of 538. */
export const story = (L: Lang, cups: string[]) => {
  const list = [...cups].reverse()
  const a = list.slice(0, 6)
  return L === 'en' ? `Page 1 of 538. “First I asked for ${a[0]}.${a.slice(1).map((q) => ` Then ${q}.`).join('')} I drank ${list.length > 6 ? 'more than I should' : 'what I could'}.”` : `Página 1 de 538. “Primeiro eu pedi ${a[0]}.${a.slice(1).map((q) => ` Depois, ${q}.`).join('')} Bebi ${list.length > 6 ? 'mais do que devia' : 'o que deu'}.”`
}
