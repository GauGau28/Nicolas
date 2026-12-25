/* ILLUSTRATIONS : icônes, chien, décors, médailles */

const F = 'fill="currentColor" stroke="none"';
const ICONS = {
  paw: `<g ${F}><ellipse cx="6" cy="11" rx="2.1" ry="2.8"/><ellipse cx="10" cy="6.4" rx="2.1" ry="2.9"/><ellipse cx="14.6" cy="6.4" rx="2.1" ry="2.9"/><ellipse cx="18.4" cy="11" rx="2.1" ry="2.8"/><path d="M12.2 11.4c3 0 5.6 3 5.6 5.7 0 2-1.500 2.900-3 2.900-1.100 0-1.700-.5-2.600-.5s-1.500.5-2.600.5c-1.500 0-3-.9-3-2.900 0-2.700 2.600-5.700 5.600-5.700z"/></g>`,
  star: `<path ${F} d="M12 2.600l2.800 5.900 6.400.8-4.700 4.500 1.200 6.400-5.700-3.100-5.700 3.100 1.200-6.400L2.800 9.300l6.400-.8z"/>`,
  flame: `<path ${F} d="M12.500 2c.6 3.400 5.900 6 5.900 11.700A6.400 6.400 0 0 1 12 20.500a6.400 6.400 0 0 1-6.400-6.600c0-2.700 1.500-4.500 2.700-6 .3 1.700 1 2.500 1.900 2.900C10 7.500 10.300 4.500 12.500 2z"/>`,
  heart: `<path ${F} d="M12 20.500C5 15.800 2.800 12.400 2.800 8.900A4.900 4.900 0 0 1 12 6.600a4.900 4.900 0 0 1 9.200 2.300c0 3.500-2.200 6.900-9.200 11.600z"/>`,
  bone: `<path ${F} d="M7.300 13.800l6.500-6.500a2.900 2.900 0 1 1 4.900-2 2.900 2.900 0 1 1-2 4.900l-6.500 6.500a2.900 2.900 0 1 1-4.900 2 2.900 2.900 0 1 1 2-4.900z"/>`,
  home: `<path d="M4 11l8-7 8 7v9h-5.500v-5h-5v5H4z"/>`,
  map: `<path d="M9 5L3.500 7.500v12L9 17l6 2.500 5.500-2.500V5L15 7.500zM9 5v12M15 7.500v12"/>`,
  book: `<path d="M12 7c-2-1.700-4.800-2-8-2v13c3.200 0 6 .3 8 2 2-1.700 4.800-2 8-2V5c-3.200 0-6 .3-8 2zM12 7v13"/>`,
  trophy: `<path d="M7.500 4h9v6a4.500 4.500 0 0 1-9 0zM7.500 6H4c0 3 1.200 5 4 5M16.500 6H20c0 3-1.200 5-4 5M12 14.500V18M8.500 20h7"/>`,
  dog: `<path d="M6 9L4.500 3.500 9.500 6h5l5-2.500L18 9c.8 1.300 1 2.700 1 4 0 4.200-3 7-7 7s-7-2.800-7-7c0-1.300.2-2.700 1-4z"/><g ${F}><circle cx="9.300" cy="12" r="1.200"/><circle cx="14.700" cy="12" r="1.200"/><ellipse cx="12" cy="15.500" rx="1.700" ry="1.200"/></g>`,
  play: `<path ${F} d="M7 4.200v15.600c0 .8.900 1.300 1.600.9l12-7.800c.6-.4.600-1.400 0-1.800l-12-7.800C7.900 2.900 7 3.400 7 4.200z"/>`,
  pause: `<g ${F}><rect x="6" y="4.500" width="4.300" height="15" rx="1.600"/><rect x="13.700" y="4.500" width="4.300" height="15" rx="1.600"/></g>`,
  check: `<path d="M5 12.500l4.700 4.700L19.500 7"/>`, x: `<path d="M6 6l12 12M18 6L6 18"/>`, plus: `<path d="M12 5v14M5 12h14"/>`,
  next: `<path d="M9 5l7 7-7 7"/>`, prev: `<path d="M15 5l-7 7 7 7"/>`, redo: `<path d="M19 12a7 7 0 1 1-2-5M19 3.500V8h-4.500"/>`,
  lock: `<path d="M7.500 11V8a4.500 4.500 0 0 1 9 0v3"/><rect ${F} x="5" y="10.500" width="14" height="10" rx="2.500"/>`,
  clock: `<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M9.500 2.500h5"/>`,
  bell: `<path d="M5.500 17c1.500-1.500 1.500-3 1.500-6a5 5 0 0 1 10 0c0 3 0 4.500 1.500 6zM10.300 20.300h3.400M12 3.500V6"/>`,
  sound: `<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>`,
  mute: `<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>`,
  eye: `<path d="M2.500 12.500C5 8 8.300 6 12 6s7 2 9.500 6.500C19 17 15.700 19 12 19s-7-2-9.500-6.500z"/><circle ${F} cx="12" cy="12.500" r="3"/>`,
  sit: `<path d="M12 3.500v9M8 9l4 4 4-4M4 19.500h16"/>`, down: `<path d="M12 3v11M7.500 10l4.500 4.500L16.500 10M4 17.500h16M7 21h10"/>`,
  hand: `<path d="M7.500 12.500V6.800a1.500 1.500 0 0 1 3 0V5a1.500 1.500 0 0 1 3 0v1.500a1.500 1.500 0 0 1 3 0V14c0 4-2 6.500-5.200 6.500-2.900 0-4-1.500-5.300-3.800l-2-3.500c-.6-1.300 1-2.400 2-1.300zM10.500 6.800V11M13.500 6.500V11"/>`,
  stay: `<path d="M8.500 3h7L21 8.500v7L15.500 21h-7L3 15.500v-7z"/><path d="M8 12h8"/>`,
  come: `<path d="M4 12h9M9.500 7.500L14 12l-4.500 4.500M15 4h2.500A2.500 2.500 0 0 1 20 6.500v11a2.500 2.500 0 0 1-2.500 2.500H15"/>`,
  ball: `<circle cx="12" cy="12" r="8.500"/><path d="M5.500 6.500c4 2 4 9 0 11M18.500 6.500c-4 2-4 9 0 11"/>`,
  walk: `<g ${F}><path d="M8.500 3.500c2 0 3 2 2.800 4.500-.2 2-.8 3-2.600 3S5.500 10 5.500 7.500s1-4 3-4zM6.300 12.500l4.300.2c0 1.800-.7 2.900-2.200 2.900s-2.200-1.300-2.100-3.100zM16 7.500c2 0 3 1.500 3 4s-1.400 3.500-3.200 3.500-2.400-1-2.600-3c-.2-2.500.8-4.500 2.800-4.500zM13.800 16.700l4.300-.2c.1 1.800-.6 3.100-2.100 3.100s-2.200-1.100-2.200-2.900z"/></g>`,
  leash: `<circle cx="7" cy="17" r="4"/><path d="M10 14.500c3-3 1-6 4-8.500 2-1.700 5-.8 5 1.500s-2.800 3-4 1.300"/>`,
  people: `<circle cx="8.500" cy="8" r="3.200"/><circle cx="16.500" cy="9" r="2.600"/><path d="M2.500 19.500c0-4 2.500-6 6-6s6 2 6 6M15.500 14.300c3.500-.4 6 1.700 6 5.200"/>`,
  moon: `<path ${F} d="M19.500 14.500A8.500 8.500 0 0 1 9.500 4.500a.6.600 0 0 0-.8-.7 8.700 8.700 0 1 0 11.500 11.500.6.600 0 0 0-.7-.8z"/>`,
  sun: `<circle ${F} cx="12" cy="12" r="4.300"/><path d="M12 2.500v2.300M12 19.200v2.300M2.500 12h2.300M19.200 12h2.300M5.300 5.300l1.600 1.600M17.100 17.100l1.600 1.600M5.300 18.700l1.600-1.600M17.100 6.900l1.600-1.600"/>`,
  mat: `<path d="M4 12c0-2 1.500-3 3-3h10c1.500 0 3 1 3 3M3 13h18v3.500a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM8 9c0-2 1.500-3.500 4-3.500S16 7 16 9"/>`,
  nose: `<path ${F} d="M12 6c4 0 7.500 1.500 7.500 4.500S15.500 16 12 16s-7.500-2.500-7.500-5.500S8 6 12 6z"/><path d="M12 16v4M8 20.500c2 .8 4-.5 4-.5s2 1.300 4 .5"/>`,
  leaf: `<path d="M5 19C4 11 9 4.500 19.500 4.500 20 14 14 20 6.500 17.500M5 19.500c2-4.500 5-7 9-9"/>`,
  spin: `<path d="M4.500 12a7.500 7.500 0 0 1 13-5M19.500 12a7.500 7.500 0 0 1-13 5M18 3v4.500h-4.500M6 21v-4.500h4.500"/>`,
  flag: `<path d="M6 21V4M6 5c4-2 7 2 12 0v9c-5 2-8-2-12 0"/>`, mountain: `<path d="M2.500 19.500L9 8l4 6 2.500-3.500 6 9zM7 11.500l2 1.500 2-1.500"/>`,
  crown: `<path ${F} d="M3 7.500l4.500 3.500L12 4.500l4.500 6.500L21 7.500 19 17H5zM5 18.500h14v2H5z"/>`,
  target: `<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.700"/><circle ${F} cx="12" cy="12" r="1.500"/>`,
  bowl: `<path d="M3 11h18l-2 7.500H5zM8 8c0-1.500 1-1.500 1-3M12.500 8c0-1.500 1-1.500 1-3"/>`,
  shop: `<path d="M5 8.500h14l1 12H4zM8.500 11V7a3.500 3.500 0 0 1 7 0v4"/>`,
  chart: `<path d="M5 20v-7M12 20V5M19 20v-10"/>`, vet: `<path ${F} d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>`, pen: `<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/>`,
  bin: `<path d="M5 7h14M9.500 7V4.500h5V7M7 7l1 13h8l1-13"/>`, bulb: `<path d="M9 17c0-2-3-3.500-3-7.500a6 6 0 0 1 12 0c0 4-3 5.500-3 7.500zM10 20.500h4"/>`
};
const ico = (n, s = 24) => `<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.paw}</svg>`;

