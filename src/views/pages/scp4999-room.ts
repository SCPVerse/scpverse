// SCP-4999: the room, drawn. Two sheets of SVG with the same measures: what is outside the glass, and the room in
// front of it with a hole where the window is. Between them the page runs the rain.
/** Everything is placed on one sheet, 1600 wide; the page decides which part of it a screen sees. */
export const WIN = { x: 380, y: -460, w: 540, h: 930 }
export const HAND = { x: 846, y: 598 }

const lights: [number, number, number, string, number][] = [
  [430, 330, 26, '#e8b36a', 0.55], [486, 372, 16, '#f3d9a4', 0.5], [540, 300, 34, '#c9744a', 0.35], [602, 384, 20, '#f0c987', 0.5], [664, 340, 14, '#a9d0d8', 0.5],
  [700, 402, 30, '#e09a58', 0.4], [820, 352, 24, '#f0cf94', 0.45], [872, 396, 18, '#d98a55', 0.5], [780, 280, 12, '#bfe0e2', 0.4], [452, 210, 10, '#f3d9a4', 0.35], [860, 240, 12, '#e8b36a', 0.3],
]
const roofs = (y: number, seed: number) => {
  let d = `M340 520V${y}`
  let px = 340
  for (let i = 0; px < 960; i++) {
    const w = 34 + ((i * 37 + seed * 53) % 58)
    const h = (i * 71 + seed * 31) % 96
    d += `V${y - h}H${(px += w)}`
  }
  return `${d}V520Z`
}
/** Lit windows far away. A few go out during the night. */
const panes = Array.from({ length: 26 }, (_, i) => `<rect x="${392 + ((i * 97) % 510)}" y="${268 + ((i * 53) % 170)}" width="6" height="9" fill="${i % 4 ? '#f0cf94' : '#cfe4e4'}" opacity="${0.35 + (i % 3) * 0.2}"/>`).join('')

