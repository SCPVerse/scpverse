// Item 35: blink for real. An optional camera mode: the statue moves when your own eyes close.
// The camera picture is read here in the browser by MediaPipe Face Landmarker and dropped;
// nothing is recorded or sent. The detector (about 18 MB) loads only when you turn the camera on.
// a: offered in the cell · b: not offered
import { variant } from '../../variants'
import { t } from '../../i18n'
import { playUi, tick } from '../../audio/sound'
import type { FaceLandmarker } from '@mediapipe/tasks-vision'
import { logoSvg } from '../../ui/insignia'

export const WEBCAM = variant('webcam', ['a', 'b'] as const, 'a')

export interface CamCell {
  camera(on: boolean): void
  pause(on: boolean): void
  eyes(closed: boolean): void
  face(present: boolean): void
}

export const webcamMarkup = () =>
  WEBCAM === 'a'
    ? `<button type="button" class="cam-b" aria-haspopup="dialog"><span class="cam-dot" aria-hidden="true"></span><span class="cam-l" data-i18n="scp173.camButton"></span></button>
      <section class="cam-panel" role="dialog" aria-labelledby="cam-t" hidden>
        <h2 id="cam-t" class="cam-t" data-i18n="scp173.camTitle"></h2>
        <p class="cam-msg" aria-live="polite"></p>
        <div class="cam-load" aria-hidden="true" hidden>${logoSvg()}</div>
        <div class="cam-view" hidden><video class="cam-video" playsinline muted></video><span class="cam-meter" aria-hidden="true"><i></i></span></div>
        <div class="cam-act"></div>
      </section>`
    : ''

const base = import.meta.env.BASE_URL
// Review only (dev server): ?camsim=1 replaces the detector with simulated eyes that blink
// every few seconds and look away once, so the whole flow can be checked without a face.
const SIM = import.meta.env.DEV && new URLSearchParams(location.search).get('camsim') === '1'

