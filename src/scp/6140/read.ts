// SCP-6140 to read: one landscape walked twice. Going down the page the camera goes along it in the dark, with the Foundation's voice; the sun
// comes up at the far end, and it walks back the same way with Dr. Jad-Leshal Prattan, who says what each outline was. The shapes are drawn once
// (art.ts). The words are read in the free sky: each block fades out before the height of whatever is drawn under it, and on a wide
// screen the tall shapes, which stand beside the text, dissolve before they reach its column. No line is read with the drawing over it.
// The dawn is tied to the scroll, with no clock: it cannot jump, it stops when the reader stops, and it is the same in calm mode. In calm mode
// the camera does not slide either: each place fades into the next one.
// Not before the dawn: that the book lied, the name of the country, the seven women, Jad. Left out (part 9 of folhas/6140.md): what the prince
// did, how he died, what the daevas ate. The earl has no name: the family is real.
import './style.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { board, ground, heroes, mothers, mountains, orchard, street } from './art'
import { ALERT, DAWN, DAY, FILE, LEAD, NAME, NIGHT, TITLE, type Block } from './text'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t) }

export const view = () => readPage({
  id: '6140',
  name: x('The True Empire', 'O Verdadeiro Império'),
  hook: x('An empire that existed only in a book has a date to appear on the map.', 'Um império que só existia num livro tem data para aparecer no mapa.'),
  author: 'aismallard & stormbreath',
  acs: {
    clear: 1, contain: 'neutralized', origin: 'ours',
    why: {
      disrupt: x('It changed the map and the memory of the whole world, except for those who were shielded.', 'Mudou o mapa e a memória do mundo inteiro, menos a de quem estava blindado.'),
      risk: x('Nothing strange. For those who live there, the country has always existed.', 'Nada de estranho. Para quem mora lá, o país sempre existiu.'),
    },
  },
  ours: x('The landscape, the monument, the statues, the orchard, the people in the street and the sign are SCPVerse creations, and so is Dr. Jad-Leshal pointing at them. In the file he makes this speech to the Council; the dates, the author’s story and the comparison with the book come from other parts of it, and here he tells them too.', 'A paisagem, o monumento, as estátuas, o pomar, a gente na rua e a placa são criação do SCPVerse, e também o Dr. Jad-Leshal apontando para eles. Na ficha ele faz essa fala ao Conselho; as datas, a história do autor e a comparação com o livro vêm de outras partes dela, e aqui é ele quem conta também.'),
  late: ['next', 'left', 'bar'],
  left: [
    x('The rest of the table of fears: air force, navy, roads, spies, allies and people changed for certain tasks.', 'O resto da tabela do medo: aviação, marinha, estradas, espiões, aliados e gente modificada para certas tarefas.'),
    x('How the theft came to the Foundation’s ears, through a shop that sells strange things to the rich.', 'Como a Fundação soube do roubo, por uma loja que vende coisas estranhas a gente rica.'),
    x('Two Foundation buildings inside the country, whose staff had always known it.', 'Dois prédios da Fundação dentro do país, com funcionários que sempre souberam dele.'),
    x('The title daeva, which is still in use: the head of diplomacy there is the Daeva of Foreign Affairs.', 'O título daeva, que ainda se usa: quem cuida da diplomacia de lá é o Daeva dos Negócios Estrangeiros.'),
  ],
  kin: [
    { id: '140', name: x('An Incomplete Chronicle', 'Um Registro Incompleto'), why: x('The book of this story, while it was still being kept.', 'O livro desta história, quando ainda estava guardado.') },
    { id: '076', name: x('“Able”', '“Abel”'), why: x('In this world, the immortal who was taken for one of the two heroes.', 'Neste mundo, o imortal que tomaram por um dos dois heróis.') },
  ],
  next: { id: '1000', name: x('Bigfoot', 'Pé-grande'), why: x('Another people that lost its place in the world.', 'Outro povo que perdeu o lugar no mundo.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L]).replace(/SCP-\d+|O5-1|\b\d[.,]\d+ (?:million|milhões)\b|\b(?:On )?(?:March|June|September|December) \d+|\b(?:Em )?\d+ de (?:março|junho|setembro|dezembro)\b/g, (m) => `<span class="e-nb">${m}</span>`)
    const block = (b: Block, c: string) => `<section class="e-b ${c}" data-s="${b.s}" data-f="${b.f}">${b.t.map((k) => `<p>${t(k)}</p>`).join('')}${(b.risk ?? []).map(([a, w]) => `<p class="e-risk"><span>${t(a)}</span> <b>${t(w)}</b></p>`).join('')}${b.sign ? `<p class="e-sign">${t(b.sign)}</p>` : ''}</section>`
    const at = (s: number, inner: string) => `<div class="e-at" style="--s:${s}" data-at="${s}">${inner}</div>`
    const name = L === 'en' ? ['Republic', 'of Daevastan'] : ['República', 'do Daevastão']
    return `<div class="e-world">
      <div class="e-sky" aria-hidden="true"><i class="e-stars"></i><i class="e-sun"></i></div>
      <div class="e-flow">
        <section class="e-b is-n is-first" data-s="0" data-f="4"><p class="e-name">${L === 'en' ? 'The True Empire' : 'O Verdadeiro Império'}</p><h1>${t(TITLE)}</h1><p>${t(LEAD)}</p></section>
        ${NIGHT.map((b) => block(b, 'is-n')).join('')}
        <section class="e-b is-n is-alert" data-s="4" data-f="31"><p>${t(ALERT)}</p></section>
        <section class="e-b is-d is-dawn" data-s="4"><h2>${t(DAWN)}</h2></section>
        ${DAY.map((b, i) => block(b, `is-d${i === DAY.length - 1 ? ' is-plea' : ''}`)).join('')}
      </div>
      <div class="e-land" aria-hidden="true">${mountains()}<div class="e-strip">${at(0, board(name))}${at(1, mothers())}${at(2, orchard())}${at(3, heroes())}<div class="e-ground">${ground()}</div>${at(4, street())}</div></div>
    </div>
    <footer class="e-foot"><p class="sr-only">${L === 'en' ? 'On the sign by the road:' : 'Na placa da estrada:'} ${t(NAME)}</p>
      <div class="e-cols"><div><p class="e-file" data-f="32">${t(FILE)}</p>${p.bar}</div><div>${p.next.replace('<b>', `<span class="e-then">${L === 'en' ? 'Next file to read' : 'Próxima ficha para ler'}</span><b>`)}${p.left}</div></div>
      <div class="e-small"><p>${p.credit}</p><p>${p.ours}</p><p class="e-links">${p.licence}${p.source}</p></div></footer>`
  },
  mount({ main, reduced, onEnd }) {
    const world = main.querySelector<HTMLElement>('.e-world')!, blocks = [...main.querySelectorAll<HTMLElement>('.e-b')], places = [...main.querySelectorAll<HTMLElement>('.e-at')]
    const alert = main.querySelector<HTMLElement>('.is-alert')!
    let mid: number[] = [], stop: number[] = [], from = 0, H = 1, line = 0.42, end = 1, asked = 0
    const land = main.querySelector<HTMLElement>('.e-land')!, far = main.querySelector<HTMLElement>('.e-far')!
    // where each block of words is on the page and where each place is drawn: how high, and from where to where inside its own box
    let words: { top: number; bottom: number; left: number; right: number }[] = [], drawn: { top: number; left: number; right: number; beside: boolean; rest: number }[] = [], hills = 0
    const clear = () => {
      const wide = innerWidth > 900, ground = land.getBoundingClientRect().top, W = land.clientWidth
      const at = places.map((e) => ({ x: e.getBoundingClientRect().left, seen: e.style.visibility === 'hidden' ? 0 : clamp(6 * Number(e.style.opacity || 1)) }))
      let edge = 0
      words.forEach((b, i) => {
        const top = b.top - scrollY
        if (top > H || b.bottom - scrollY < 0) return
        // the words end above the mountains, and above any place that stands under them or is about to
        let y = hills
        drawn.forEach((d, k) => {
          if (wide && d.beside) return
          const gap = Math.max(0, at[k].x + d.left - b.right, b.left - at[k].x - d.right)
          y = Math.min(y, hills + (d.top - hills) * at[k].seen * clamp(1 - gap / (W * 0.3)))
        })
        blocks[i].style.setProperty('--fy', `${(ground + y - top).toFixed(1)}px`)
        if (top < ground + y) edge = Math.max(edge, b.right)
      })
      // a tall place walking into the column of words dissolves there, and goes out whole right after the last point where its own words are
      // read (rest), so no slice of it is left beside the text. Until then, at rest, it is as it was
      drawn.forEach((d, k) => {
        const e = places[k], walks = wide && !reduced && d.beside
        if (!reduced) e.style.opacity = walks ? clamp(1 - (-at[k].x - d.rest) / 80).toFixed(3) : ''
        if (!walks || !edge) return void (e.style.maskImage = '')
        const a = edge - at[k].x
        e.style.maskImage = `linear-gradient(90deg, transparent ${a.toFixed(1)}px, #000 ${(a + Math.min(90, Math.max(20, d.left - edge))).toFixed(1)}px)`
      })
    }
    const draw = () => {
      asked = 0
      const y = scrollY + H * line
      let i = mid.findIndex((m) => m > y)
      if (i < 0) i = mid.length
      const a = Math.max(0, i - 1), b = Math.min(mid.length - 1, i)
      const cam = stop[a] + (stop[b] - stop[a]) * (a === b ? 0 : ease((y - mid[a]) / (mid[b] - mid[a])))
      const d = (scrollY - from) / (H * 0.78), set = (k: string, v: number) => world.style.setProperty(k, v.toFixed(4))
      set('--cam', reduced ? 0 : cam)
      set('--low', ease(d / 0.42))
      set('--mid', ease((d - 0.12) / 0.5))
      set('--top', ease((d - 0.42) / 0.58))
      set('--o', ease((d - 0.1) / 0.72))
      // the sun goes on rising while Jad speaks
      set('--sun', clamp(d) * 0.34 + 0.66 * clamp((scrollY - from - H) / (end - from - H)))
      world.classList.toggle('is-day', d > 0.5)
      if (reduced) places.forEach((e) => {
        const v = clamp(1.5 - 2.4 * Math.abs(cam - Number(e.dataset.at)))
        e.style.opacity = v.toFixed(3)
        e.style.visibility = v ? '' : 'hidden'
      })
      else places.forEach((e) => (e.style.visibility = Math.abs(cam - Number(e.dataset.at)) < 1.6 ? '' : 'hidden'))
      clear()
    }
    const ask = () => { asked ||= requestAnimationFrame(draw) }
    const measure = () => {
      H = innerHeight
      // on a narrow screen the places stand under the words, not beside them, so one reads higher up
      line = innerWidth <= 900 ? 0.32 : 0.42
      // the middle of the words, without the empty sky under them
      const box = (e: HTMLElement) => scrollY + (e.firstElementChild!.getBoundingClientRect().top + e.lastElementChild!.getBoundingClientRect().bottom) / 2
      mid = blocks.map(box)
      mid[0] = Math.max(mid[0], H * line)
      stop = blocks.map((e) => Number(e.dataset.s))
      from = box(alert) - H * 0.44
      end = mid[mid.length - 1] - H * line
      const ground = land.getBoundingClientRect().top
      words = blocks.map((e) => {
        const g = document.createRange()
        g.selectNodeContents(e)
        const q = [...g.getClientRects()].filter((r) => r.width > 1)
        return { top: scrollY + e.getBoundingClientRect().top, bottom: scrollY + e.getBoundingClientRect().bottom, left: Math.min(...q.map((r) => r.left)), right: Math.max(...q.map((r) => r.right)) }
      })
      const step = places[1].getBoundingClientRect().left - places[0].getBoundingClientRect().left
      drawn = places.map((e) => {
        const at = Number(e.dataset.at), rest = step * Math.max(0, ...stop.filter((v) => Math.abs(v - at) < 0.5).map((v) => v - at))
        const q = [...e.querySelectorAll('.q')].map((s) => s.getBoundingClientRect()), x = e.getBoundingClientRect().left
        return { top: Math.min(...q.map((r) => r.top)) - ground, left: Math.min(...q.map((r) => r.left)) - x, right: Math.max(...q.map((r) => r.right)) - x, beside: !e.querySelector('.e-street'), rest }
      })
      hills = Math.min(...[...far.querySelectorAll('.q')].map((s) => s.getBoundingClientRect().top)) - ground
      draw()
    }
    const ro = new ResizeObserver(measure)
    ro.observe(main)
    addEventListener('resize', measure)
    addEventListener('scroll', ask, { passive: true })
    world.classList.toggle('is-still', reduced)
    measure()
    onEnd(() => {
      cancelAnimationFrame(asked)
      ro.disconnect()
      removeEventListener('resize', measure)
      removeEventListener('scroll', ask)
    })
  },
})
