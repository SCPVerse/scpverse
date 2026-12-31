// SCP-3199: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  care: { stop: ['trypophobia', 'horror'], line: ['death', 'sad'], less: x('Go in with few eggs', 'Entrar com poucos ovos') },
}
