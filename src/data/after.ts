// R16: some files are better after others. AFTER is only what the article itself leans on, checked in it: SCP-055 and SCP-579
// are part of SCP-5000, and a letter found with SCP-2264 begs a poet to burn a play that somebody takes for SCP-701.
// LAST are files that stand by themselves but ask for some patience: nobody should meet them first. They all stay open to
// everybody; only their place on the shelves changes.
import type { Lang } from '../i18n'

export const AFTER: Record<string, { ids: string[]; why: Record<Lang, string> }> = {
  '5000': { ids: ['055', '579'], why: { en: 'both are part of this story', 'pt-BR': 'os dois fazem parte desta história' } },
  '2264': { ids: ['701'], why: { en: 'a letter found here may be about that play', 'pt-BR': 'uma carta achada aqui talvez fale daquela peça' } },
}
const LAST = ['1730', '2718']
export const hard = (id: string): boolean => id in AFTER || LAST.includes(id)
