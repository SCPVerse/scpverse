// Drawings of SCP-3108: every thing is drawn once, in steel, bronze and paper. The page takes the paint away later
// (r3108.css turns the same lines into a pen scribble), so the gun at the top and the gun at the end are the same drawing.
const d = (w: number, h: number, inner: string, k = '') => `<svg class="n-d ${k}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><g>${inner}</g></svg>`

export const defs = () => `<svg class="n-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
  <linearGradient id="n-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef2f3"/><stop offset=".22" stop-color="#aeb8bc"/><stop offset=".62" stop-color="#79858b"/><stop offset="1" stop-color="#4d585e"/></linearGradient>
  <linearGradient id="n-bronze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efcf96"/><stop offset=".4" stop-color="#b57f3c"/><stop offset="1" stop-color="#6f4518"/></linearGradient>
  <filter id="n-pen" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="8"/><feDisplacementMap in="SourceGraphic" scale="17" xChannelSelector="R" yChannelSelector="G"/></filter>
</defs></svg>`

const GUN = `
  <path class="foam" d="M396 60H428V92H396Z"/><path class="tip" d="M426 56H436Q450 60 450 76Q450 92 436 96H426Z"/>
  <path class="st" d="M250 40H376V112H250Z"/><path class="ln" d="M264 58H362M264 76H362M264 94H362"/>
  <path class="br" d="M366 28H392Q400 28 400 38V114Q400 124 392 124H366Z"/>
  <path class="ln" d="M40 78H28"/><circle class="loop" cx="16" cy="78" r="14"/>
  <path class="ring" d="M136 134Q136 182 170 180Q202 178 198 128"/><path class="br" d="M156 130Q148 150 164 168L174 162Q164 148 172 130Z"/>
  <path class="st" d="M62 26H232Q262 28 264 58V96Q262 130 232 132H148Q138 134 136 144L118 208Q114 222 98 220L58 212Q42 208 46 192L62 132Q34 128 32 100V58Q34 28 62 26Z"/>
  <path class="br" d="M196 10H226V27H196ZM76 10H106V27H76Z"/>
  <path class="gd" d="M62 78Q62 50 88 52Q108 56 100 76Q90 90 80 78Q78 68 88 68M100 76Q120 104 142 80Q156 54 180 60Q198 70 186 86Q172 96 166 82M180 60Q208 46 230 64Q248 84 228 100Q212 104 212 90"/>
  <path class="gd" d="M84 146L70 192M100 150L86 198M116 150L102 200"/>`
/** Muzzle down: whatever comes next on the list is right in front of it. */
export const gunDown = () => d(230, 452, `<g transform="translate(228 0) rotate(90)">${GUN}</g>`, 'n-gun')
export const gun = () => d(452, 230, GUN, 'n-gun-flat')
export const dart = (k = '') => `<svg class="n-dart ${k}" viewBox="0 0 90 150" aria-hidden="true" focusable="false">
  <path class="hit" d="M45 146L4 138M45 146L16 122M45 146L74 122M45 146L86 138"/>
  <path class="foam" d="M31 8Q45 3 59 8V112H31Z"/><path class="tip" d="M27 110H63V126Q60 144 45 146Q30 144 27 126Z"/>
  <path class="red" d="M38 26q7-6 12 0t-3 9M38 46l14-3M39 55q6 8 13 1M38 70l6 9 8-10M39 90h13"/></svg>`

export const suv = () => d(200, 92, `<path class="st" d="M6 66V46Q8 36 26 34L50 12Q54 7 62 7H144Q152 7 157 13L176 34Q193 37 195 48V66Z"/><path class="dk" d="M40 34L58 16H92V34ZM100 16H142L160 34H100Z"/><path class="br" d="M6 52H22V60H6ZM182 46H195V54H182Z"/><path class="ln" d="M96 12V64M28 50H176"/><circle class="dk" cx="48" cy="68" r="19"/><circle class="br" cx="48" cy="68" r="9"/><circle class="dk" cx="152" cy="68" r="19"/><circle class="br" cx="152" cy="68" r="9"/>`, 'n-suv')
export const mini = () => d(100, 80, `<path class="st" d="M8 60V36Q14 9 40 7H58Q80 10 88 36L92 46V60Z"/><path class="dk" d="M20 34Q24 17 42 16H48V34ZM55 16Q72 18 78 34H55Z"/><path class="ln" d="M51 12V58"/><circle class="dk" cx="28" cy="62" r="12"/><circle class="br" cx="28" cy="62" r="5"/><circle class="dk" cx="74" cy="62" r="12"/><circle class="br" cx="74" cy="62" r="5"/>`, 'n-mini')

