import { Platform } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { palette } from '@/constants/palette';

const strokes = {
  book: '<path d="M12 6C8.5 3.5 5.5 3.2 2 4v15c3.5-.8 6.5-.5 10 2 3.5-2.5 6.5-2.8 10-2V4c-3.5-.8-6.5-.5-10 2Zm0 0v15"/>',
  speaker: '<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8a6 6 0 0 1 0 8m2.8-11.2a10 10 0 0 1 0 14.4"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
  gear: '<path d="m10 2-.8 2.4-1.6.7-2.3-1.2-2.4 3.9 1.8 2.1-.1 2.8-1.9 2.1 2.2 4 2.7-.7 1.7 1 .6 2.7h4.2l.7-2.7 1.7-1 2.6.7 2.2-4-1.9-2.1-.1-2.8 1.8-2.1-2.4-3.9-2.3 1.2-1.6-.7L14 2z"/><circle cx="12" cy="12" r="3.3"/>',
  plus: '<path d="M4.6 12h14.8M12 4.6v14.8" stroke-width="3.5"/>',
  minus: '<path d="M4.6 12h14.8" stroke-width="3.5"/>',
  chevron: '<path d="m9 5 7 7-7 7" stroke-width="3.2"/>',
  play: '<path fill="currentColor" d="M5.2 4.1c0-1.6 1.2-2.1 2.5-1.4l13 7.9c1.3.8 1.3 2 0 2.8l-13 7.9c-1.3.7-2.5.2-2.5-1.4z"/>',
  pause: '<rect x="5" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="15" y="4" width="4" height="16" rx="1" fill="currentColor"/>',
  close: '<path d="m5.5 5.5 13 13m0-13-13 13" stroke-width="2.7"/>',
  backspace: '<path d="M8 5h13v14H8L2 12l6-7Zm4 4 6 6m0-6-6 6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2m1-15a3 3 0 0 1 0 6m5 9v-2a5 5 0 0 0-3.5-4.8"/>',
  phone: '<rect x="6" y="1.7" width="12" height="20.6" rx="2.7"/><path d="M10 4h4m-3 15.4h2"/>',
  check:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',
  heart:'<path d="M21 5c-2.3-2.3-6.1-1.9-9 1.3C9.1 3.1 5.3 2.7 3 5 .4 7.6.3 12.3 12 21 23.7 12.3 23.6 7.6 21 5z"/>',
  place:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="2.8"/>',
  flag:'<path d="M5 22V3m0 1c6-5 8 4 15 0v10c-7 4-9-5-15 0"/>',
  hands:'<path d="M11 21v-7l-4-4c-1.7-1.6-3 .4-2 2l2 3m6 6v-7l4-4c1.7-1.6 3 .4 2 2l-2 3"/><path d="M7 21 2 14V5c0-2 2.4-2 2.6 0l.6 5.5M17 21l5-7V5c0-2-2.4-2-2.6 0l-.6 5.5"/>',
  moon:'<path d="M21 13A9.2 9.2 0 0 1 11 3a9.3 9.3 0 1 0 10 10z"/>',
  edit:'<path d="M14 5.5 18.5 10M4 20l5.5-1.2L21 7.3a1.8 1.8 0 0 0 0-2.6L19.3 3a1.8 1.8 0 0 0-2.6 0L5.2 14.5Z"/>',
  eye:'<path d="M1.5 12q10.5-16 21 0-10.5 16-21 0Z"/><circle cx="12" cy="12" r="3"/>',
  lock:'<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2"/>',
  vote:'<path d="m9 14-6-6 6-6 8 8-4 4m-8-1H2v8h20v-8h-4M2 16h20"/>',
  replay:'<path d="M3 11a9 9 0 1 1 2.5 7.2M3 5v6h6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>'
};

