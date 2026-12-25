// The classes on SCP-173's sheet. The file gives only Euclid; disruption and risk are SCPVerse's reading (src/data/acs.ts),
// dashed and with the reason behind a touch, as the owner chose on 24/12/2026.
import { getLang, onLang } from '../../i18n'
import { acsBar, bindAcs } from '../../ui/acs-bar'
import { acsOf } from '../../ui/acs-of'

export const acsMarkup = () => acsBar(acsOf('173') ?? { id: '173', contain: 'euclid', origin: 'file' }, getLang())
/** This page keeps its markup when the language changes, so the bar is drawn again by itself, open at the same part. */
export const mountAcs = (root: HTMLElement) => {
  const sheet = root.querySelector<HTMLElement>('.sheet-173') ?? root
  let unbind = bindAcs(sheet)
  const off = onLang(() => {
    const bar = sheet.querySelector<HTMLElement>('.acx')
    if (!bar) return
    const on = bar.dataset.on
    unbind()
    bar.outerHTML = acsMarkup()
    unbind = bindAcs(sheet)
    sheet.querySelector<HTMLElement>(`.acx [data-ax='${on}']`)?.click()
  })
  return () => {
    off()
    unbind()
  }
}
