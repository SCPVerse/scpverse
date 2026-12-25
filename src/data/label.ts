// What the site writes where it would write SCP-<number>. The folder 4000 forbids calling the place by any name, number included.
import type { Lang } from '../i18n'

export const labelOf = (id: string, L: Lang): string => (id === '4000' ? (L === 'en' ? 'Folder 4000' : 'Pasta 4000') : `SCP-${id}`)