export function mountWebcam(root: HTMLElement, cell: CamCell) {
  const btn = root.querySelector<HTMLButtonElement>('.cam-b')
  const panel = root.querySelector<HTMLElement>('.cam-panel')
  if (!btn || !panel) return { refresh() {}, destroy() {} }
  const msg = panel.querySelector('.cam-msg') as HTMLElement
  const act = panel.querySelector('.cam-act') as HTMLElement
  const view = panel.querySelector('.cam-view') as HTMLElement
  const video = panel.querySelector('video') as HTMLVideoElement
  const meter = panel.querySelector('.cam-meter i') as HTMLElement
  const loader = panel.querySelector('.cam-load') as HTMLElement

  type State = 'idle' | 'consent' | 'loading' | 'calibrating' | 'on' | 'error'
  let state: State = 'idle'
  let errKey: 'camDenied' | 'camFail' | 'camLoadFail' | 'camNoFace' = 'camFail'
  let stream: MediaStream | null = null
  let lm: FaceLandmarker | null = null
  let raf = 0
  let lastT = -1
  let score = 0
  let seen = 0
  let closed = false
  let thrClose = 0.5
  let thrOpen = 0.35
  let calStep: 'open' | 'close' = 'open'
  let alive = true
  // every start gets a number; stopping changes it, so a start that is still waiting gives up
  let run = 0

  const show = (open: boolean) => {
    panel.hidden = !open
    btn.setAttribute('aria-expanded', String(open))
  }
  const button = (key: string, cls: string, fn: () => void) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = `btn-173 cam-${cls}`
    b.textContent = (t().scp173 as unknown as Record<string, string>)[key]
    b.addEventListener('click', fn)
    return b
  }
  const render = () => {
    const m = t().scp173
    btn.classList.toggle('is-on', state === 'on')
    root.querySelector('.cam-l')!.textContent = state === 'on' ? m.camOnShort : m.camButton
    view.hidden = !(state === 'calibrating' || state === 'on')
    loader.hidden = state !== 'loading'
    act.replaceChildren()
    if (state === 'consent') {
      msg.textContent = m.camBody
      act.append(button('camStart', 'go', start), button('camCancel', 'no', close))
    } else if (state === 'loading') {
      msg.textContent = m.camLoading
      act.append(button('camStop', 'stop', stop))
    } else if (state === 'calibrating') {
      msg.textContent = calStep === 'open' ? m.camCalOpen : m.camCalClose
      act.append(button('camStop', 'stop', stop))
    } else if (state === 'on') {
      msg.textContent = m.camOn
      act.append(button('camHide', 'no', () => show(false)), button('camStop', 'stop', stop))
    } else if (state === 'error') {
      msg.textContent = m[errKey]
      act.append(button('camClose', 'no', close))
    }
  }
  const set = (s: State) => {
    state = s
    render()
  }
  const close = () => {
    if (state !== 'on') set('idle')
    show(false)
    btn.focus({ preventScroll: true })
  }

  // ---------------------------------------------------------------- detection
  const simAt = performance.now()
  const simulate = () => {
    const k = (performance.now() - simAt) / 1000
    if (state === 'calibrating') return calStep === 'close' ? 0.82 : 0.06
    if (k % 23 > 19 && k % 23 < 20.5) return null // face out of frame for a moment
    return k % 4.2 < 0.3 ? 0.8 : 0.05 // a blink every 4.2 s
  }
  const read = () => {
    if (SIM && lm === null && state !== 'idle' && state !== 'error') return simulate()
    if (!lm || video.readyState < 2) return null
    if (video.currentTime === lastT) return undefined
    lastT = video.currentTime
    const res = lm.detectForVideo(video, performance.now())
    const cats = res.faceBlendshapes?.[0]?.categories
    if (!cats) return null
    const l = cats.find((c) => c.categoryName === 'eyeBlinkLeft')?.score ?? 0
    const r = cats.find((c) => c.categoryName === 'eyeBlinkRight')?.score ?? 0
    return (l + r) / 2
  }
  const loop = () => {
    if (!alive) return
    const s = read()
    const now = performance.now()
    if (s !== undefined) {
      if (s === null) {
        if (state === 'on' && now - seen > 700) cell.face(false)
      } else {
        seen = now
        score = s
        meter.style.transform = `scaleY(${Math.min(1, s).toFixed(3)})`
        if (state === 'on') {
          cell.face(true)
          if (!closed && s > thrClose) {
            closed = true
            cell.eyes(true)
          } else if (closed && s < thrOpen) {
            closed = false
            cell.eyes(false)
          }
        }
      }
    }
    raf = requestAnimationFrame(loop)
  }

  const sample = async (ms: number) => {
    const out: number[] = []
    const end = performance.now() + ms
    while (performance.now() < end && alive) {
      await new Promise((r) => setTimeout(r, 50))
      if (performance.now() - seen < 120) out.push(score)
    }
    return out.sort((a, b) => a - b)
  }

  const calibrate = async (my: number) => {
    const gone = () => my !== run || !alive
    // the meter stops while we calibrate; eye events only count once it is done
    cell.camera(true)
    cell.pause(true)
    set('calibrating')
    calStep = 'open'
    render()
    await new Promise((r) => setTimeout(r, 900))
    if (gone()) return
    const open = await sample(1600)
    if (gone()) return
    if (open.length < 8) return fail('camNoFace')
    calStep = 'close'
    render()
    tick(1.4)
    // eyes shut for a few seconds: take the top of what we saw in that window
    const shut = await sample(3200)
    if (gone()) return
    tick(1)
    const o = open[Math.floor(open.length / 2)]
    const c = shut.length ? shut[Math.floor(shut.length * 0.8)] : o
    if (c - o < 0.2) return fail('camFail')
    thrClose = o + (c - o) * 0.55
    thrOpen = o + (c - o) * 0.35
    closed = false
    cell.pause(false)
    set('on')
    playUi('open')
    // get out of the way of the statue; the button keeps showing the camera is on
    window.setTimeout(() => state === 'on' && !panel.matches(':focus-within') && show(false), 2600)
  }

  const fail = (key: typeof errKey) => {
    cell.pause(false)
    errKey = key
    teardown()
    set('error')
  }

  const start = async () => {
    const my = ++run
    const gone = () => my !== run || !alive
    set('loading')
    let s: MediaStream
    try {
      s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false })
    } catch {
      return gone() ? undefined : fail('camDenied')
    }
    if (gone()) return s.getTracks().forEach((tr) => tr.stop())
    stream = s
    video.srcObject = stream
    await video.play().catch(() => {})
    if (gone()) return
    if (SIM) {
      seen = 0
      raf = requestAnimationFrame(loop)
      return void calibrate(my)
    }
    let made: FaceLandmarker
    try {
      const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision')
      const files = await FilesetResolver.forVisionTasks(`${base}mediapipe`)
      made = await FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: `${base}mediapipe/face_landmarker.task`, delegate: 'GPU' },
        outputFaceBlendshapes: true,
        runningMode: 'VIDEO',
        numFaces: 1,
      })
    } catch {
      return gone() ? undefined : fail('camLoadFail')
    }
    if (gone()) return made.close()
    lm = made
    seen = 0
    raf = requestAnimationFrame(loop)
    void calibrate(my)
  }

  const teardown = () => {
    cancelAnimationFrame(raf)
    stream?.getTracks().forEach((tr) => tr.stop())
    stream = null
    video.srcObject = null
    lm?.close()
    lm = null
    if (closed) cell.eyes(false)
    closed = false
    cell.pause(false)
    cell.camera(false)
  }
  const stop = () => {
    run++
    teardown()
    set('idle')
    show(false)
    btn.focus({ preventScroll: true })
  }

  btn.addEventListener('click', () => {
    playUi('click')
    if (state === 'idle' || state === 'error') set('consent')
    show(panel.hidden)
    if (!panel.hidden) (panel.querySelector('.cam-act button') as HTMLElement | null)?.focus({ preventScroll: true })
  })
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      close()
    }
  })
  render()

  return {
    refresh: render,
    destroy() {
      alive = false
      run++
      teardown()
    },
  }
}
