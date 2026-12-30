// The drawings that are not the model: cut paper in the colours of the table. All of them stand still.
const svg = (box: string, cls: string, inner: string): string => `<svg viewBox="${box}" class="${cls}" aria-hidden="true">${inner}</svg>`
const f = (n: number) => n.toFixed(1)
/** The same "chance" every time: the drawing must not change from one language to the other. */
const some = (i: number) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v) }

/** Someone with nowhere to go, on a television in red light. */
export const bobble = (): string => svg('0 0 320 240', 'a-tv', `
  <rect width="320" height="240" fill="#1d0a10"/><path d="M0 0H320V240H0Z" fill="#7d1c22" opacity=".45"/><path d="M96 0V170H320M96 170L0 240" stroke="#3a0f16" stroke-width="3" fill="none"/>
  <g fill="#12060b"><path d="M196 240C186 188 206 158 236 156 270 156 288 196 284 240Z"/><circle cx="234" cy="124" r="29"/><path d="M208 112C196 102 184 108 186 116 174 116 172 128 180 132 176 142 188 150 196 144 202 150 210 146 210 140ZM260 112C272 102 284 108 282 116 294 116 296 128 288 132 292 142 280 150 272 144 266 150 258 146 258 140Z"/><path d="M203 158l10 10 10-9 10 10 10-10 11 9 10-10-8 18h-46z"/></g>
  <circle cx="224" cy="122" r="3.2" fill="#ff8f7a"/><circle cx="243" cy="122" r="3.2" fill="#ff8f7a"/>
  <g fill="#e9c9c4">${Array.from({ length: 46 }, (_, i) => `<rect x="${f(212 + some(i) * 74)}" y="${f(134 + some(i + 60) * 104)}" width="${f(3 + some(i + 9) * 15)}" height="2" opacity="${f(0.15 + some(i + 30) * 0.5)}"/>`).join('')}</g>
  <g stroke="#000" opacity=".28">${Array.from({ length: 40 }, (_, i) => `<path d="M0 ${i * 6}H320"/>`).join('')}</g>`)

/** Doors a hundred metres high, and the four who go past them. */
export const doors = (): string => svg('0 0 900 620', 'a-doors', `
  ${[0, 1, 2, 3].map((i) => { const X = 40 + i * 215; return `<path d="M${X} 600V20h170V600Z" fill="#2a1731"/><path d="M${X + 12} 600V34h70V600ZM${X + 88} 600V34h70V600Z" fill="${['#b3a6c4', '#a698ba', '#988aae', '#8a7ca2'][i]}"/><path d="M${X + 82} 34v566M${X + 88} 34v566" stroke="#22122a" stroke-width="2"/>${[120, 260, 400, 540].map((y) => `<path d="M${X + 12} ${y}h70M${X + 88} ${y}h70" stroke="#4e3d61" stroke-width="5"/>`).join('')}` }).join('')}
  <path d="M0 600H900" stroke="#f1dcdf" stroke-width="2"/>${[0, 1, 2, 3].map((i) => `<g transform="translate(${300 + i * 13} 600)" fill="#fff4e4"><circle cy="-9.500" r="1.700"/><path d="M-2 -7.500h4l.6 4h-1L1 0H-1L-1.600 -3.500h-1Z"/></g>`).join('')}`)

/** Eighteen arms, thirty-six forearms, seventy-two hands, each in a gesture of its own. */
export const hands = (): string => {
  let arms = '', palms = ''
  for (let i = 0; i < 18; i++) {
    const side = i < 9 ? -1 : 1, a = (-78 + (i % 9) * 18.5) * Math.PI / 180
    const [sx, sy] = [400 + side * 34, 262 + (i % 9) * 7]
    const [ex, ey] = [sx + side * Math.cos(a) * (84 + some(i) * 62), sy + Math.sin(a) * (84 + some(i) * 62)]
    arms += `<path d="M${f(sx)} ${f(sy)}L${f(ex)} ${f(ey)}" stroke-width="13"/>`
    for (const k of [-1, 1]) {
      const b = a + k * (0.12 + some(i * 3 + k) * 0.75), n = 62 + some(i * 5 + k) * 92
      const [wx, wy] = [ex + side * Math.cos(b) * n, ey + Math.sin(b) * n]
      arms += `<path d="M${f(ex)} ${f(ey)}L${f(wx)} ${f(wy)}" stroke-width="8"/>`
      for (const h of [-1, 1]) {
        const turn = (side > 0 ? b : Math.PI - b) + h * (0.55 + some(i * 7 + k + h) * 0.4), deg = turn * 180 / Math.PI + 90, w = some(i * 11 + k * 2 + h)
        palms += `<g transform="translate(${f(wx + Math.cos(turn) * 9)} ${f(wy + Math.sin(turn) * 9)}) rotate(${f(deg)})"><path d="M0 5V-5"/><path d="M-4 -4L${f(-6 - w * 5)} ${f(-15 + w * 8)}M-1.500 -6L${f(-3 + w * 3)} ${f(-19 + w * 5)}M1.500 -6L${f(2 + w * 3)} ${f(-19 + w * 9)}M4 -4L${f(6 + w * 4)} ${f(-15 + w * 4)}M4 1L${f(11 + w * 3)} -3" stroke-width="2.600"/></g>`
      }
    }
  }
  return svg('0 -40 800 640', 'a-hands', `<g stroke="#8b7689" stroke-linecap="round" fill="none">${arms}</g><g stroke="#c9b3bd" stroke-width="10" stroke-linecap="round" fill="none">${palms}</g>
    <path d="M362 250C360 330 366 372 400 380 434 372 440 330 438 250Z" fill="#8b7689"/><path d="M400 366C350 364 306 384 262 414 244 428 262 446 288 440 330 430 366 428 400 446 434 428 470 430 512 440 538 446 556 428 538 414 494 384 450 364 400 366Z" fill="#7b677c"/>
    <circle cx="400" cy="192" r="66" fill="#2d1a35" stroke="#c9b3bd" stroke-width="5"/><g stroke="#fff4e4" stroke-width="3" stroke-linecap="round">${Array.from({ length: 28 }, (_, i) => { const a = i * Math.PI / 14, r = 50 + some(i) * 6; return `<path d="M${f(400 + Math.cos(a) * 42)} ${f(192 + Math.sin(a) * 42)}L${f(400 + Math.cos(a + (some(i + 3) - 0.5) * 0.3) * r)} ${f(192 + Math.sin(a) * r)}"/>` }).join('')}</g>`)
}

