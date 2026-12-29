// ============================================================================================
// APOIO E CONTATO: tudo o que o dono preenche fica aqui em cima. As páginas /support e /contact leem daqui.
//
// 1. Só escreva o que é verdade. O que o site custa não entra aqui nem aparece em página nenhuma (dono, 28/12/2026).
// 2. Este arquivo vai para um repositório PÚBLICO e para o navegador de todo mundo. Quem doou sem nome entra
//    com nome: null (nunca escreva o nome num comentário). Quem não quis mostrar o valor entra com valor: null.
// 3. Nada de e-mail pessoal, chave ou senha aqui.
// 4. Datas: 'AAAA-MM-DD'. Valores em reais, com ponto: 39.9
// ============================================================================================
import type { Lang } from '../i18n'
import { donationCode, online, wallOfSupport } from '../online'
import { load, put, session } from '../session'
import type { MedalId } from './support-medals'

export { MEDALS, medalSvg, type Medal, type MedalId } from './support-medals'

export interface Doador {
  /** null = apoio sem nome: a placa mostra [DADOS EXPURGADOS]. */
  nome: string | null
  /** Em reais, só se a pessoa quis mostrar. null = a placa não fala de valor. */
  valor: number | null
  data: string
  medalha: MedalId
}
export interface Links {
  /** Página onde se doa. */
  donate: string | null
  /** O mesmo, todo mês. */
  monthly?: string | null
  /** Endereço do repositório, sem barra no fim: https://github.com/conta/scpverse */
  github: string | null
  /** Convite do servidor. */
  discord: string | null
  /** Endereço que recebe os relatos do formulário (POST em JSON). Enquanto for null, o formulário usa o GitHub ou a cópia do texto. */
  reportUrl: string | null
}

// --------------------------------------------------------------------------- o dono preenche daqui
export const doadores: Doador[] = [
  // { nome: 'Fulano', valor: null, data: '2027-01-15', medalha: 'lamp' },
]

export const links: Links = { donate: null, github: 'https://github.com/SCPVerse/scpverse', discord: null, reportUrl: null }
// --------------------------------------------------------------------------- até aqui

export interface Books { doadores: Doador[]; links: Links; demo: boolean }

/** The plates the server knows, once asked. */
let wall: Doador[] | null = null
/** The page waits a moment for the wall, and opens without it if the server is slow. */
export async function readWall(plates = true): Promise<void> {
  if (!online()) return
  const ask = async () => {
    const [a] = await Promise.all([plates ? wallOfSupport() : null, load()])
    if (a) wall = a.doadores
    // the code goes inside the link, so the medal finds the badge with nobody typing anything
    if (plates && session().open?.support && session().account && !session().account!.code) {
      const code = await donationCode()
      if (code) put({ code })
    }
  }
  await Promise.race([ask(), new Promise((r) => setTimeout(r, 2500))])
}
const withCode = (link?: string | null) => (link && session().account?.code ? `${link}?client_reference_id=${session().account!.code}` : (link ?? null))

/** What the pages show. ?demo=1 (example books) and ?way=send|github|copy (how a report leaves) exist only in development. */
export function books(): Books {
  const real: Books = { doadores: wall ?? doadores, links: { ...links, donate: links.donate ?? withCode(session().open?.support?.once), monthly: withCode(session().open?.support?.monthly), reportUrl: links.reportUrl ?? (session().open?.contact ? '/api/contact' : null) }, demo: false }
  if (!import.meta.env.DEV) return real
  const q = new URLSearchParams(location.search)
  const way = q.get('way')
  if (way) real.links = { ...links, reportUrl: way === 'send' ? '/r28s-report' : null, github: way === 'github' ? 'https://github.com/example/scpverse' : null }
  if (q.get('demo') !== '1') return { ...real, demo: !!way }
  const d = (nome: string | null, valor: number | null, data: string, medalha: MedalId): Doador => ({ nome, valor, data, medalha })
  return {
    demo: true,
    doadores: [
      d('Exemplo Um', 20, '2030-01-04', 'door'), d(null, 50, '2030-01-09', 'lamp'), d('Exemplo com um nome bem comprido', null, '2030-01-15', 'watch'),
      d(null, null, '2030-01-22', 'lamp'), d('Exemplo Cinco', 5, '2030-01-28', 'year'),
    ],
    links: way ? real.links : { donate: 'https://example.com/donate', monthly: 'https://example.com/monthly', github: 'https://example.com/github', discord: 'https://example.com/discord', reportUrl: null },
  }
}

/** '2026-12-24' in words. Read as a plain calendar day: no time zone may move it. */
export const dayText = (iso: string, L: Lang) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(L, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
export const reais = (n: number, L: Lang, currency: 'BRL' | 'USD' = 'BRL') => `${currency === 'USD' && L === 'en' ? 'US' : ''}${n.toLocaleString(L, { style: 'currency', currency })}`