export const OUTSIDE = `<defs>
  <linearGradient id="v-n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f2033"/><stop offset=".55" stop-color="#21425a"/><stop offset="1" stop-color="#3b6172"/></linearGradient>
  <linearGradient id="v-d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d98b0"/><stop offset=".45" stop-color="#d9b9a8"/><stop offset=".8" stop-color="#f6cf9c"/><stop offset="1" stop-color="#ffe6bd"/></linearGradient>
  <filter id="v-b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>
  <radialGradient id="v-s"><stop offset="0" stop-color="#fff6dc"/><stop offset=".3" stop-color="#ffe2a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffd08a" stop-opacity="0"/></radialGradient>
  <linearGradient id="v-c" x1="0" x2="1"><stop offset="0" stop-color="#fff3d2" stop-opacity="0"/><stop offset=".5" stop-color="#fff3d2" stop-opacity=".62"/><stop offset="1" stop-color="#fff3d2" stop-opacity="0"/></linearGradient></defs>
  <rect x="340" y="-480" width="620" height="1000" fill="url(#v-n)"/>
  <rect class="v-dawn" x="340" y="-480" width="620" height="1000" fill="url(#v-d)"/>
  <circle class="v-dawn v-sun" cx="560" cy="398" r="210" fill="url(#v-s)"/>
  <path d="${roofs(330, 2)}" fill="#1b3547" opacity=".8"/><path d="${roofs(392, 5)}" fill="#12283a"/>
  <g class="v-city"><g>${panes}</g><g filter="url(#v-b)">${lights.map(([a, b, r, c, o]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${c}" opacity="${o}"/>`).join('')}</g></g>
  <rect class="v-car" x="60" y="-480" width="300" height="1000" fill="url(#v-c)" opacity="0"/>`

const fold = (a: number, w: number, n: number, col: string[]) => Array.from({ length: n }, (_, i) => `<path d="M${a + (i * w) / n} -470C${a + (i * w) / n + 5} -100 ${a + (i * w) / n - 5} 200 ${a + (i * w) / n + 2} 486H${a + ((i + 1) * w) / n + 2}C${a + ((i + 1) * w) / n - 4} 200 ${a + ((i + 1) * w) / n + 4} -100 ${a + ((i + 1) * w) / n} -470Z" fill="${col[i % col.length]}"/>`).join('')

/** Her head in profile, looking left. She lies back on two pillows. */
const HEAD = `<g class="v-head" transform="translate(1066 432) rotate(41 90 100) scale(.9)">
  <path d="M112 150C120 176 140 200 168 214L96 236C84 214 76 196 70 180Z" fill="url(#v-skin2)"/>
  <path d="M74 22C54 32 45 50 43 68C42 76 45 80 43 86C38 96 27 106 24 114C23 119 30 121 36 122C38 125 33 128 32 132C32 135 37 136 40 138C36 140 34 144 36 148C38 152 40 153 39 158C37 168 42 178 56 181C78 184 100 176 116 158C134 136 140 96 128 62C116 34 96 18 74 22Z" fill="url(#v-skin)"/>
  <path d="M51 77C57 72 66 72 74 76" fill="none" stroke="#cbb7a4" stroke-width="4" stroke-linecap="round"/>
  <g class="v-eye-o"><path d="M50 93C56 89 66 88 73 93C66 97 56 98 50 93Z" fill="#ead9c6"/><circle cx="57.5" cy="93" r="3.6" fill="#3a3a38"/><path d="M48 92.500C55 87 67 86 75 93" fill="none" stroke="#7a5b4a" stroke-width="2.6" stroke-linecap="round"/></g>
  <path class="v-eye-c" d="M49 91C56 98 67 98 75 92" fill="none" stroke="#7a5b4a" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M76 88q7 2 11-1M77 95q7 4 12 3M50 104q-6 10-14 14M58 118C62 126 62 134 58 142M66 62q-12-3-20 0" fill="none" stroke="#a87c62" stroke-opacity=".5" stroke-width="1.7" stroke-linecap="round"/>
  <path d="M38 137.5C45 139 51 137 55 133" fill="none" stroke="#94604e" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M80 118q12 16-6 34" fill="none" stroke="#c78f74" stroke-opacity=".34" stroke-width="9" stroke-linecap="round"/>
  <path d="M104 96C98 88 112 80 118 92C122 104 114 118 107 116C102 114 110 106 104 96Z" fill="#c9987c"/>
  <path d="M60 28C78 4 122 2 146 34C172 66 170 122 146 150C132 166 120 160 122 146C126 128 124 116 119 98C112 80 104 74 98 60C88 54 70 48 60 28Z" fill="url(#v-hair)"/>
  <path d="M70 26C100 20 134 40 140 78M80 40C112 40 134 70 136 112M96 56C118 66 130 96 130 134" fill="none" stroke="#9eabb0" stroke-opacity=".6" stroke-width="2"/>
  <path d="M62 30C56 38 58 48 52 56M100 60C104 72 100 78 104 86" fill="none" stroke="#e9ecea" stroke-width="2" stroke-linecap="round"/>
  <circle cx="160" cy="92" r="27" fill="#ccd3d2"/><path d="M146 80q16-8 26 6M144 96q14-10 30 0M150 110q12-8 22 0" fill="none" stroke="#93a2a8" stroke-width="2"/>
  <g class="v-hers"><path d="M36 137L-6 143" stroke="#f4efe2" stroke-width="5"/><path d="M-6 143l-7 1" stroke="#c9b59a" stroke-width="5"/><circle class="v-ember" cx="-13" cy="144" r="4" fill="#ff9a4a"/></g></g>`

/** The one who comes. Against the window: dark cloth, a white collar, and a face the light never quite reaches. */
const HIM = `<g class="v-him">
  <path d="M575 640C572 520 578 452 606 424C632 402 668 398 690 388L752 384C786 394 812 408 826 440C842 486 846 560 850 640Z" fill="url(#v-suit)"/>
  <path d="M690 392C688 372 690 356 688 338L750 340C750 360 752 372 756 390L730 432Z" fill="#1c2a34"/>
  <path d="M686 388L728 446L760 386L752 372L728 402L692 374Z" fill="#a9bcc4"/><path d="M724 410l10-2 6 14-6 70-11-1-4-68z" fill="#0c141b"/>
  <path d="M686 386C676 392 668 398 664 402L712 486L728 446ZM758 384C770 388 778 392 784 398L744 484L728 446Z" fill="#16222c"/><path d="M664 402L712 486L728 548M784 398L744 484L728 548" fill="none" stroke="#33485a" stroke-width="1.6"/>
  <g class="v-hhead" transform="rotate(9 724 352)"><path d="M668 300C664 254 694 226 730 228C766 230 784 252 783 276C783 284 786 288 791 298C794 304 792 307 787 308C788 313 789 315 786 318C788 321 788 324 785 327C785 340 780 350 764 351C750 351 742 350 734 354C712 366 684 352 676 330Z" fill="url(#v-face)"/>
    <path d="M664 304C652 252 684 216 728 218C764 218 784 236 784 256C766 250 744 252 734 262C730 276 726 284 722 290C716 286 708 292 710 302C710 312 704 326 694 338C680 336 668 322 664 304Z" fill="#0d161d"/>
    <path d="M784 256C785 270 783 280 788 290L792 301C793 306 789 308 787 309C789 314 788 317 786 318C788 322 787 326 785 328C785 340 779 350 764 351" fill="none" stroke="#e8b987" stroke-opacity=".62" stroke-width="2.2" class="v-warm"/>
    <path d="M664 300C654 252 686 217 728 218" fill="none" stroke="#7fa6b8" stroke-opacity=".6" stroke-width="2"/>
    <path d="M760 283q9-3 16 1" stroke="#05090c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M757 275q10-6 22-2" stroke="#0b1319" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <g class="v-his"><path d="M785 322L822 330" stroke="#dcd6c8" stroke-width="4.6"/><circle class="v-ember" cx="824" cy="330.500" r="3.800" fill="#ff9a4a"/></g></g>
  <path d="M575 600C572 520 578 452 606 424" fill="none" stroke="#7fa6b8" stroke-opacity=".5" stroke-width="2"/></g>`
/** His arm lies over the blanket, so it goes in front of the bed. Two places: in his pocket, and on her hand. */
const ARM = `<g class="v-arm"><path d="M796 414C834 430 850 476 858 520C862 548 862 566 858 588L818 592C808 566 796 540 786 516Z" fill="url(#v-suit)"/><path d="M800 416C836 432 851 478 859 524" fill="none" stroke="#e8b987" stroke-opacity=".34" stroke-width="2" class="v-warm"/>
  <path d="M816 586L860 582L861 594L818 598Z" fill="#a9bcc4"/><path d="M820 596C826 590 852 588 860 594C870 600 884 606 890 612C893 617 888 620 882 618C888 622 884 627 878 624C880 629 874 631 868 627C866 631 858 630 854 626C840 626 826 618 820 608Z" fill="#8f7a6b"/><path d="M882 618L866 608M878 624L860 613M868 627L852 616" stroke="#5c4a40" stroke-width="1.500" fill="none"/></g>
  <g class="v-give"><path d="M796 414C836 428 866 452 900 480L884 520C850 508 812 500 786 500Z" fill="url(#v-suit)"/><path d="M892 474l12 8-16 40-12-6z" fill="#a9bcc4"/><path d="M900 486C914 486 930 494 938 502C940 508 934 512 926 510C930 516 922 520 914 516C906 522 894 520 888 514Z" fill="#8f7a6b"/>
    <path d="M922 478h30l4 36h-30z" fill="#d8d2c0"/><path d="M922 478h30l1.300 12h-30z" fill="#7b2d2b"/><path d="M930 478v-14M937 478v-9" stroke="#f4efe2" stroke-width="4.500"/></g>`

export const ROOM = `<defs>
  <linearGradient id="v-wall" x1="0" x2="1"><stop offset="0" stop-color="#1a2a38"/><stop offset=".55" stop-color="#243948"/><stop offset="1" stop-color="#1c2b37"/></linearGradient>
  <radialGradient id="v-glow"><stop offset="0" stop-color="#ffd8a0"/><stop offset=".4" stop-color="#ffd8a0" stop-opacity=".45"/><stop offset="1" stop-color="#ffd8a0" stop-opacity="0"/></radialGradient>
  <radialGradient id="v-lamp" cx="1196" cy="330" r="620" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd39a" stop-opacity=".95"/><stop offset=".16" stop-color="#f2b274" stop-opacity=".6"/><stop offset=".45" stop-color="#c98458" stop-opacity=".2"/><stop offset="1" stop-color="#c98458" stop-opacity="0"/></radialGradient>
  <linearGradient id="v-day" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="#ffdba6" stop-opacity=".2"/><stop offset=".6" stop-color="#ffc58c" stop-opacity=".42"/><stop offset="1" stop-color="#ffc58c" stop-opacity=".1"/></linearGradient>
  <linearGradient id="v-skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0cbab"/><stop offset=".6" stop-color="#dcab8b"/><stop offset="1" stop-color="#a87860"/></linearGradient>
  <linearGradient id="v-skin2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b98b70"/><stop offset="1" stop-color="#8d6755"/></linearGradient>
  <linearGradient id="v-hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f4ec"/><stop offset="1" stop-color="#a9b5b9"/></linearGradient>
  <linearGradient id="v-suit" x1="0" x2="1"><stop offset="0" stop-color="#0c151c"/><stop offset=".7" stop-color="#121e27"/><stop offset="1" stop-color="#1d2a33"/></linearGradient>
  <linearGradient id="v-face" x1="0" x2="1"><stop offset="0" stop-color="#121c23"/><stop offset=".62" stop-color="#2a2f33"/><stop offset="1" stop-color="#7a5c4a"/></linearGradient>
  <linearGradient id="v-sheet" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4d6573"/><stop offset=".5" stop-color="#7d919a"/><stop offset="1" stop-color="#cdbfa9"/></linearGradient>
  <linearGradient id="v-blan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#27424f"/><stop offset=".55" stop-color="#3f6470"/><stop offset="1" stop-color="#7f8d83"/></linearGradient>
  <linearGradient id="v-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#294450"/><stop offset="1" stop-color="#101c26"/></linearGradient>
  <linearGradient id="v-pil" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#fbf0dc"/><stop offset="1" stop-color="#9fa8a6"/></linearGradient>
  <linearGradient id="v-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14222d"/><stop offset="1" stop-color="#0f1a23"/></linearGradient>
  <filter id="v-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter></defs>
  <path fill="url(#v-wall)" fill-rule="evenodd" d="M-400-900H2000V900H-400ZM${WIN.x} ${WIN.y}V${WIN.y + WIN.h}H${WIN.x + WIN.w}V${WIN.y}Z"/>
  <path d="M-400 690H2000V1700H-400Z" fill="url(#v-floor)"/><path d="M-400 672H2000V690H-400Z" fill="#2c4352"/>
  <rect class="v-warm" x="-400" y="-900" width="2400" height="1590" fill="url(#v-lamp)" opacity=".5" mask="url(#v-nowin)"/>
  <mask id="v-nowin" maskUnits="userSpaceOnUse" x="-400" y="-900" width="2400" height="2600"><path fill="#fff" d="M-400-900H2000V1700H-400Z"/><path fill="#000" d="M${WIN.x} ${WIN.y}h${WIN.w}v${WIN.h}h-${WIN.w}z"/></mask>
  <path class="v-dawn" d="M920 60L1500 250V690H920Z" fill="url(#v-day)" filter="url(#v-soft)"/>
  <g class="v-curt is-l">${fold(352, 70, 5, ['#5d7480', '#4b626f', '#6b828c'])}</g>
  <g fill="#33495a"><path d="M${WIN.x - 14} ${WIN.y - 14}h${WIN.w + 28}v14h-${WIN.w + 28}z"/><path d="M${WIN.x + WIN.w / 2 - 7} ${WIN.y}h14v${WIN.h}h-14z"/><path d="M${WIN.x} 96h${WIN.w}v11h-${WIN.w}zM${WIN.x} -200h${WIN.w}v11h-${WIN.w}z"/><path d="M${WIN.x - 12} ${WIN.y}h12v${WIN.h}h-12zM${WIN.x + WIN.w} ${WIN.y}h12v${WIN.h}h-12z"/></g>
  <path d="M${WIN.x - 34} 470h${WIN.w + 68}v20h-${WIN.w + 68}z" fill="#4a6272"/><path d="M${WIN.x - 34} 490h${WIN.w + 68}v8h-${WIN.w + 68}z" fill="#16242f"/>
  <g fill="#1f3342" stroke="#142430" stroke-width="3">${Array.from({ length: 13 }, (_, i) => `<rect x="${412 + i * 37}" y="512" width="26" height="150" rx="10"/>`).join('')}</g>
  <g class="v-curt is-r">${fold(610, 330, 11, ['#6b828d', '#566d7a', '#7a909a', '#5f7683'])}</g>
  <path d="M330-478h640" stroke="#8a7a62" stroke-width="9" stroke-linecap="round"/>
  <!-- the lamp over the bed, a call button, a glass, a saucer -->
  <path d="M1262 226h16v96h-16z" fill="#3a5060"/><path d="M1270 250H1200" stroke="#3a5060" stroke-width="9"/><path d="M1160 296L1178 244H1222L1240 296Z" fill="#c9a77c"/><path class="v-warm" d="M1160 296L1178 244H1222L1240 296Z" fill="#ffe2b0"/><ellipse class="v-warm" cx="1200" cy="297" rx="40" ry="7" fill="#fff4d8"/>
  <path class="v-warm" d="M1160 298H1240L1400 640H1000Z" fill="#ffd8a0" opacity=".2" filter="url(#v-soft)"/>
  <g fill="none" stroke="#51697a" stroke-width="10"><path d="M1346 800V424a22 22 0 0 1 22-22h20"/><path d="M1346 470h40M1346 540h40"/></g>
  <g><path d="M1400 560h150v14h-150zM1412 574h126v240h-126z" fill="#2b4150"/><path d="M1412 650h126" stroke="#1a2b37" stroke-width="4"/><path d="M1432 506h34l-4 54h-26z" fill="#a9c6cc" opacity=".45"/><path d="M1434 526h30l-3 34h-24z" fill="#cfe4e4" opacity=".4"/></g>
  <ellipse cx="850" cy="842" rx="560" ry="34" fill="#070d13" opacity=".75" filter="url(#v-soft)"/>
  ${HIM}
  <!-- the bed -->
  <path d="M352 800V520a12 12 0 0 1 24 0V800M1334 700h16v104h-16z" fill="#46606f"/><path d="M344 584h40M344 540h40" stroke="#46606f" stroke-width="8"/>
  <path d="M372 640H1342V742C1342 752 1336 756 1326 756H388C378 756 372 752 372 742Z" fill="#1a2c38"/>
  <path d="M1040 640C1030 560 1052 520 1096 500C1160 478 1270 452 1324 476C1352 490 1350 600 1340 646Z" fill="url(#v-pil)"/><path d="M1072 566C1130 520 1240 500 1336 516M1300 480C1280 540 1290 600 1330 640" fill="none" stroke="#a89a86" stroke-opacity=".5" stroke-width="3"/><path d="M1050 640C1060 590 1110 560 1190 556C1260 554 1320 572 1342 604V646Z" fill="#d9ccb6"/>
  ${HEAD}
  <g class="v-breath"><path d="M372 652C372 606 384 580 410 566C436 552 462 572 500 586C580 606 640 580 720 578C800 576 860 590 930 572C990 556 1040 560 1078 580C1100 594 1108 622 1104 652Z" fill="url(#v-blan)"/>
    <path d="M948 568C1000 552 1050 560 1082 582C1102 596 1110 622 1104 652L1010 652C1000 616 980 588 948 568Z" fill="url(#v-sheet)"/><path d="M960 574C992 594 1010 622 1018 650" fill="none" stroke="#8d9a98" stroke-width="3"/>
    <path d="M410 566C430 596 424 626 414 650M500 586C540 610 560 630 566 650M700 580C690 606 690 630 700 650M600 594C640 602 660 620 668 646" fill="none" stroke="#1e3946" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/><path d="M420 566C450 562 470 580 502 590C580 610 650 584 722 582C800 580 860 594 930 576" fill="none" stroke="#a7c2c6" stroke-opacity=".34" stroke-width="3"/></g>
  <path d="M368 640C600 652 900 652 1108 640L1112 716C1100 740 1060 726 1010 734C900 750 800 730 700 738C590 746 480 728 372 744Z" fill="url(#v-side)"/><path d="M470 648C476 690 466 710 470 734M690 650C684 690 694 706 688 736M900 650C908 690 898 712 902 740" fill="none" stroke="#0f1e29" stroke-opacity=".6" stroke-width="4"/>
  <!-- her arm and hand -->
  <path d="M1066 596C1020 604 960 600 906 604L900 626C960 634 1030 632 1078 626Z" fill="#b9c0b8"/><path d="M1060 598C1010 606 960 602 908 606" fill="none" stroke="#f0e2c8" stroke-opacity=".5" stroke-width="3"/>
  <g class="v-hand"><path d="M910 604C894 598 876 594 862 598C846 602 826 606 818 612C814 617 819 621 826 619C818 624 822 630 830 627C826 632 832 636 840 632C842 637 850 637 856 633C872 634 894 630 906 626Z" fill="url(#v-skin)"/><path d="M826 619L846 612M830 627L850 619M840 632L856 624" stroke="#94664f" stroke-width="1.800" fill="none"/><path d="M864 604q14 0 26 6M868 612q12-1 22 4" stroke="#8fa0ad" stroke-opacity=".6" stroke-width="2" fill="none"/></g>
  <circle class="v-touch" cx="${HAND.x + 10}" cy="${HAND.y + 14}" r="190" fill="url(#v-glow)" opacity="0"/>
  ${ARM}
  <g class="v-you"><path d="M742 880C752 800 776 728 800 690L856 708C842 760 836 820 838 880Z" fill="#1d3442"/><path d="M742 880C752 800 776 728 800 690" fill="none" stroke="#86a6b2" stroke-opacity=".5" stroke-width="2.500"/><path d="M798 694L804 682L862 700L857 712Z" fill="#c4cec8"/><path d="M808 686C806 668 814 652 826 642C824 632 832 622 842 622C850 618 860 620 864 626C872 624 880 630 879 638C888 640 890 650 884 656C884 672 872 692 858 700Z" fill="#7c6353"/><path d="M842 622C844 634 846 640 852 650M864 626C864 638 866 642 870 652M826 642C832 648 836 654 838 662" stroke="#4e3d33" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M808 686C806 668 814 652 826 642C824 632 832 622 842 622C850 618 860 620 864 626C872 624 880 630 879 638" fill="none" stroke="#e8b987" stroke-opacity=".5" stroke-width="2" class="v-warm"/></g>
  <g class="v-saucer"><ellipse cx="1000" cy="646" rx="40" ry="9" fill="#dfe5e0"/><ellipse cx="1000" cy="644" rx="27" ry="5" fill="#a5b2b0"/><path d="M990 642L1030 634" stroke="#f4efe2" stroke-width="5"/><path d="M984 643l8-1.500" stroke="#8d8478" stroke-width="5"/></g>
  <g class="v-tag"><path d="M352 560C330 580 318 596 316 612" fill="none" stroke="#d8cbb0" stroke-width="2.500"/><g transform="rotate(6 316 612)"><path d="M272 632l24-26h40l24 26v66h-88z" fill="#ecdcb2"/><circle cx="316" cy="620" r="6" fill="#1a2c38"/><text x="316" y="661" text-anchor="middle" font-family="Sofia Sans, sans-serif" font-size="23" font-weight="640" fill="#26384a">Celeste</text><path d="M286 676h60" stroke="#a48f62" stroke-width="2"/></g></g>
  <g class="v-chair" fill="#0b141c"><path d="M612 706C660 692 750 692 798 706L806 822H604Z"/><path d="M600 1010L616 812H634L626 1010ZM810 1010L794 812H776L784 1010Z"/><path d="M590 838H820V872H590Z"/><path d="M612 706C660 692 750 692 798 706" fill="none" stroke="#6f8d9c" stroke-opacity=".75" stroke-width="3"/><path d="M640 712V826M705 706V826M770 712V826" stroke="#1c2e3a" stroke-width="5"/></g>
  <path class="v-dawn v-wash is-b" d="M-400-900H2000V1700H-400Z" fill="#fff1d8" opacity=".1"/>
  <path class="v-dawn v-wash" d="M-400-900H2000V1700H-400Z" fill="#ffc894" opacity=".1"/>`

/** What she remembers, drawn with a finger on the wet glass. Each fits a box of 200 by 170. */
export const SIGNS: string[] = [
  // a suitcase with a label
  'M30 62H170V150H30ZM76 62C76 38 124 38 124 62M54 62V150M146 62V150M100 84C92 96 92 104 96 116L112 112C114 100 110 92 100 84Z',
  // an umbrella, shut
  'M100 14V34M100 34C84 60 80 90 96 132L100 146L104 132C120 90 116 60 100 34M100 34V132M100 146V152C100 166 80 166 80 152',
  // a cello behind a desk
  'M100 8V66M92 14H108M92 24H108M100 60C74 60 72 86 84 96C92 102 88 110 80 116C62 130 72 164 100 164C128 164 138 130 120 116C112 110 108 102 116 96C128 86 126 60 100 60M94 66V134M106 66V134M86 112V126M114 112V126M88 136H112',
  // coats on hooks, and notes between them
  'M10 20H190M40 20V32C22 40 20 60 20 120H60C60 60 58 40 40 32M160 20V32C142 40 140 60 140 120H180C180 60 178 40 160 32M92 120V72L118 64V112M92 120C92 128 78 128 78 120C78 112 92 112 92 120M118 112C118 120 104 120 104 112C104 104 118 104 118 112',
  // a fern on a balcony
  'M70 130H130L122 162H78ZM100 130C98 90 90 50 60 34M100 130C102 96 116 66 148 54M100 130C98 104 76 86 40 88M100 130C104 108 130 98 164 106M84 66L70 74M90 82L76 92M78 52L64 58M112 82L124 92M122 68L136 78M76 98L70 110M58 92L54 104M130 108L132 120M148 108L150 118',
  // two glasses, one of them full
  'M34 30H86C86 70 78 88 60 90C42 88 34 70 34 30M60 90V148M38 150H82M114 30H166C166 70 158 88 140 90C122 88 114 70 114 30M140 90V148M118 150H162M118 48H162',
  // a label with string
  'M56 60L100 26L144 60V158H56ZM100 50A6 6 0 1 0 100.100 50M100 44C104 22 128 6 156 12',
]
