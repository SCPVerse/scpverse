// P16: the drawing on the cover of an SCP. One with a folder keeps its own in src/scp/NNN/emblem.ts; the files with the most votes on the
// wiki and no page here are in emblems-loved.ts. Nobody is hurt on a cover, no child is shown, SCP-096 hides its face, and nothing copies
// the old photo of SCP-173. Every drawing is ours, with the pens of src/ui/cover-ink.ts.
import type { Emblems } from '../ui/cover-ink'
import { EMBLEM } from '../scp/all-emblem'
import { LOVED } from './emblems-loved'

export const EMBLEMS: Emblems = { ...LOVED, ...EMBLEM }
