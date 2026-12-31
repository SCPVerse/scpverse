// C5 (29/12/2026): the ink stamp a cover gets once its file was opened. One small drawing for each SCP with a game, in stamp.ts of its folder, of a thing the
// visitor SAW on that page: never the ending, nobody hurt, no words. Every drawing is ours. Only src/ui/stamp.ts reads this file, by import().
//
// The paper is 150 x 150 and the frame takes the edge: keep the drawing between 26 and 124. It is shown at 60 px, so a line is 5 thick,
// a detail 4, and nothing thinner than that is seen. One ink: these helpers (stamp-pens.ts) and no colour.
//   L(path, width)   a line              F(path)          a filled shape       W(path, width)   a line scratched in the ink
//   C(x, y, r, w)    a ring              D(x, y, r)       a filled dot         H(x, y, r)       a hole in the ink
//   G(dx, dy, k, art)  the drawing moved and resized
//   P(path, w)       a shape with paper inside, to cover what is behind        R(x, y, a, b, n, w)  n rays, from a to b away from x,y
import { STAMP } from '../scp/all-stamp'

type Text = [en: string, pt: string]
/** c round · o oval · s square · r soft corners · t ticket · a arch · h eight sides · p postage · w seal */
export type Frame = 'c' | 'o' | 's' | 'r' | 't' | 'a' | 'h' | 'p' | 'w'
export type Stamp = [frame: Frame, name: Text, art: string]

export const STAMPS: Record<string, Stamp> = STAMP
