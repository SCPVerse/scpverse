// SCP-3001: the things on the desk, the title, and the calendar of what goes when.
import type { Text } from '../../ui/scp-page'
import type { Lang } from '../../i18n'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export type Thing = 'photo' | 'ring' | 'mug' | 'comic' | 'badge' | 'cal' | 'note'
export const THINGS: Record<Thing, { name: Text; the: Text; gone: number; art: string }> = {
  photo: {
    name: x('Photograph of Anna', 'Foto da Anna'), the: x('the photograph', 'a foto'), gone: 7,
    art: `<svg viewBox="0 0 200 238"><path d="M0 0h200v238H0z" fill="#fdfaf2"/><path d="M12 12h176v176H12z" fill="#8fb7a1"/><path d="M12 128c40-26 60-6 90-20s50-28 86-14v94H12z" fill="#6d9c86"/>
      <path d="M58 188c-8-40-12-92 6-120 14-22 58-26 76 0 18 28 12 82 6 120z" fill="#17120f"/><path d="M36 188c4-30 24-40 50-42h28c26 2 46 12 50 42z" fill="#f4f1e8"/><path d="M82 142h36v14c-8 12-28 12-36 0z" fill="#dba884"/><path d="M80 148l20 24 20-24 8 6-20 34H92l-20-34z" fill="#3e78ad"/>
      <path d="M70 92c0-32 14-44 31-44s31 12 31 44c0 30-15 54-31 54S70 122 70 92z" fill="#ecc09c"/><path d="M68 98c-2-36 10-58 34-58 26 0 36 24 32 58-4-18-12-30-24-36-8 14-28 18-36 16-4 6-6 12-6 20z" fill="#17120f"/>
      <path d="M79 88q8-5 15-1M108 87q8-4 15 1" stroke="#17120f" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M79 98q8-7 16 0-8 6-16 0zM107 98q8-7 16 0-8 6-16 0z" fill="#fff"/><circle cx="87" cy="98" r="3.7" fill="#2f8f5b"/><circle cx="115" cy="98" r="3.7" fill="#2f8f5b"/><circle cx="87" cy="98" r="1.6" fill="#0d1a12"/><circle cx="115" cy="98" r="1.6" fill="#0d1a12"/>
      <path d="M101 100q-5 12 1 14" stroke="#c98f68" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M89 124q12 10 25-1-12 3-25 1z" fill="#b4513f"/><path d="M12 12h176L12 120z" fill="#fff" opacity=".13"/></svg>`,
  },
  ring: {
    name: x('Wedding ring', 'Aliança'), the: x('the ring', 'a aliança'), gone: 9,
    art: `<svg viewBox="0 0 110 80"><ellipse cx="57" cy="50" rx="44" ry="24" fill="#0b2c48" opacity=".28"/><path d="M10 38C10 22 30 11 55 11s45 11 45 27-20 28-45 28S10 54 10 38zm9-2c0 11 16 20 36 20s36-9 36-20-16-17-36-17-36 6-36 17z" fill="#d9a531" fill-rule="evenodd"/><path d="M12 36c2-13 20-22 43-22s41 9 43 22c-4-10-21-17-43-17s-39 7-43 17z" fill="#fbe6a0"/><path d="M19 38c3 10 18 18 36 18s33-8 36-18" stroke="#8a6212" stroke-width="2.4" fill="none"/></svg>`,
  },
  mug: {
    name: x('Coffee', 'Café'), the: x('the coffee', 'o café'), gone: 1,
    art: `<svg viewBox="0 0 170 140"><ellipse cx="78" cy="80" rx="64" ry="58" fill="#0b2c48" opacity=".24"/><path d="M122 56h20q18 0 18 16t-18 16h-20" fill="none" stroke="#fff" stroke-width="13"/><circle cx="70" cy="70" r="62" fill="#fff"/><circle cx="70" cy="70" r="53" fill="#d9e4ea"/><circle cx="70" cy="70" r="50" fill="#4a2814"/><path d="M34 52c10-20 38-28 56-16" stroke="#8a5a34" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="92" cy="88" r="5" fill="none" stroke="#8a5a34" stroke-width="2.5"/></svg>`,
  },
  comic: {
    name: x('Comic book', 'Gibi'), the: x('the comic', 'o gibi'), gone: 5,
    art: `<svg viewBox="0 0 170 232"><path d="M3 5h167v227H3z" fill="#0b2c48" opacity=".25"/><path d="M0 0h166v226H0z" fill="#ffd23f"/><path d="M83 128 0 70V0h40zM83 128 74 0h50zM83 128l83-104v66zM83 128l83 26v72h-24zM83 128l24 98H50zM83 128 0 212v-70z" fill="#ff9d2e"/>
      <path d="M0 0h166v44H0z" fill="#c8261d"/><text x="83" y="33" text-anchor="middle" font-family="Archivo" font-weight="900" font-size="33" fill="#fff">VOLT</text>
      <path d="M58 92c-22 34-36 74-40 116 26 6 40-10 64-10s42 18 66 8c-8-44-20-82-40-114z" fill="#c8261d"/><path d="M62 98q21-9 42 0l12 44-14 5-5-20v78q-5 6-11 0l-3-46-3 46q-6 6-11 0v-78l-5 20-14-5z" fill="#1f5fae"/><circle cx="83" cy="76" r="20" fill="#e8b48c"/><path d="M62 74q21-10 42 0v7q-10 8-21 0-11 8-21 0z" fill="#17120f"/><path d="M71 77q5-4 9 0-4 4-9 0zM86 77q4-4 9 0-5 4-9 0z" fill="#fff"/><path d="M63 68q4-18 20-17t20 17q-20-12-40 0z" fill="#3a2114"/><path d="m83 106 4 9 10 1-7 6 2 10-9-5-9 5 2-10-7-6 10-1z" fill="#ffd23f"/></svg>`,
  },
  badge: {
    name: x('Site-120 badge', 'Crachá do Site-120'), the: x('the badge', 'o crachá'), gone: 3,
    art: `<svg viewBox="0 0 130 196"><path d="M4 26h126v170H4z" fill="#0b2c48" opacity=".24"/><path d="M52 0h22v34H52z" fill="#b9c4cc"/><path d="M0 22h126v168H0z" fill="#fff"/><path d="M0 22h126v36H0z" fill="#123d66"/><path d="M50 30h26v6H50z" fill="#e8eef2"/><path d="M12 68h102v78H12z" fill="#c5d3dc"/><path d="M28 146c2-20 16-24 35-24s33 4 35 24z" fill="#f4f7f9"/><path d="M52 114h22v14q-11 9-22 0z" fill="#dcb08c"/><path d="M43 96c0-18 9-25 20-25s20 7 20 25-9 31-20 31-20-13-20-31z" fill="#eac6a2"/><path d="M41 96c-2-22 8-31 22-31s25 9 22 31c-3-10-6-15-12-17-8 3-18 3-24 0-4 3-7 8-8 17z" fill="#1b1613"/><circle cx="55" cy="98" r="2.4" fill="#5d6972"/><circle cx="71" cy="98" r="2.4" fill="#5d6972"/><path d="M56 113q7 4 14 0" stroke="#a5694c" stroke-width="2" fill="none"/><path d="M12 156h70v7H12zM12 169h46v6H12z" fill="#7d93a3"/><text x="114" y="179" text-anchor="end" font-family="Archivo" font-weight="800" font-size="24" fill="#123d66">120</text></svg>`,
  },
  cal: {
    name: x('Calendar', 'Calendário'), the: x('the calendar', 'o calendário'), gone: 2,
    art: `<svg viewBox="0 0 150 168"><path d="M5 8h145v160H5z" fill="#0b2c48" opacity=".24"/><path d="M0 0h144v160H0z" fill="#fff"/><path d="M0 0h144v40H0z" fill="#123d66"/><text x="72" y="29" text-anchor="middle" font-family="Archivo" font-weight="700" font-size="23" fill="#fff">JAN 2000</text><text x="72" y="133" text-anchor="middle" font-family="Archivo" font-weight="800" font-size="104" fill="#123d66">2</text><path d="M118 160h26v-26z" fill="#c9d7e1"/></svg>`,
  },
  note: {
    name: x('Notepad', 'Bloquinho'), the: x('the notepad', 'o bloquinho'), gone: 6,
    art: `<svg viewBox="0 0 170 188"><path d="M6 8h164v180H6z" fill="#0b2c48" opacity=".24"/><path d="M0 0h164v180H0z" fill="#fff3b0"/><path d="M0 0h164v22H0z" fill="#e2bb3c"/><path d="M12 62h140M12 92h140M12 122h140M12 152h140" stroke="#c9ad4d" stroke-width="1.5"/></svg><span class="rr-n"></span>`,
  },
}
/** What the notepad says before anybody speaks: ours. */
export const LIST = x('bread\nbatteries\nflowers for Anna', 'pão\npilhas\nflores para a Anna')