export const THING: Record<string, () => string> = {
  sheet: () => d(200, 150, '<path class="sh" d="M60 12H150V144H60Z"/><path class="pa" d="M52 6H142V138H52Z"/><path class="ln" d="M64 26H130M64 40H130M64 54H130M64 68H108"/>'),
  roll: () => d(200, 150, '<path class="pa" d="M52 40Q52 14 104 14Q156 14 156 40V98Q156 122 104 122Q52 122 52 98Z"/><path class="pa" d="M156 40V142L146 137L136 143L126 137L116 142V64"/><ellipse class="pa" cx="104" cy="40" rx="52" ry="26"/><ellipse class="dk" cx="104" cy="40" rx="17" ry="8"/><path class="dash" d="M117 92H156"/>'),
  mug: () => d(200, 150, '<path class="ring" d="M136 46Q176 44 174 78Q170 108 134 108"/><path class="st" d="M48 26H138V126Q138 140 122 140H64Q48 140 48 126Z"/><ellipse class="pa" cx="93" cy="26" rx="45" ry="11"/><ellipse class="dk" cx="93" cy="28" rx="37" ry="7"/><path class="gd" d="M49 58H137M49 112H137"/>'),
  cup: () => d(200, 150, '<ellipse class="st" cx="96" cy="124" rx="70" ry="13"/><path class="ring" d="M134 72Q160 66 156 86Q150 102 124 102"/><path class="st" d="M54 62H138Q136 116 108 122H84Q56 116 54 62Z"/><ellipse class="pa" cx="96" cy="62" rx="42" ry="9"/><ellipse class="dk" cx="96" cy="64" rx="34" ry="5"/>'),
  can: () => d(200, 150, '<path class="st" d="M64 20L72 10H128L136 20V130L128 142H72L64 130Z"/><ellipse class="pa" cx="100" cy="12" rx="29" ry="6"/><path class="br" d="M64 50L136 34V96L64 112Z"/><path class="ln" d="M64 124H136M94 10Q100 4 106 10"/>'),
  rival: () => d(200, 150, '<path class="st" d="M64 20L72 10H128L136 20V130L128 142H72L64 130Z"/><ellipse class="pa" cx="100" cy="12" rx="29" ry="6"/><circle class="dk" cx="100" cy="48" r="15"/><circle class="dk" cx="100" cy="84" r="15"/><path class="ln" d="M64 112H136M64 124H136M94 10Q100 4 106 10"/>'),
  rat: () => d(200, 150, '<path class="tail" d="M52 112Q14 116 16 88Q18 66 36 72"/><path class="st" d="M44 114Q34 62 88 56Q116 54 134 68Q146 56 156 64Q160 72 154 78Q178 90 188 106Q184 116 166 116H58Z"/><circle class="br" cx="146" cy="70" r="11"/><circle class="dk" cx="164" cy="92" r="4"/><path class="ln" d="M176 106L196 98M176 108L198 110M70 116V126H86M132 116V126H148M66 90Q82 72 104 84"/>'),
  ant: () => d(200, 150, '<ellipse class="dk" cx="68" cy="88" rx="21" ry="14"/><ellipse class="dk" cx="101" cy="84" rx="12" ry="8"/><circle class="dk" cx="126" cy="80" r="11"/><path class="ln" d="M96 90L82 116M102 92V118M108 90L122 116M96 78L84 58M108 78L118 58M134 72L150 58M136 78L156 72"/>'),
  wall: () => d(300, 140, '<path class="st" d="M10 22H108V126H10Z"/><path class="ln" d="M10 74H108M58 22V74M36 74V126M82 74V126M122 76H150M142 68L151 76L142 84"/><path class="br" d="M170 112Q176 96 194 100Q208 104 202 122Q186 130 172 124ZM206 110Q220 94 238 104Q246 118 234 126H208ZM242 112Q256 96 276 108Q284 122 268 128H244ZM188 92Q196 76 214 82Q222 92 212 100ZM222 92Q232 74 250 84Q254 98 240 102ZM262 74L284 66L290 82L270 90Z"/>', 'n-wide'),
  dog: () => d(200, 150, '<path class="br" d="M44 74Q24 58 18 34Q38 40 56 64H118Q122 38 144 30Q164 28 170 44L190 52Q190 66 170 68Q160 78 152 82V136H138V104H72V136H58V102Q46 94 44 74Z"/><path class="ln" d="M142 34Q130 48 138 64Q148 62 150 42M178 50H190M160 48V52M72 86Q90 96 112 86"/>'),
  cat: () => d(200, 150, '<path class="br" d="M40 104Q34 60 78 56Q100 52 122 60L122 30L138 42H158L174 28V58Q174 78 156 84Q162 100 158 134H142V122H70V134H54V122Q42 118 40 104Z"/><path class="ln" d="M42 100Q10 100 14 66Q16 48 28 54M138 56V60M158 56V60M144 68H152L148 72ZM136 70L112 66M136 74L112 78M162 70L188 64M162 74L188 80M70 72V92M84 68V90"/>'),
}

/** One mark for every shot at the second person: 46 of them, and nothing is drawn of who was in front. */
export const marks = () => {
  let s = ''
  for (let i = 0; i < 46; i++) {
    const X = 20 + (i % 10) * 29 + ((i * 7) % 11) - 5, Y = 18 + Math.floor(i / 10) * 30 + ((i * 5) % 9) - 4
    s += `<g transform="translate(${X} ${Y}) rotate(${(i * 47) % 360})"><circle r="5.2"/></g>`
  }
  return `<svg class="n-46" viewBox="0 0 306 164" aria-hidden="true" focusable="false">${s}</svg>`
}