/** The small robot that was in charge of the heap. */
export const toy = (): string => svg('0 0 170 170', 'a-toy', `<ellipse cx="88" cy="156" rx="56" ry="8" fill="#22122a" opacity=".5"/><g stroke="#2f1a35" stroke-width="3" stroke-linejoin="round"><path d="M66 128h14v26H60v-8h6zM92 128h14v18h6v8H92z" fill="#9586ab"/><path d="M54 74h64v56H54z" fill="#f3dcae"/><path d="M62 36h48v32H62z" fill="#fff0cd"/><path d="M54 84L30 60l-8-18M118 84l26-22 4-20" fill="none" stroke-width="9"/><path d="M54 84L30 60l-8-18M118 84l26-22 4-20" fill="none" stroke="#c9862f" stroke-width="4"/><path d="M86 36V20" /><circle cx="86" cy="16" r="5" fill="#f39a2b"/><circle cx="76" cy="50" r="5" fill="#fff"/><circle cx="97" cy="50" r="5" fill="#fff"/><path d="M74 60h24" /><circle cx="70" cy="90" r="4" fill="#f39a2b"/><circle cx="86" cy="90" r="4" fill="#9586ab"/><path d="M66 106h40M66 116h40"/></g>`)

const crowd = (X: number, y: number): string => `<g fill="#fff4e4">${[0, 9, 17, 27, 34].map((d, i) => `<g transform="translate(${X + d} ${y + (i % 2) * 2})"><circle cy="-10" r="1.900"/><path d="M-2.200 -8h4.400l.6 4.500h-1L1.200 0H-1.200L-1.800 -3.500h-1Z"/></g>`).join('')}</g>`
/** The three that fought, each too big for its picture. The people are the white specks on the floor. */
export const giant = (who: 'deep' | 'fire' | 'deer'): string => {
  if (who === 'deep') {
    const arm = (i: number) => { const s = i % 2 ? 1 : -1, y = 120 + i * 62, r = 380 + some(i) * 210; return `<path d="M${520 + s * 90} ${y + 60}C${520 + s * 260} ${y - 90} ${520 + s * r * 0.8} ${y + 130} ${520 + s * r} ${f(y - 20 + some(i + 4) * 90)}" stroke-width="${f(46 - i * 2.2)}"/>` }
    return svg('0 0 1040 900', 'a-giant', `<g fill="none" stroke="#120a17" stroke-linecap="round">${Array.from({ length: 11 }, (_, i) => arm(i)).join('')}</g>
      <path d="M250 900C200 620 260 400 330 240 380 110 450 40 530 36 620 40 680 120 724 250 790 420 850 640 800 900Z" fill="#120a17"/>
      <path d="M392 420C430 350 620 350 660 420 676 500 650 590 526 596 404 590 376 500 392 420Z" fill="#33101c"/><g fill="#ead9a0">${Array.from({ length: 11 }, (_, i) => { const X = 402 + i * 23, u = 26 * Math.sin((i + 0.5) / 11 * Math.PI); return `<path d="M${X} ${f(420 - u)}h20l-10 ${f(34 + some(i) * 22)}zM${X} ${f(536 + u * 1.6)}h20l-10 ${f(-30 - some(i + 7) * 20)}z"/>` }).join('')}</g>
      <g fill="#c8262c">${Array.from({ length: 34 }, (_, i) => { const y = 90 + some(i) * 760, half = 60 + (y - 40) * 0.24, X = 526 + (some(i + 50) - 0.5) * 2 * half; return y > 350 && y < 620 && X > 370 && X < 690 ? '' : `<ellipse cx="${f(X)}" cy="${f(y)}" rx="${f(7 + some(i + 20) * 9)}" ry="${f(4 + some(i + 20) * 5)}"/>` }).join('')}</g>${crowd(120, 892)}`)
  }
  if (who === 'fire') {
    const wing = (s: number) => [['#7c2418', 1], ['#c4481c', 0.84], ['#f08a2a', 0.66], ['#ffc65c', 0.46]].map(([c, k]) => `<g transform="translate(520 380) scale(${s * Number(k)} ${k})" fill="${c}"><path d="M30 20C140 -190 300 -330 500 -360 470 -300 480 -270 520 -250 470 -220 460 -190 500 -150 440 -130 420 -100 450 -50 390 -50 360 -20 380 40 320 20 280 50 290 110 230 80 190 110 180 170 130 130 70 110 30 120Z"/></g>`).join('')
    return svg('0 0 1040 900', 'a-giant', `${wing(1)}${wing(-1)}<g fill="#3a1016"><circle cx="520" cy="250" r="42"/><path d="M448 318C480 296 560 296 592 318L604 540 572 870H526L520 640 514 870H468L436 540Z"/></g><path d="M506 420h28v-26h-28zM462 420h116v16H462zM508 436h24l-6 420-6 26-6-26z" fill="#ffe7a8"/><g fill="#3a1016"><circle cx="500" cy="408" r="17"/><circle cx="540" cy="408" r="17"/></g>${crowd(840, 892)}`)
  }
  const horn = (s: number) => { const p = (d: string, w: number, c: string) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; const d = 'M22 -10C70 -60 60 -130 130 -170M84 -120C140 -120 170 -90 230 -110M130 -170C190 -190 200 -240 260 -250M130 -170C120 -220 150 -250 140 -300M60 -66C100 -60 120 -40 170 -50M196 -208C240 -200 260 -180 310 -190'; return `<g transform="translate(400 330) scale(${s} 1)">${p(d, 17, s > 0 ? '#f3ece2' : '#2b2230')}${p(d, 4, '#58b8ff')}</g>` }
  return svg('0 0 1040 900', 'a-giant', `<g fill="none" stroke="#b9d3e8" stroke-width="2.500">${Array.from({ length: 9 }, (_, i) => `<ellipse cx="400" cy="${60 + i * 5}" rx="${40 + i * 21}" ry="${f(9 + i * 4.6)}" stroke-dasharray="${i % 2 ? '3 13' : '16 9'}"/>`).join('')}</g>
    <path d="M372 400C376 520 392 600 470 640 600 600 800 610 880 680 910 760 900 830 896 900H852L842 770 800 760 790 900H748L740 770C660 790 600 780 560 768L552 900H510L500 760 470 900H430L438 720C360 640 340 520 340 400Z" fill="#c4d2a4"/><path d="M438 720C360 640 340 520 340 400L352 398C360 520 380 620 470 690Z" fill="#a6b688"/>
    <path d="M400 300C446 300 456 350 440 400 430 440 416 462 400 462 384 462 370 440 360 400 344 350 354 300 400 300Z" fill="#e9dcc8"/><g fill="#2b2230"><ellipse cx="382" cy="366" rx="6" ry="9"/><ellipse cx="418" cy="366" rx="6" ry="9"/><path d="M388 432h24v4h-24z"/></g>${horn(1)}${horn(-1)}${crowd(110, 892)}`)
}