/** Real letters last longest: both titles hold the same word. */
export const TITLE: Record<Lang, { lines: string[]; keep: [number, number] }> = { en: { lines: ['Red', 'Reality'], keep: [3, 6] }, 'pt-BR': { lines: ['Realidade', 'Vermelha'], keep: [0, 3] } }

export interface Beat {
  /** Seconds since the start. */
  t: number
  /** Years, months, days on the panel; null when it says nothing. */
  at: [number, number, number] | null
  line: Text
  /** Page colour, and whether the ink is light by now. */
  bg: string
  dark?: boolean
}
export const BEATS: Beat[] = [
  { t: 0, at: [0, 0, 1], bg: '#86c1ea', line: x('This was Robert Scranton’s desk. An accident in the laboratory dropped him in a place with nothing in it. The recorder went along.', 'Esta era a mesa do Robert Scranton. Um acidente no laboratório largou ele num lugar onde não há nada. O gravador foi junto.') },
  { t: 15, at: [0, 0, 11], bg: '#82b9e0', line: x('It took him eleven days to notice a red light. It was already recording.', 'Ele levou onze dias para reparar numa luz vermelha. Ela já estava gravando.') },
  { t: 29, at: [0, 0, 17], bg: '#80b2d5', line: x('He is hungry and thirsty all the time. In here, that does not kill anybody.', 'Ele sente fome e sede o tempo todo. Aqui dentro, isso não mata ninguém.') },
  { t: 43, at: [0, 2, 11], bg: '#80abca', line: x('There is no other light here. He cannot see his own hands. He counts his steps away from the red light, so that he can count them back.', 'Não há outra luz aqui. Ele não enxerga as próprias mãos. Conta os passos quando se afasta da luz vermelha, para poder contar de volta.') },
  { t: 57, at: [0, 2, 24], bg: '#82a6bf', line: x('He did the sums. Whatever is real leaks away here, him included. He has three years, maybe four.', 'Ele fez as contas. O que é real vaza aqui dentro, e ele também. São três anos, talvez quatro.') },
  { t: 71, at: [0, 6, 10], bg: '#86a2b6', line: x('He walked in one direction for two months. There was no wall.', 'Ele andou dois meses numa direção só. Não havia parede.') },
  { t: 85, at: [0, 10, 28], bg: '#17232e', dark: true, line: x('He turned forty. He told the light, since it was the one there.', 'Ele fez quarenta anos. Contou para a luz, que era quem estava lá.') },
  { t: 99, at: [1, 2, 27], bg: '#121b24', dark: true, line: x('The photograph of Anna, his wife, that he had with him faded in his hand. For three hours he said the colour of her hair and of her eyes, so as not to lose that too.', 'A foto da Anna, a esposa dele, que estava com ele, foi sumindo na mão dele. Por três horas ele repetiu a cor do cabelo e dos olhos, para não perder isso também.') },
  { t: 114, at: [2, 7, 28], bg: '#0d141a', dark: true, line: x('From here on there are two months without a single word.', 'Daqui em diante são dois meses sem uma palavra.') },
  { t: 128, at: [4, 6, 18], bg: '#090d11', dark: true, line: x('He and Anna had picked a name in case they had a daughter. He says it to the light.', 'Ele e a Anna tinham escolhido um nome, para o caso de terem uma filha. Ele diz o nome para a luz.') },
  { t: 142, at: [5, 0, 19], bg: '#060809', dark: true, line: x('He asks the light how it manages to hold together.', 'Ele pergunta à luz como ela consegue continuar inteira.') },
  { t: 156, at: null, bg: '#030303', dark: true, line: x('The light went out. For nine months, nothing was recorded.', 'A luz se apagou. Por nove meses, nada foi gravado.') },
  { t: 171, at: [5, 9, 3], bg: '#000000', dark: true, line: x('The light came back on. He had thought it was gone.', 'A luz voltou a acender. Ele achava que ela tinha ido embora.') },
  // he hears the waves before the panel does (note 4 of the article): on tape the hum starts after 5 years, 11 months
  // and 3 days, at 20 pulses a minute, and is at 60 by the 20th day
  { t: 187, at: [5, 11, 9], bg: '#000000', dark: true, line: x('A low hum has got into the recording, in pulses. The edge of this place is coming closer, and it is getting brighter.', 'Um zumbido grave entrou na gravação, em pulsos. A borda deste lugar está chegando perto, e está ficando mais clara.') },
  { t: 204, at: [5, 11, 21], bg: '#000000', dark: true, line: x('', '') },
]
/** The light goes out here; the recorder is found at FOUND. */
export const END = 204
export const FOUND = 210
/** Page parts that are not things: the beat that takes each one. */
export const PARTS: Record<string, number> = { sun: 3, cap: 4, mat: 6, ask: 8, sleep: 9, box: 10, clock: 11, send: 11, num: 12 }

export function stamp(at: [number, number, number], L: Lang): string {
  const w = L === 'en' ? [['year', 'years'], ['month', 'months'], ['day', 'days']] : [['ano', 'anos'], ['mês', 'meses'], ['dia', 'dias']]
  const p = at.map((n, i) => (n ? `${n} ${w[i][n === 1 ? 0 : 1]}` : '')).filter(Boolean)
  return p.length > 1 ? `${p.slice(0, -1).join(', ')} ${L === 'en' ? 'and' : 'e'} ${p[p.length - 1]}` : p[0]
}
