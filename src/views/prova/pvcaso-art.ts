// The drawings of the case desk: what is inside the bags (items) and in the photographs. SCPVerse creations.
import { ITEMS } from './pvcaso-art-items'
import { PHOTOS } from './pvcaso-art-photos'

const ART: Record<string, string> = { ...ITEMS, ...PHOTOS }
export const art = (name: string): string => ART[name] ?? ''
