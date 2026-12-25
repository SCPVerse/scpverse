// I1: the catalogue of art brought from the SCP Wiki. One entry per file. The credits page is
// built from this list, so nothing from the wiki can be on the site without its line here.
// Originals: arte-wiki/original/ (byte-identical, not served). Site copies: src/insignias/,
// made by scripts/derive-insignias.mjs. Every site copy is modified, and stays CC BY-SA 3.0.

const raw = import.meta.glob('../insignias/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
export const svgOf = (id: string): string => raw[`../insignias/${id}.svg`] ?? ''

export type InsGroup = 'logo' | 'dept' | 'lus' | 'goi' | 'acsContain' | 'acsEsoteric' | 'acsDisrupt' | 'acsRisk'
export type Basis = 'licenceBox' | 'acsDefault' | 'pageCredit'

export interface Insignia {
  /** Also the gallery file: public/arquivo/<id>.svg */
  id: string
  name: string
  group: InsGroup
  file: string
  page: string
  fileUrl: string
  author: string
  /** Earlier work this file is derived from, credited too. */
  derivedFrom?: { file: string; author: string }
  licence: 'CC BY-SA 3.0'
  /** How the licence and author were confirmed. */
  basis: Basis
  fetched: string
  /** recoloured: the inline site copy (src/insignias) · cleaned: safety cleaning only · none: byte for byte */
  changes: 'recoloured' | 'cleaned' | 'none'
  /** Has a still copy for calm mode (public/arquivo/<id>-still.svg). */
  animated?: boolean
}

const DAY = '2026-12-17'
const ACS_PAGE = 'https://scp-wiki.wikidot.com/component:anomaly-class-bar'
const ICONS = 'https://scp-wiki.wikidot.com/art:foundation-icons'
const GOIS = 'https://scp-wiki.wikidot.com/art:groups-of-interest'
const acs = (id: string, name: string, group: InsGroup, changes: Insignia['changes'] = 'cleaned'): Insignia => ({
  id,
  name,
  group,
  file: `${id}-icon.svg`,
  page: ACS_PAGE,
  fileUrl: `https://scp-wiki.wdfiles.com/local--files/component:anomaly-class-bar/${id}-icon.svg`,
  author: 'Woedenaz',
  licence: 'CC BY-SA 3.0',
  basis: 'acsDefault',
  fetched: DAY,
  changes,
})
const box = (e: Omit<Insignia, 'licence' | 'basis' | 'fetched'>): Insignia => ({ ...e, licence: 'CC BY-SA 3.0', basis: 'licenceBox', fetched: DAY })

const LUS = 'https://scp-pt-br.wikidot.com/instalacoes-seguras'
const lusIns = (kind: 'Site' | 'Area', n: number): Insignia => ({
  id: `${kind.toLowerCase()}-pt${n}`,
  name: `${kind === 'Site' ? 'Sítio' : 'Área'} PT${n}`,
  group: 'lus',
  file: `${kind}-PT${n}.svg`,
  page: LUS,
  fileUrl: n === 20 ? 'https://scp-pt-br.wdfiles.com/local--files/instalacoes-seguras/Site-PT20.svg' : `https://scp-wiki.wdfiles.com/local--files/jerden-insignia/${kind}-PT${n}.svg`,
  author: 'Jerden',
  licence: 'CC BY-SA 3.0',
  basis: 'pageCredit',
  fetched: '2026-12-23',
  changes: 'cleaned',
})

export const insignias: Insignia[] = [
  // Foundation logos (art:foundation-icons)
  box({ id: 'scp-logo', name: 'SCP Logo (SVG)', group: 'logo', file: 'scp-logo.svg', page: ICONS, fileUrl: 'https://o5command-int.wdfiles.com/local--files/tech-team:graphic-templates/scp-logo.svg', author: 'Dr_Grom & anqxyr', derivedFrom: { file: 'logo_250.png', author: 'Far2 & aelanna' }, changes: 'recoloured' }),
  box({ id: 'scp-logo-pt', name: 'Lusophone SCP-PT-BR Logo', group: 'logo', file: 'scp-logo-pt.svg', page: ICONS, fileUrl: 'https://o5command-int.wdfiles.com/local--files/tech-team:graphic-templates/scp-logo-pt.svg', author: 'Dr_Grom', derivedFrom: { file: 'scp-logo-pt-400.png', author: 'Silvacrest' }, changes: 'none' }),
  box({ id: 'scpoffices_logo', name: 'Offices Logo', group: 'logo', file: 'scpoffices_logo.svg', page: ICONS, fileUrl: 'https://scp-wiki.wikidot.com/local--files/theme:scp-offices-theme/scpoffices_logo.svg', author: 'Woedenaz', changes: 'cleaned' }),
  box({ id: 'aesthetic_logo', name: 'Aesthetic Logo', group: 'logo', file: 'AESTHETIC_logo.svg', page: ICONS, fileUrl: 'https://scp-wiki.wdfiles.com/local--files/theme:aesthetic-theme/AESTHETIC_logo.svg', author: 'Woedenaz', changes: 'none' }),
  box({ id: 'outline', name: 'Outline Logo', group: 'logo', file: 'Outline.svg', page: ICONS, fileUrl: 'https://scp-wiki.wdfiles.com/local--files/art:foundation-icons/Outline.svg', author: 'Woedenaz, edited by Jerden', derivedFrom: { file: 'AESTHETIC_logo.svg', author: 'Woedenaz' }, changes: 'none' }),
  // Departments (art:foundation-icons)
  box({ id: 'telecom-office', name: 'Telecommunications Monitoring Office (TMO)', group: 'dept', file: 'telecom-office.svg', page: ICONS, fileUrl: 'https://scp-wiki.wdfiles.com/local--files/jerden-insignia/telecom-office.svg', author: 'Jerden', derivedFrom: { file: 'TMOwhite.png', author: 'Agente Shuffle' }, changes: 'cleaned' }),
  box({ id: 'dedlogo', name: 'Decommissioning Department', group: 'dept', file: 'DeDLogo.svg', page: ICONS, fileUrl: 'https://scp-wiki.wdfiles.com/local--files/theme:decom-dept/DeDLogo.svg', author: 'Calibold', changes: 'none' }),
  box({ id: 'department-of-other', name: 'Department of Other', group: 'dept', file: 'department-of-other.svg', page: ICONS, fileUrl: 'https://scp-wiki.wdfiles.com/local--files/jerden-insignia/department-of-other.svg', author: 'Jerden', changes: 'none' }),
  box({ id: 'procurement-liquidation-dept', name: 'Department of Procurement and Liquidation', group: 'dept', file: 'procurement-liquidation-dept.svg', page: ICONS, fileUrl: 'https://scp-wiki.wdfiles.com/local--files/jerden-insignia/procurement-liquidation-dept.svg', author: 'Jerden', derivedFrom: { file: 'DeptCon Logo Black', author: 'Grigori Karpin' }, changes: 'cleaned' }),
  // Lusophone facilities (scp-pt-br: instalacoes-seguras). The page credits Jerden and allows use outside it.
  ...[1, 4, 5, 7, 10, 13, 17, 19, 20, 25, 33].map((n) => lusIns('Site', n)),
  ...[2, 9].map((n) => lusIns('Area', n)),
  // Groups of Interest (art:groups-of-interest)
  box({ id: 'insurgency', name: 'Chaos Insurgency', group: 'goi', file: 'insurgency.svg', page: GOIS, fileUrl: 'https://scp-wiki.wdfiles.com/local--files/scp-9009/insurgency.svg', author: 'ubergoober', changes: 'cleaned' }),
  box({ id: 'are_we_cool_yet_logo_animatedsvg', name: 'Are We Cool Yet? (animated)', group: 'goi', file: 'Are_We_Cool_Yet?_Logo_(AnimatedSVG).svg', page: GOIS, fileUrl: 'https://scp-wiki.wdfiles.com/local--files/art:groups-of-interest/Are_We_Cool_Yet%253F_Logo_%2528AnimatedSVG%2529.svg', author: 'ukwhatn', derivedFrom: { file: 'AWCY.png', author: 'djkaktus' }, changes: 'none', animated: true }),
  box({ id: 'horizon-imperium', name: 'Horizon Imperium', group: 'goi', file: 'Horizon-Imperium.svg', page: GOIS, fileUrl: 'https://scp-wiki.wdfiles.com/local--files/art:doctors-of-the-church-hub/Horizon-Imperium.svg', author: 'Jerden', changes: 'cleaned' }),
  box({ id: 'city-states-broken-god', name: 'City-States of the Broken God', group: 'goi', file: 'City-States-Broken-God.svg', page: GOIS, fileUrl: 'https://scp-wiki.wdfiles.com/local--files/art:doctors-of-the-church-hub/City-States-Broken-God.svg', author: 'Jerden', changes: 'cleaned' }),
  box({ id: 'chicago-spirit', name: 'Chicago Spirit', group: 'goi', file: 'Chicago-Spirit.svg', page: GOIS, fileUrl: 'https://scp-wiki.wdfiles.com/local--files/jerden-insignia/Chicago-Spirit.svg', author: 'Jerden', changes: 'none' }),
  box({ id: 'herman-fuller-2', name: 'Herman Fuller', group: 'goi', file: 'Herman-Fuller-2.svg', page: GOIS, fileUrl: 'https://scp-wiki.wdfiles.com/local--files/jerden-insignia/Herman-Fuller-2.svg', author: 'Jerden', changes: 'none' }),
  box({ id: 'oneiroi_1', name: 'Oneiroi Collective', group: 'goi', file: 'oneiroi_1.svg', page: GOIS, fileUrl: 'https://scp-wiki.wdfiles.com/local--files/art:groups-of-interest/oneiroi_1.svg', author: 'Aethris', changes: 'cleaned' }),
  box({ id: 'three-moons-initiative', name: 'The Three Moons Initiative', group: 'goi', file: 'three-moons-initiative-icon.svg', page: GOIS, fileUrl: 'https://scp-wiki.wdfiles.com/local--files/art:groups-of-interest/three-moons-initiative-icon.svg', author: 'daveyoufool', changes: 'cleaned' }),
  // ACS (component:anomaly-class-bar)
  acs('safe', 'Safe', 'acsContain', 'recoloured'),
  acs('euclid', 'Euclid', 'acsContain', 'recoloured'),
  acs('keter', 'Keter', 'acsContain', 'recoloured'),
  acs('neutralized', 'Neutralized', 'acsContain'),
  acs('pending', 'Pending', 'acsContain'),
  acs('explained', 'Explained', 'acsContain'),
  acs('esoteric', 'Esoteric', 'acsContain'),
  acs('thaumiel', 'Thaumiel', 'acsEsoteric'),
  acs('apollyon', 'Apollyon', 'acsEsoteric'),
  acs('archon', 'Archon', 'acsEsoteric', 'none'),
  acs('cernunnos', 'Cernunnos', 'acsEsoteric'),
  acs('decommissioned', 'Decommissioned', 'acsEsoteric', 'none'),
  acs('hiemal', 'Hiemal', 'acsEsoteric'),
  acs('tiamat', 'Tiamat', 'acsEsoteric'),
  acs('ticonderoga', 'Ticonderoga', 'acsEsoteric'),
  acs('uncontained', 'Uncontained', 'acsEsoteric', 'none'),
  acs('dark', 'Dark', 'acsDisrupt', 'recoloured'),
  acs('vlam', 'Vlam', 'acsDisrupt', 'recoloured'),
  acs('keneq', 'Keneq', 'acsDisrupt', 'recoloured'),
  acs('ekhi', 'Ekhi', 'acsDisrupt', 'recoloured'),
  acs('amida', 'Amida', 'acsDisrupt', 'recoloured'),
  acs('notice', 'Notice', 'acsRisk', 'recoloured'),
  acs('caution', 'Caution', 'acsRisk', 'recoloured'),
  acs('warning', 'Warning', 'acsRisk', 'recoloured'),
  acs('danger', 'Danger', 'acsRisk', 'recoloured'),
  acs('critical', 'Critical', 'acsRisk', 'recoloured'),
]

export const GROUPS: InsGroup[] = ['logo', 'dept', 'lus', 'goi', 'acsContain', 'acsEsoteric', 'acsDisrupt', 'acsRisk']
export const galleryUrl = (i: Insignia, still = false) => `${import.meta.env.BASE_URL}arquivo/${i.id}${still && i.animated ? '-still' : ''}.svg`

export const DISRUPTION = ['dark', 'vlam', 'keneq', 'ekhi', 'amida'] as const
export const RISK = ['notice', 'caution', 'warning', 'danger', 'critical'] as const
