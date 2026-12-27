// SCP-426 (S16): the longer you stay with me, the more this site talks about itself as me.
// It lives in memory only, so it ends with the visit. There is always a way to stop it.
import { pageAt } from '../address'
import { getLang } from '../i18n'

/** [order in which it catches, plain, first person] */
const EN: [number, string, string][] = [
  [1, 'Back to the monitor', 'I go back to the monitor'], [1, 'Sound off', 'I am silent'], [1, 'Sound on', 'I am humming'], [1, 'Calm mode', 'I calm down'],
  [2, 'The file, in short', 'Me, in short'], [2, 'What it is', 'What I am'], [2, 'How it is contained', 'How they keep me'], [2, 'Keep in my folder', 'Keep me'], [2, 'In my folder', 'They kept me'],
  [3, 'Next file', 'Where I go next'], [3, 'Linked to this one', 'Someone I know'], [3, 'Picked for your taste', 'My taste'], [3, 'Open file', 'I open'], [3, 'Read the original article', 'Read my original article'], [3, 'Watch the recovered tape', 'Watch the tape I am in'], [3, 'Go to the interview room', 'I taste'],
  [4, 'The Site', 'My house'], [4, 'Files', 'My relatives'], [4, 'Task forces', 'Who carried me'], [4, 'Other groups', 'Who wants me'], [4, 'My folder', 'What I know about you'], [4, 'Credits', 'Who made me'], [4, 'Globe', 'It is me'], [4, 'Flat map', 'I am flat'], [4, 'Signal log', 'What I hear'], [4, 'Tracked facilities', 'Where I live'], [4, 'Monitor status', 'How I feel'], [4, 'Pause rotation', 'I stop spinning'], [4, 'Resume rotation', 'I spin again'],
  [5, 'SCPVERSE', 'TOASTER'], [5, 'Dismiss', 'Leave me alone'],
]
const PT: [number, string, string][] = [
  [1, 'Voltar ao monitor', 'Eu volto ao monitor'], [1, 'Som desligado', 'Estou muda'], [1, 'Som ligado', 'Estou zumbindo'], [1, 'Modo calmo', 'Eu me acalmo'],
  [2, 'A ficha, em resumo', 'Eu, em resumo'], [2, 'O que é', 'O que eu sou'], [2, 'Como é contido', 'Como me guardam'], [2, 'Guardar na minha pasta', 'Me guarde'], [2, 'Na minha pasta', 'Me guardaram'],
  [3, 'Próxima ficha', 'Para onde eu vou'], [3, 'Ligado a este', 'Alguém que eu conheço'], [3, 'Pelo seu gosto', 'Pelo meu gosto'], [3, 'Abrir ficha', 'Eu abro'], [3, 'Ler o artigo original', 'Ler o meu artigo original'], [3, 'Ver a fita recuperada', 'Ver a fita em que eu apareço'], [3, 'Ir à sala de entrevista', 'Eu provo'],
  [4, 'O Sítio', 'Minha casa'], [4, 'Fichas', 'Meus parentes'], [4, 'Forças-tarefa', 'Quem me carregou'], [4, 'Facções', 'Quem me quer'], [4, 'Minha pasta', 'O que eu sei de você'], [4, 'Créditos', 'Quem me fez'], [4, 'Globo', 'Sou eu'], [4, 'Mapa plano', 'Sou plana'], [4, 'Registro de sinais', 'O que eu ouço'], [4, 'Instalações monitoradas', 'Onde eu moro'], [4, 'Estado do monitor', 'Como eu estou'], [4, 'Pausar rotação', 'Eu paro de girar'], [4, 'Retomar rotação', 'Eu volto a girar'],
  [5, 'SCPVERSE', 'TORRADEIRA'], [5, 'Dispensar', 'Me deixe em paz'],
]
let level = 0
let timer = 0
let pill: HTMLElement | null = null
const subs = new Set<(n: number) => void>()
const done = new WeakMap<Text, string>()
const nodes: WeakRef<Text>[] = []

function sweep() {
  const dict = new Map((getLang() === 'en' ? EN : PT).filter(([n]) => n <= level).map(([, a, b]) => [a, b]))
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (w.nextNode()) {
    const n = w.currentNode as Text
    const t = n.data.trim()
    if (t.length < 5 || done.get(n) === n.data) continue
    const to = dict.get(t) ?? (level >= 5 && t === 'SCPVerse' ? dict.get('SCPVERSE') : undefined)
    if (!to) continue
    const old = n.data
    n.data = old.replace(t, to)
    done.set(n, n.data)
    nodes.push(new WeakRef(n))
    old426.set(n, old)
  }
  const away = !pageAt().includes('/scp/426')
  if (level && away && !pill) {
    pill = document.createElement('div')
    pill.className = 'fp-pill'
    const L = getLang()
    pill.innerHTML = `<span>${L === 'en' ? 'I am a toaster.' : 'Eu sou uma torradeira.'}</span><button type="button">${L === 'en' ? 'Make it stop' : 'Parar com isso'}</button>`
    pill.querySelector('button')!.addEventListener('click', cure)
    document.body.append(pill)
  } else if (pill && !away) {
    pill.remove()
    pill = null
  }
}
const old426 = new WeakMap<Text, string>()

export const fpLevel = () => level
export function onLevel(f: (n: number) => void): () => void {
  subs.add(f)
  return () => subs.delete(f)
}
export function raise(to = level + 1): void {
  const n = Math.min(5, to)
  if (n <= level) return
  level = n
  sweep()
  if (!timer) timer = window.setInterval(sweep, 900)
  subs.forEach((f) => f(level))
}
/** The amnestic. */
export function cure(): void {
  level = 0
  clearInterval(timer)
  timer = 0
  nodes.splice(0).forEach((r) => {
    const n = r.deref()
    const o = n && old426.get(n)
    if (n && o !== undefined && done.get(n) === n.data) n.data = o
    if (n) done.delete(n)
  })
  pill?.remove()
  pill = null
  subs.forEach((f) => f(0))
}
