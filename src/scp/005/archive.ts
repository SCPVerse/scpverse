// SCP-005: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'chave abre tudo key opens everything skeleton',
  notes: {
    2: x('I left it on top of my lunch box. The lunch box does not even have a lock, and it opened.', 'Deixei a chave em cima da minha marmita. A marmita nem tem fechadura e abriu.'),
    3: x('A civilian was caught using it to walk into a building with very strict security. The key looks like something from the 1920s. The building was a good deal newer.', 'Um civil foi pego usando a chave para entrar num prédio de segurança muito rígida. A chave parece ser dos anos 1920. O prédio era bem mais novo.'),
  },
}
