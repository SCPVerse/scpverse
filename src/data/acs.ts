// The classes of every SCP with a page (Anomaly Classification System), one entry each, in card.ts of its folder. Read by src/ui/acs-of.ts.
//   contain   what the file says, never changed. struck: the class the file crossed out.
//   clear     only when the file says who may read it or know of it.
//   origin    'file': all of it is in the file. 'ours': the file has no disruption or risk. The page never draws ours (the owner's
//             rule since 26/12/2026): it only shows "why". A new line may leave the two values out.
//   why       in our own words, from the file: how far it reaches (disrupt) and what it does to whoever is near (risk). No class
//             name in it, and it must not tell the page’s ending.
// Disruption asks how far the effect goes: dark, one person or nothing; vlam, the few who are near; keneq, a city;
// ekhi, a country or anywhere on Earth; amida, the end of the world, with no way left to stop it.
// Risk asks what happens to whoever is near: warning, usually nothing and sometimes serious; danger, serious harm is
// the usual result; critical, death is.
// A value that the file gives no ground for is left out (SCP-055 and SCP-2317 have no risk; the owner chose the plain sentence of 055).
//   fields    SCP-1296, SCP-1867 and SCP-2602 use labels of their own. The page shows those and nothing of ours: Disruption and
//             Risk belong to a system these files are not in.
import type { AcsEntry } from '../ui/acs-bar'
import { CARD } from '../scp/all-card'
import { pick } from '../scp/pick'

export const ACS: Record<string, AcsEntry> = pick(CARD, 'acs')
