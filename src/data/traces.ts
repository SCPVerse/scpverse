// M9: what an SCP leaves behind on the rest of the site. One at a time, never over words or
// buttons, never in calm mode, and always with a way to wipe it (the folder has the button).
import { getNote, setNote } from '../store'
import { isCalm } from '../ui/calm'

const HOUR = 3_600_000
/** SCP-106: what it touches keeps rusting for about six hours. */
export const rust = () => setNote('trace.106', Date.now())
export const rusting = () => !isCalm() && Date.now() - getNote('trace.106', 0) < 6 * HOUR
/** SCP-087: after the last descent, two weeks of knocking from the inside of the door. */
export const knock = () => setNote('trace.087', Date.now())
export const knocking = () => !isCalm() && !rusting() && Date.now() - getNote('trace.087', 0) < 14 * 24 * HOUR
/** SCP-529: for a day after her nap she may stroll through the corner of another page. */
export const strolling = () => !isCalm() && !rusting() && !knocking() && Date.now() - getNote('trace.529', 0) < 24 * HOUR
/** SCP-1370: his case was left open. The page writes the hour of it and clears it when he is back; until then, or for
    fourteen hours, he turns up on other pages. He goes before Josie, because pressing him is all it takes to end it. */
export const loose = () => !isCalm() && !rusting() && !knocking() && Date.now() - getNote('1370.open', 0) < 14 * HOUR
/** SCP-871: a day after the visitor's cake was finished, the next one is on some other page, once. The last in line. */
const baked = () => ((c: { st?: string; over?: number }) => c.st === 'done' && !!c.over && Date.now() - c.over >= 24 * HOUR)(getNote('871.cell', {}))
export const straying = () => !isCalm() && !rusting() && !knocking() && !strolling() && !loose() && !getNote('871.stray', false) && baked()
/** SCP-920: for a day after somebody went along with him, he may cross another page, still looking. */
export const wandering = () => !isCalm() && !rusting() && !knocking() && !loose() && Date.now() - getNote('920.walk', 0) < 24 * HOUR
export const anyTrace = () => rusting() || knocking() || loose() || strolling() || wandering()
export const wipe = () => {
  setNote('trace.106', 0)
  setNote('trace.087', 0)
  setNote('trace.529', 0)
  setNote('1370.open', 0)
  setNote('920.walk', 0)
  setNote('1296.order', {})
  if (baked()) setNote('871.stray', true)
}
