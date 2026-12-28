// C6: the report the intern writes about the first day. He gets one thing wrong about each file and the supervisor corrects
// it in red. What the correction says is what the file says. Used by the page and by the picture of it.
import type { Lang } from '../i18n'
import type { Text } from './alerts'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** For each stop of the three doors: what he wrote, and the note in red. */
export const REPORT: Record<string, [Text, Text]> = {
  '586': [x('The object is a green pie.', 'O objeto é um pano verde.'), x('It is not a green pine.', 'Não é um canto verde.')],
  '504': [x('The tomatoes liked my joke.', 'Os tomates gostaram da minha piada.'), x('We found one stuck in the wall behind you.', 'Achamos um cravado na parede atrás de você.')],
  '1370': [x('The most dangerous robot in the building.', 'O robô mais perigoso do prédio.'), x('It threatened a houseplant. The plant is fine.', 'Ele ameaçou uma planta. A planta passa bem.')],
  '426': [x('I am a toaster.', 'Eu sou uma torradeira.'), x('You are an intern. Stay out of that room.', 'Você é um estagiário. Não entre mais naquela sala.')],
  '2006': [x('He did not scare anybody.', 'Ele não assustou ninguém.'), x('Never write that. He must believe he does.', 'Nunca escreva isso. Ele precisa achar que assusta.')],
  '173': [x('You may blink if you are quick.', 'Pode piscar, se for rápido.'), x('You may not.', 'Não pode.')],
  '096': [x('I looked at his face, just a little.', 'Olhei o rosto dele, só um pouquinho.'), x('You did not. You are still here.', 'Não olhou. Você ainda está aqui.')],
  '049': [x('He is a doctor. I booked an appointment.', 'Ele é médico. Marquei uma consulta.'), x('Cancel it.', 'Desmarque.')],
  '682': [x('The lizard is in a better mood.', 'O lagarto está de bom humor.'), x('It is not. It never is.', 'Não está. Nunca está.')],
  '999': [x('I went there to work.', 'Fui até lá a trabalho.'), x('The cameras show three hours of hugging.', 'As câmeras mostram três horas de abraço.')],
  '348': [x('The soup came from the canteen.', 'A sopa veio do refeitório.'), x('Nobody brought it. The bowl fills itself.', 'Ninguém trouxe. A tigela se enche sozinha.')],
  '2295': [x('An ordinary teddy bear.', 'Um urso de pelúcia comum.'), x('Then who stitched your finger?', 'Então quem costurou o seu dedo?')],
  '085': [x('It is only a drawing.', 'É só um desenho.'), x('She read this. Go and say sorry.', 'Ela leu isto. Vá pedir desculpas.')],
  '1762': [x('The box is empty. I closed it.', 'A caixa está vazia. Fechei.'), x('Open it again. They may come back.', 'Abra de novo. Eles podem voltar.')],
  '4999': [x('Nobody was in the room with the patient.', 'Não havia ninguém no quarto com o paciente.'), x('Somebody was.', 'Havia, sim.')],
}
export const R = {
  org: x('SCP Foundation', 'Fundação SCP'), h: x('Report of the day', 'Relatório do dia'), about: x('About', 'Sobre'), by: x('Written by', 'Escrito por'), intern: x('Intern', 'Estagiário'),
  who: x('Visitor', 'Visitante'), fix: x('In red: the supervisor', 'Em vermelho: o supervisor'), ok: x('Seen. May come back tomorrow.', 'Visto. Pode voltar amanhã.'), src: x('Files from the SCP Wiki, CC BY-SA 3.0', 'Fichas da SCP Wiki, CC BY-SA 3.0'),
}
const esc = (s: string) => s.replace(/[&<>"']/g, (k) => `&#${k.charCodeAt(0)};`)
/** The same sheet as a picture, 1200 wide. `plates` are the class icons, one for each row, drawn at (x, y). */
export function reportSvg(ids: string[], who: string, L: Lang, emblem: string, plateAt: (id: string, x: number, y: number) => string): string {
  const t = (at: number, y: number, s: string, size: number, fill = '#26150f', w = 600, more = '') => `<text x="${at}" y="${y}" font-family="Archivo, sans-serif" font-size="${size}" font-weight="${w}" fill="${fill}" ${more}>${esc(s)}</text>`
  const cut = (s: string, n: number) => s.split(' ').reduce<string[]>((o, w) => ((o[o.length - 1] + w).length > n && o[o.length - 1] ? o.push(w) : (o[o.length - 1] += `${o[o.length - 1] ? ' ' : ''}${w}`), o), [''])
  let y = 400
  const rows = ids.map((id) => {
    const [a, b] = REPORT[id].map((s) => s[L])
    const top = y
    let s = plateAt(id, 150, top + 34) + t(210, top + 20, `SCP-${id}`, 30, '#26150f', 850)
    y += 64
    for (const l of cut(a, 46)) { s += t(210, y, l, 36, '#26150f', 500); y += 44 }
    for (const l of cut(b, 44)) { s += t(210, y, l, 36, '#b3271a', 750, 'font-style="italic"'); y += 44 }
    y += 34
    return s
  }).join('')
  const h = y + 190
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${h}" viewBox="0 0 1200 ${h}"><!--font--><rect width="1200" height="${h}" fill="#1a2142"/><path d="M50 60h1100v${h - 120}H50z" fill="#fffaf0"/>${emblem}${t(215, 150, R.org[L], 34, '#26150f', 800)}<path d="M100 215h1000" stroke="#26150f" stroke-width="4"/>${t(100, 295, R.h[L], 62, '#26150f', 850)}${t(100, 345, `${R.about[L]}: ${who}`, 32)}${t(1100, 345, `${R.by[L]}: ${R.intern[L]}`, 32, '#26150f', 600, 'text-anchor="end"')}${rows}<path d="M100 ${y}h1000" stroke="#26150f" stroke-width="4"/>${t(100, y + 60, R.ok[L], 34, '#b3271a', 750, 'font-style="italic"')}${t(100, y + 108, R.src[L], 24)}${t(1100, y + 100, 'scpverse.com', 44, '#26150f', 850, 'text-anchor="end"')}</svg>`
}
