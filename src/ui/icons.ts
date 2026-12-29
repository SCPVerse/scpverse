// Authored icon set: 20px grid, 1.5 stroke, square caps. Decorative by default.
const wrap = (body: string, cls = '') =>
  `<svg class="icon ${cls}" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true" focusable="false">${body}</svg>`

export const icons = {
  find: wrap('<circle cx="8.8" cy="8.8" r="5.3"/><path d="M13 13l4 4"/>'),
  gear: wrap('<path d="M2.5 6h7M14 6h3.5M2.5 14H6M10.5 14h7"/><circle cx="11.8" cy="6" r="2.2"/><circle cx="8.2" cy="14" r="2.2"/>'),
  file: wrap('<path d="M4.5 2.5h7l4 4v11h-11z"/><path d="M7.5 10h5M7.5 13h5"/>'),
  site: wrap('<path d="M3 17.5v-15h14v15zM3 7.5h14M3 12.5h14M8 2.5v5M12 7.5v5M8 12.5v5"/>'),
  start: wrap('<path d="M5 17V3.5"/><path d="M5 4h10l-2.6 3.5L15 11H5z"/>'),
  shield: wrap('<path d="M10 2.5l6.5 2.3v5c0 4-3 6.5-6.5 7.7-3.5-1.2-6.5-3.7-6.5-7.7v-5z"/>'),
  folder: wrap('<path d="M2.5 5h5l2 2.5h8v9h-15z"/>'),
  soundOn: wrap('<path d="M3 8h3l4-3.5v11L6 12H3z"/><path d="M13 7.5c1 .7 1.5 1.5 1.5 2.5s-.5 1.8-1.5 2.5"/><path d="M15 5c1.8 1.3 2.7 3 2.7 5S16.8 13.7 15 15"/>'),
  soundOff: wrap('<path d="M3 8h3l4-3.5v11L6 12H3z"/><path d="M13.5 7.5l4 5M17.5 7.5l-4 5"/>'),
  radio: wrap('<rect x="2.5" y="7.5" width="15" height="9"/><path d="M5 7.5L14.5 3M11 10.5h4M11 13.5h4"/><circle cx="6.8" cy="12" r="2"/>'),
  cc: wrap('<path d="M2.5 4.5h15v11h-15z"/><path d="M5.5 11.5h4M12 11.5h2.5M5.5 8.5H8M10.5 8.5h4"/>'),
  calm: wrap('<path d="M2.5 8c2-1.6 3.5-1.6 5 0s3 1.6 5 0 3.5-1.6 5 0"/><path d="M2.5 12.5c2-1.6 3.5-1.6 5 0s3 1.6 5 0 3.5-1.6 5 0"/>'),
  sun: wrap('<circle cx="10" cy="10" r="3.4"/><path d="M10 1.8v2.4M10 15.800v2.400M1.800 10h2.400M15.800 10h2.400M4.200 4.200l1.700 1.700M14.100 14.100l1.700 1.700M15.800 4.200l-1.700 1.700M5.900 14.100l-1.700 1.700"/>'),
  moon: wrap('<path d="M16.200 12.200A6.800 6.800 0 0 1 7.800 3.800a6.800 6.800 0 1 0 8.400 8.400z"/>'),
  auto: wrap('<circle cx="10" cy="10" r="7"/><path d="M10 3a7 7 0 0 1 0 14z" fill="currentColor"/>'),
  badge: wrap('<path d="M4 5.500h12v12H4zM8 2.500h4v3H8z"/><circle cx="10" cy="10" r="1.800"/><path d="M7 15c.4-1.600 1.500-2.400 3-2.400s2.600.8 3 2.400"/>'),
  globe: wrap('<circle cx="10" cy="10" r="7"/><path d="M3 10h14"/><path d="M10 3c2 2 3 4.3 3 7s-1 5-3 7c-2-2-3-4.3-3-7s1-5 3-7z"/>'),
  flat: wrap('<rect x="2.5" y="5" width="15" height="10"/><path d="M2.5 10h15M7.5 5v10M12.5 5v10"/>'),
  pause: wrap('<path d="M7 5v10M13 5v10"/>'),
  play: wrap('<path d="M6.5 4.5l9 5.5-9 5.5z"/>'),
  back: wrap('<path d="M16 10H4.5"/><path d="M9 5.5L4.5 10 9 14.5"/>'),
  walk: wrap('<circle cx="11" cy="3.6" r="1.9"/><path d="M10.6 7.2L9 12l3 2.6.6 4M9 12l-2.6 6.4M10.6 7.2L7 9.4l-.8 2.8M10.6 7.2l1.8 3 3 .9"/>'),
  external: wrap('<path d="M8 4.5H4.5v11h11V12"/><path d="M11 4.5h4.5V9M15.5 4.5L9 11"/>'),
  close: wrap('<path d="M5 5l10 10M15 5L5 15"/>'),
  arrow: wrap('<path d="M4.5 10h11"/><path d="M11 5.5l4.5 4.5-4.5 4.5"/>'),
  eye: wrap('<path d="M2 10c2.2-3.6 4.9-5.4 8-5.4s5.8 1.8 8 5.4c-2.2 3.6-4.9 5.4-8 5.4S4.2 13.6 2 10z"/><circle cx="10" cy="10" r="2.4"/>'),
  target: wrap('<circle cx="10" cy="10" r="5.5"/><path d="M10 1.5v4M10 14.5v4M1.5 10h4M14.5 10h4"/>'),
}