const art = {
  players: `<g stroke="#24205d">
    <path d="M24 28c6-8 23-5 22 8 0 3-4 4-12 4H24z" fill="#9768f1"/>
    <circle cx="34" cy="16.5" r="7.5" fill="#aa83ff"/>
    <path d="M32 13c1-1 2-1 3-1" stroke="#dac6ff"/>
    <path d="M2.5 36.2c0-8.3 7-13.2 16-13.2 9.5 0 16.3 5.1 16.3 13.2 0 4.4-3.3 5.1-16.3 5.1-12 0-16-.7-16-5.1Z" fill="#7460f4"/>
    <path d="M4 34c2 4 26 4.4 29.5 0-.1 5.7-1 6-15 6S4 39.5 4 34Z" fill="#5341cc" stroke="none"/>
    <circle cx="18.5" cy="14" r="9.6" fill="#9277ff"/>
    <path d="m10.5 14.4c3 5 11 6 16 0-1 11-15 11-16 0Z" fill="#7455eb" stroke="none"/>
    <path d="M13.5 12q1-3 4-3.5M9 31l2-1.5" stroke="#ded5ff"/>
  </g>`,
  spies: `<g stroke="#3b1841">
    <path d="M3.3 14.5C2.6 12 4 10 6 10c7 .5 11 6.5 18 6.5 6 0 12-6 18-6.5 2 0 3.3 2 2.7 4.5-1.2 11.6-3.7 23-13 23-4.1 0-5.5-4.1-7.7-4.1-2.5 0-3.4 4.1-8 4.1C7.2 37.5 5.2 27.1 3.3 14.5Z" fill="#ff5555"/>
    <path d="M5 16c3 11 6 16 11 16 5 0 6-3.2 8-3.2 2.5 0 3.8 3.2 8 3.2 6 0 9-7.2 11-16-1.3 11.3-4.3 20.2-11.1 20.2-4 0-5.3-4.1-7.9-4.1-3.5 0-4 4.1-8 4.1C9 36.2 7 27.1 5 16Z" fill="#d82b47" stroke="none"/>
    <path d="M9 20q4-1 11 5.3C15.5 29.2 10.1 26 9 20Zm30 0q-4-1-11 5.3c4.5 3.9 9.9.7 11-5.3Z" fill="#fffdf7"/>
    <path d="m8 14 4 1.5m25-.2 2.5-1" stroke="#ffb5a2" stroke-width="2"/>
  </g>`,
  cards: `<g stroke="#222359">
    <g transform="rotate(-16 17 26)"><rect x="6" y="7" width="24" height="32" rx="4" fill="#5387ff"/><path d="M10 25V13q0-2 2-2h10" stroke="#a8eaff"/></g>
    <g transform="rotate(12 30 25)"><rect x="16" y="8" width="25.5" height="34.5" rx="4" fill="#199aaf"/><rect x="16" y="6" width="25.5" height="33" rx="4.3" fill="#39d8c6"/><path d="M20 17v-5q0-2 2-2h7" stroke="#b1fff4"/>
    <path d="m28.7 14.5 2.5 5.2 5.8.9-4.2 4.1 1 5.8-5.1-2.8-5.1 2.8 1-5.8-4.2-4.1 5.8-.9Z" fill="#ffda46" stroke-width="1.9"/></g>
  </g>`,
  level: `<g stroke="#292052">
    <rect x="4" y="27" width="10" height="14" rx="2.7" fill="#5ad6a1"/>
    <rect x="19" y="17" width="10" height="24" rx="2.7" fill="#ffd04a"/>
    <rect x="34" y="6" width="10" height="35" rx="2.7" fill="#ff7a56"/>
    <path d="M7.5 31h2M22 21h2m13-11h2" stroke="#fff9" stroke-width="2.2"/>
    <path d="M6 38h6m9 0h6m9 0h6" stroke="#2b246b33" stroke-width="3"/>
  </g>`,
  timer: `<g stroke="#212153">
    <path d="M21 10V6h6v4M33 14l5-5 3 3-4 5" fill="#8d8ae5"/>
    <rect x="17" y="2" width="14" height="5.8" rx="2.2" fill="#ffbd41"/>
    <circle cx="24" cy="27" r="18" fill="#58b9ff"/>
    <path d="M8 28c4 16 28 16 32 0-1.5 21-30.5 21-32 0" fill="#477ad9" stroke="none"/>
    <circle cx="24" cy="27" r="12.6" fill="#f3fbff" stroke-width="2.1"/>
    <path d="M24 18v9l6 3" stroke-width="3"/>
    <circle cx="24" cy="27" r="1.7" fill="#202155"/>
  </g>`,
  trophy: `<g stroke="#392052">
    <path d="M13 10H4c0 10 4 14 13 14m18-14h9c0 10-4 14-13 14" stroke-width="4" fill="none"/>
    <path d="M21 28v6l-7 4v3h20v-3l-7-4v-6Z" fill="#ffae25"/><path d="M10 5h28v7c0 13-7 18-14 18S10 25 10 12Z" fill="#ffcd3c"/><path d="m24 9 2.2 4.7 5 .8-3.6 3.7.8 5-4.4-2.4-4.5 2.4.8-5-3.6-3.7 5-.8Z" fill="#fff5a4" stroke-width="1.6"/><path d="M12 39h24v5H12z" fill="#ad79ff"/>
  </g>`
};
 
export type IconName = keyof typeof strokes;
export type PictureName = keyof typeof art;

const decorativeProps = Platform.OS === 'web' ? { 'aria-hidden': true } : { accessible: false };

export function Icon({ name, size = 24, color = palette.ink }: { name: IconName; size?: number; color?: string }) {
  const shape = strokes[name].replaceAll('currentColor', color);
  return (
    <SvgXml override={{ width: size, height: size, ...decorativeProps }}
      xml={`<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`}
    />
  );
}
 
export function Picture({ name, size = 40 }: { name: PictureName; size?: number }) {
  return (
    <SvgXml override={{ width: size, height: size, ...decorativeProps }}
      xml={`<svg viewBox="0 0 48 48" stroke-width="2.75" stroke-linejoin="round" stroke-linecap="round" fill="none">${art[name]}</svg>`}
    />
  );
}