/** What was left on the ground. */
export const crater = (): string => svg('0 0 900 260', 'a-crater', '<path d="M0 90C140 70 240 84 330 74 520 56 720 88 900 72V260H0Z" fill="#d9b98c"/><ellipse cx="450" cy="150" rx="330" ry="66" fill="#c29a69"/><ellipse cx="450" cy="156" rx="300" ry="54" fill="#5d3a3c"/><path d="M150 158C190 110 330 100 450 101 570 100 710 110 750 158 690 132 560 122 450 122 340 122 210 132 150 158Z" fill="#94694f"/><ellipse cx="450" cy="178" rx="190" ry="24" fill="#38203f"/>')

/** The dream whale, over the bay. */
export const whale = (): string => svg('0 0 900 330', 'a-whale', '<g fill="#8f7fa8"><path d="M130 150C190 70 360 40 520 66 620 84 690 128 742 122 776 116 790 84 830 66 832 100 826 124 800 142 830 152 846 170 856 200 812 198 780 178 744 166 660 200 520 236 360 226 230 218 150 196 130 150Z"/><path d="M372 220C390 260 430 282 476 286 470 256 452 232 436 222Z"/></g><path d="M130 150C220 172 380 176 520 160 470 200 400 222 330 222 220 214 150 194 130 150Z" fill="#c9bcd6"/><circle cx="216" cy="146" r="5" fill="#2f1a35"/><g stroke="#2f1a35" stroke-width="4" fill="none"><path d="M0 312H900M250 312V246M650 312V246M60 312Q180 290 250 248 450 330 650 248 720 290 840 312"/></g>')
