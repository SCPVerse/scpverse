// What a page of ours shows that somebody may want to know before opening it. This is about OUR page, read from its code and
// seen on the screen; what the original article has is in heavy.ts, and the two do not have to match.
//   stop   the visitor is asked first, on a screen with no picture (src/ui/care.ts)
//   line   only a line, on the cover or at the top of a page to read: ordinary death, a little blood, a sad story
//   hush   naming the theme would give the ending away: the screen only says that there is one
// A page that is not here has not been looked at yet, and the photo test complains. {} is a page that was, and has nothing.
import type { Lang } from '../i18n'
import { DATA } from '../scp/all-data'
import { pick } from '../scp/pick'

export type Theme =
  | 'suicide' | 'selfharm' | 'torture' | 'abuse' | 'child' | 'bodies' | 'massacre' | 'horror' | 'genocide' | 'dying' | 'animals' | 'racism' | 'sexual' | 'addiction'
  | 'rats' | 'insects' | 'spiders' | 'heights' | 'closed' | 'deep' | 'needles' | 'dolls' | 'dark' | 'trypophobia' | 'illness'
  | 'flashes' | 'loud' | 'chase'
  | 'manipulation' | 'corpses' | 'trials' | 'mind' | 'death' | 'blood' | 'sad' | 'war' | 'violence'

export interface Care {
  stop?: Theme[]; line?: Theme[]; hush?: true
  /** A second way in, with less of what the notice warns about: the words of its button. The page asks lessOf (src/ui/care-less.ts). */
  less?: Record<Lang, string>
}

const x = (en: string, pt: string): Record<Lang, string> => ({ en, 'pt-BR': pt })
/** Each fits after "This page has" / "Esta página tem". */
export const THEME: Record<Theme, Record<Lang, string>> = {
  suicide: x('suicide', 'suicídio'), selfharm: x('self-harm', 'automutilação'), torture: x('torture', 'tortura'), abuse: x('abuse', 'abuso'), child: x('children who suffer', 'criança que sofre'),
  bodies: x('mutilated bodies', 'corpos mutilados'), massacre: x('many people killed', 'muita gente morta'), horror: x('strong horror', 'terror forte'), genocide: x('genocide', 'genocídio'), dying: x('fear of dying', 'medo de morrer'),
  animals: x('animals that suffer', 'animal que sofre'), racism: x('racism', 'racismo'), sexual: x('sexual themes', 'temas sexuais'), addiction: x('addiction', 'vício'),
  rats: x('rats', 'ratos'), insects: x('insects', 'insetos'), spiders: x('spiders', 'aranhas'), heights: x('heights', 'altura'), closed: x('closed spaces', 'lugar fechado'), deep: x('deep water', 'água funda'), needles: x('needles', 'agulha'), dolls: x('statues and dolls that move', 'estátua ou boneco que se mexe'), dark: x('the dark', 'escuro'),
  trypophobia: x('trypophobia', 'tripofobia'), illness: x('illness', 'doença'),
  flashes: x('flashing light', 'luz que pisca'), loud: x('loud sounds', 'som alto de repente'), chase: x('being chased', 'perseguição'),
  manipulation: x('manipulation', 'manipulação'), corpses: x('dead bodies', 'corpos de mortos'), trials: x('experiments on people', 'experimento em gente'), mind: x('losing one’s mind', 'perder a razão'),
  death: x('death', 'morte'), blood: x('a little blood', 'um pouco de sangue'), sad: x('a sad story', 'história triste'), war: x('war', 'guerra'), violence: x('violence', 'violência'),
}

/** Half a line for a name that many people do not know. The notice writes it under the themes. */
export const MEANS: Partial<Record<Theme, Record<Lang, string>>> = {
  trypophobia: x('Trypophobia: unease at many small holes or bumps packed together.', 'Tripofobia: aflição com muitos furinhos ou bolinhas juntas.'),
}

export const CARES: Record<string, Care> = {
  ...pick(DATA, 'care'),
  '3939': { line: ['violence', 'mind', 'sad'] },
}
