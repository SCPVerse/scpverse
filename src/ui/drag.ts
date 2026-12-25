// On a phone, a drag that is let go while the finger still moves is read by the browser as the throw of a scroll, and
// the next tap only stops that throw: the button does not answer. Where the page has said, with touch-action, that the
// gesture is its own, the browser is told so here. To see the fault: take bindDrag() out of main.ts, drag sideways on
// SCP-860, let go in motion and tap a button at once.
type Mine = 'all' | 'sideways' | null

/** The nearest word about the gesture wins: none = the page keeps it whole, pan-y = the page keeps what goes sideways. */
function whose(from: Element | null): Mine {
  // the slider of the device stops walking if its gesture is taken away
  if (from?.closest('input, select, textarea')) return null
  for (let n = from; n; n = n.parentElement) {
    const s = getComputedStyle(n)
    if (s.touchAction === 'none') return 'all'
    if (s.touchAction.startsWith('pan-y')) return 'sideways'
    // a sheet that scrolls inside the scene is asking for the gesture too
    if ((/auto|scroll/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) || (/auto|scroll/.test(s.overflowX) && n.scrollWidth > n.clientWidth + 1)) return null
  }
  return null
}

export function bindDrag(): void {
  let x = 0, y = 0
  let mine: Mine = null
  let settled = false
  addEventListener('touchstart', (e) => {
    const one = e.touches.length === 1
    mine = one ? whose(e.target as Element | null) : null
    settled = false
    if (one) ({ clientX: x, clientY: y } = e.touches[0])
  }, { passive: true, capture: true })
  addEventListener('touchmove', (e) => {
    if (!mine || !e.cancelable || e.touches.length > 1) return
    if (!settled) {
      const dx = Math.abs(e.touches[0].clientX - x), dy = Math.abs(e.touches[0].clientY - y)
      // a tap trembles a little, and it must go on being a tap
      if (Math.max(dx, dy) < 8) return
      if (mine === 'sideways' && dy >= dx) return void (mine = null)
      settled = true
    }
    e.preventDefault()
  }, { passive: false })
}