const COATS = {
  blanc: { n: 'Blanc', a: '#fffdf8', b: '#f3e3cd', m: '#ffffff' }, roux: { n: 'Roux', a: '#eb9a4b', b: '#cf7a30', m: '#fff6e8' },
  noir: { n: 'Noir et feu', a: '#4a3a33', b: '#33261f', m: '#f0c79a' }, creme: { n: 'Crème', a: '#f6d9ab', b: '#e2bb82', m: '#fff6e6' }, brun: { n: 'Brun', a: '#9a6237', b: '#7a4a26', m: '#eacba4' }
};

/* mood : calm | happy | sleep | sad */
function dogArt(coat, mood = 'calm', eq = {}, cls = '') {
  const c = COATS[coat] || COATS.blanc, L = '#5a321b', S = `stroke="${L}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const eyes = mood === 'happy' ? `<path d="M106 107q12-15 24 0M170 107q12-15 24 0" fill="none" ${S}/>`
    : mood === 'sleep' ? `<path d="M106 104q12 10 24 0M170 104q12 10 24 0" fill="none" ${S}/>`
    : `<g class="eyes" fill="#2f1a10"><ellipse cx="118" cy="104" rx="9" ry="11"/><ellipse cx="182" cy="104" rx="9" ry="11"/><g fill="#fff"><circle cx="121.500" cy="99.500" r="3.400"/><circle cx="185.500" cy="99.500" r="3.400"/><circle cx="115" cy="108" r="1.700"/><circle cx="179" cy="108" r="1.700"/></g></g>${mood === 'sad' ? `<path d="M104 88l18-7M196 88l-18-7" fill="none" ${S}/>` : ''}`;
  const mouth = mood === 'happy' ? `<path d="M134 136q16 9 32 0c0 17-7 25-16 25s-16-8-16-25z" fill="#8c3b2c" ${S}/><path d="M141 150q9-7 18 0c0 8-4 11-9 11s-9-3-9-11z" fill="#f58f86"/>`
    : mood === 'sad' ? `<path d="M137 146q13-9 26 0" fill="none" ${S}/>` : `<path d="M133 137q8 9 17 0q9 9 17 0" fill="none" ${S}/>`;
  const neck = eq.neck === 'foulard' ? `<path d="M98 158q52 26 104 0l4 14q-26 12-34 14l-22 34-24-34q-18-4-30-14z" fill="#ef7a26" ${S}/><g fill="#fff3dd"><circle cx="126" cy="180" r="4"/><circle cx="150" cy="186" r="4"/><circle cx="174" cy="180" r="4"/><circle cx="150" cy="203" r="3.500"/></g>`
    : eq.neck === 'echarpe' ? `<path d="M170 172l24 58-22 8-18-60z" fill="#c4491f" ${S}/><path d="M94 156q56 28 112 0q8 12 0 22q-56 26-112 0q-8-10 0-22z" fill="#dd5b28" ${S}/><path d="M118 168l-2 18M142 174v18M166 172l3 17" stroke="#ffe3bd" stroke-width="6"/>`
    : `<path d="M102 162q48 24 96 0l2 11q-50 24-100 0z" fill="#ef7a26" ${S}/><circle cx="150" cy="191" r="11" fill="#ffc83d" ${S}/>`;
  const head = { noeud: `<g transform="translate(200 42) rotate(20)"><path d="M0 0L-26-15v30zM0 0l26-15v30z" fill="#ef7a26" ${S}/><circle r="8" fill="#ffc83d" ${S}/></g>`,
    fleurs: `<path d="M88 62q62-44 124 0" fill="none" stroke="#7c8f45" stroke-width="8"/>${[[90, 61], [118, 45], [150, 39], [182, 45], [210, 61]].map(([x, y], i) => `<g transform="translate(${x} ${y})" fill="${['#ff9d5c', '#fff', '#ffc83d', '#fff', '#ff9d5c'][i]}" stroke="${L}" stroke-width="2.500">${[0, 72, 144, 216, 288].map(a => `<circle r="6.500" cx="${8 * Math.cos(a / 57.3)}" cy="${8 * Math.sin(a / 57.3)}"/>`).join('')}<circle r="5" fill="#a8551b"/></g>`).join('')}`,
    chapeau: `<path d="M78 56q72 26 144 0q8 12-10 18q-62 20-124 0q-18-6-10-18z" fill="#a9692f" ${S}/><path d="M106 60c0-34 12-50 30-46q14 6 28 0c18-4 30 12 30 46q-44 14-88 0z" fill="#c98643" ${S}/><path d="M106 52q44 14 88 0v10q-44 14-88 0z" fill="#ef7a26"/>`,
    couronne: `<path d="M106 58l-8-44 28 20 24-32 24 32 28-20-8 44q-44 14-88 0z" fill="#ffc83d" ${S}/><g fill="#ef5b26"><circle cx="150" cy="46" r="6"/><circle cx="122" cy="48" r="4.500"/><circle cx="178" cy="48" r="4.500"/></g>` }[eq.head] || '';
  return `<svg class="dog ${cls}" viewBox="0 -8 300 326" aria-hidden="true"><ellipse cx="150" cy="303" rx="98" ry="12" fill="#5a321b" opacity=".18"/>
  <g class="tail"><path d="M206 262C262 262 284 214 264 180c-16-27-56-22-60 6-3 20 20 30 30 16" fill="none" stroke="${L}" stroke-width="40" stroke-linecap="round"/><path d="M206 262C262 262 284 214 264 180c-16-27-56-22-60 6-3 20 20 30 30 16" fill="none" stroke="${c.a}" stroke-width="30" stroke-linecap="round"/><path d="M222 262c40-6 54-40 42-68" fill="none" stroke="${c.b}" stroke-width="8" stroke-linecap="round"/></g>
  ${eq.back === 'cape' ? `<path d="M104 160Q56 220 50 296q34-14 56-2h90q26-12 54 2-6-76-54-136z" fill="#ef7a26" ${S}/><path d="M66 284q4-50 30-94M234 284q-4-50-30-94" stroke="#c4541a" stroke-width="7" fill="none"/>` : ''}
  <g class="body"><path d="M150 146c-48 0-70 60-72 112-1 32 20 42 72 42s73-10 72-42c-2-52-24-112-72-112z" fill="${c.a}" ${S}/><path d="M216 230c4 18 5 36 2 46-6 16-30 20-50 21 28-14 40-34 48-67z" fill="${c.b}"/>
  <path d="M112 172c-4 34 6 58 14 60 4-3 6-8 8-12 4 10 10 18 16 22 6-4 12-12 16-22 2 4 4 9 8 12 8-2 18-26 14-60z" fill="${c.m}"/>
  <path d="M118 232v54M182 232v54M150 252v40" ${S} fill="none"/><path d="M116 300c-10 0-14-20 2-22h16c14 2 16 22 6 22zM160 300c-10 0-8-20 6-22h16c16 2 12 22 2 22z" fill="${c.m}" ${S}/><path d="M124 291v8M134 291v8M166 291v8M176 291v8" stroke="${L}" stroke-width="3" stroke-linecap="round"/></g>
  <g class="head"><g class="earL"><path d="M80 88C70 50 76 16 90 10c16 4 40 22 48 40z" fill="${c.a}" ${S}/><path d="M91 66c-4-20-2-32 3-38 10 5 20 14 25 22z" fill="#f7b59b"/></g><g class="earR"><path d="M220 88c10-38 4-72-10-78-16 4-40 22-48 40z" fill="${c.a}" ${S}/><path d="M209 66c4-20 2-32-3-38-10 5-20 14-25 22z" fill="#f7b59b"/></g>
  <path d="M150 36c42 0 74 26 78 66 1 9 8 14 6 20-3 5-9 5-10 10-2 7 1 10-4 14-8 4-12 3-18 9-14 12-90 12-104 0-6-6-10-5-18-9-5-4-2-7-4-14-1-5-7-5-10-10-2-6 5-11 6-20 4-40 36-66 78-66z" fill="${c.a}" ${S}/>
  <path d="M222 112c0 28-20 44-46 48 18 1 28-4 33-8 6-5 12-5 12-8 0-5 0-9 3-13 3-6 6-5 6-8 0-4-5-6-8-11z" fill="${c.b}"/>
  <path d="M150 104c22 0 50 10 50 32 0 18-28 24-50 24s-50-6-50-24c0-22 28-32 50-32z" fill="${c.m}"/><g fill="${coat === 'blanc' ? c.b : c.m}"><ellipse cx="121" cy="80" rx="8" ry="5" transform="rotate(-18 121 80)"/><ellipse cx="179" cy="80" rx="8" ry="5" transform="rotate(18 179 80)"/></g>
  <g fill="#ffb08c" opacity=".7"><ellipse cx="94" cy="128" rx="12" ry="8"/><ellipse cx="206" cy="128" rx="12" ry="8"/></g>${eyes}${mouth}
  <path d="M150 131c-10 0-15-7-15-12s6-8 15-8 15 3 15 8-5 12-15 12z" fill="#2f1a10"/><path d="M142 116q5-3 10-1" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  ${eq.eyes === 'lunettes' ? `<path d="M88 92h52v14c0 14-10 20-24 20s-26-8-28-20zM212 92h-52v14c0 14 10 20 24 20s26-8 28-20z" fill="#3b2013" ${S}/><path d="M138 97q12-7 24 0" fill="none" ${S}/><path d="M98 99l12 0-12 14zM170 99l12 0-12 14z" fill="#ffb46b"/>` : ''}${head}</g>${neck}
  ${mood === 'sleep' ? `<g class="zz" fill="#fff" stroke="${L}" stroke-width="1.500" font-family="Lilita One,sans-serif"><text x="232" y="66" font-size="30">z</text><text x="254" y="38" font-size="38">Z</text></g>` : ''}</svg>`;
}

const tree = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0h10l-2-46h-6z" fill="#8a532c"/><path d="M0-120c26 0 40 20 36 38 14 14 2 40-18 38-8 10-28 10-36 0-20 2-32-24-18-38-4-18 10-38 36-38z" fill="${a}"/><path d="M0-120c26 0 40 20 36 38 14 14 2 40-18 38 6-30 4-60-18-76z" fill="${b}"/></g>`;
const dots = (n, f) => { let o = '', r = 7; for (let i = 0; i < n; i++) { r = (r * 73 + 41) % 997; const x = r / 997 * 800; r = (r * 73 + 41) % 997; o += f(x, r / 997, i); } return o; };
const BGS = {
  prairie: { sky: ['#ffd9a0', '#fff1d6'], far: '#f8c98c', mid: '#f0a95a', g: ['#e8924a', '#d97a34'], sun: '#fff8e6', x: tree(90, 332, 1.100, '#f29a4a', '#dc7d31') + tree(716, 326, 1.300, '#f6ae5f', '#e48b3c') + `<g fill="#fff" opacity=".85"><path d="M150 96c4-22 34-26 42-8 18-8 36 4 32 20h-88c-6 0 4-12 14-12zM560 70c4-18 28-22 36-6 16-6 30 4 26 18h-76c-6 0 4-12 14-12z"/></g>` },
  automne: { sky: ['#f9b872', '#ffe2b8'], far: '#d98a4d', mid: '#b9632c', g: ['#a8551b', '#8a4418'], sun: '#ffeec9', x: tree(60, 336, 1.500, '#e0612a', '#c04a1c') + tree(180, 322, 1, '#f2a03c', '#d9822a') + tree(640, 322, 1.100, '#d9822a', '#bb6620') + tree(752, 338, 1.600, '#ef7a26', '#cc5a18') + dots(16, (x, y, i) => `<ellipse cx="${x}" cy="${60 + y * 380}" rx="7" ry="4" transform="rotate(${i * 40} ${x} ${60 + y * 380})" fill="${i % 2 ? '#ffc83d' : '#ef7a26'}"/>`) },
  plage: { sky: ['#ffc98f', '#ffeed1'], far: '#7fc4c9', mid: '#5fb0b8', g: ['#ffe3ae', '#f4c987'], sun: '#fff6df', x: `<path d="M0 318q50-14 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0v16H0z" fill="#fff" opacity=".8"/><g transform="translate(690 350)"><path d="M-4 40L6-120h8L8 40z" fill="#8a532c"/><path d="M10-120c-60-4-86 30-88 52 58-20 118-20 176 0-4-26-30-50-88-52z" fill="#ef7a26"/><path d="M10-120c-22 8-30 30-30 42 20-4 40-4 58 0 0-14-8-34-28-42z" fill="#fff3dd"/></g>` },
  neige: { sky: ['#cfe3ec', '#fbf3e6'], far: '#dfe9ec', mid: '#c6d9e0', g: ['#ffffff', '#e4eef1'], sun: '#fff', x: [[90, 336, 1.300], [180, 322, .8], [660, 322, 1], [740, 338, 1.400]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0h12v-20H-6z" fill="#8a532c"/><path d="M0-130l40 62H22l26 50h-96l26-50h-18z" fill="#9c6b45"/><path d="M0-130l22 34q-22 12-44 0zM-22-68q22 14 44 0l10 18q-32 14-64 0z" fill="#fff"/></g>`).join('') + dots(34, (x, y) => `<circle cx="${x}" cy="${y * 420}" r="${2 + y * 3}" fill="#fff"/>`) },
  sakura: { sky: ['#ffd9cf', '#fff2e6'], far: '#e9c3bd', mid: '#d99a92', g: ['#e8a45e', '#d28442'], sun: '#ff8f5e', x: `<path d="M250 300L400 120l150 180z" fill="#c48f8b"/><path d="M400 120l46 55-22-6-14 18-18-16-16 16-22-12z" fill="#fff"/>` + tree(70, 338, 1.600, '#ffb9b0', '#f79a92') + tree(736, 338, 1.700, '#ffc6bd', '#f8a79e') + dots(20, (x, y, i) => `<ellipse cx="${x}" cy="${y * 440}" rx="6" ry="3.500" transform="rotate(${i * 50} ${x} ${y * 440})" fill="#ffa79c"/>`) },
  nuit: { sky: ['#2c1a35', '#7a4350'], far: '#5c3444', mid: '#4a2836', g: ['#6b3a2a', '#4c261b'], sun: '#ffe9b8', x: dots(40, (x, y) => `<circle cx="${x}" cy="${y * 230}" r="${1 + y * 2}" fill="#fff2cf"/>`) + tree(80, 336, 1.400, '#42232c', '#351a22') + tree(730, 336, 1.500, '#42232c', '#351a22') }
};
const sceneArt = id => { const b = BGS[id] || BGS.prairie, k = 'g' + (BGS[id] ? id : 'prairie'); return `<svg class="scene" viewBox="0 0 800 480" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${k}s" x2="0" y2="1"><stop stop-color="${b.sky[0]}"/><stop offset=".75" stop-color="${b.sky[1]}"/></linearGradient><linearGradient id="${k}g" x2="0" y2="1"><stop stop-color="${b.g[0]}"/><stop offset="1" stop-color="${b.g[1]}"/></linearGradient></defs><path fill="url(#${k}s)" d="M0 0h800v480H0z"/><circle cx="400" cy="190" r="130" fill="${b.sun}" opacity=".55"/><circle cx="400" cy="190" r="92" fill="${b.sun}"/><path d="M0 280q120-90 260-20t260-30 280 20v120H0z" fill="${b.far}"/><path d="M0 320q160-60 340-10t460-20v120H0z" fill="${b.mid}"/>${id === 'plage' ? '' : ''}<path d="M0 346q200-40 400-18t400 6v146H0z" fill="url(#${k}g)"/>${b.x}</svg>`; };

const SHAPES = { round: '<circle cx="50" cy="50" r="40"/>', heart: '<path d="M50 92C16 70 6 52 8 34 12 10 40 8 50 26 60 8 88 10 92 34c2 18-8 36-42 58z"/>', shield: '<path d="M50 6l38 12v28c0 24-16 38-38 48-22-10-38-24-38-48V18z"/>', hex: '<path d="M50 6l38 22v44L50 94 12 72V28z"/>', burst: `<path d="${Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 37 : 46, a = i * Math.PI / 12; return (i ? 'L' : 'M') + (50 + r * Math.sin(a)).toFixed(1) + ' ' + (50 - r * Math.cos(a)).toFixed(1); }).join('')}z"/>` };
const TONES = [['#ffc83d', '#e59a1a', '#6b3a10'], ['#f58a3c', '#cf5f1c', '#fff4e2'], ['#8a4f2b', '#643319', '#ffd994']];
function medal(icon, shape, tone, size = 76, off) {
  const [a, b, c] = off ? ['#ead9c2', '#d8c2a5', '#a98b6b'] : TONES[tone];
  return `<svg class="medal" width="${size}" height="${size * 1.180}" viewBox="0 0 100 118" aria-hidden="true"><path d="M30 78l-12 38 17-7 13 9 6-32zM70 78l12 38-17-7-13 9-6-32z" fill="${off ? '#dccab1' : '#c4491f'}"/><g fill="${a}" stroke="${b}" stroke-width="6" stroke-linejoin="round">${SHAPES[shape]}</g><g transform="translate(26 ${shape === 'heart' ? 22 : 26}) scale(2)" color="${c}" fill="none" stroke="${c}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon]}</g><path d="M24 34q6-14 18-18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${off ? 0 : .7}"/></svg>`;
}
