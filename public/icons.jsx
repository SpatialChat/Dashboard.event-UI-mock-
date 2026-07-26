/* global React */
// Premium icon system — Lucide / Phosphor inspired.
// 1.5px strokes, optical balance, consistent 24 viewBox.

const _ = React;

const Svg = ({ size = 18, children, viewBox = '0 0 24 24', stroke = 1.5, fill = 'none', className, style, ...rest }) =>
  _.createElement('svg', {
    width: size,
    height: size,
    viewBox,
    fill,
    stroke: 'currentColor',
    strokeWidth: stroke,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className: className ? `sc-icon ${className}` : 'sc-icon',
    style: { display: 'block', flexShrink: 0, ...style },
    'aria-hidden': true,
    ...rest,
  }, children);

const Icon = {
  menu: (p) => (
    <Svg {...p}>
      <path d="M4 7h16M4 12h16M4 17h16"/>
    </Svg>
  ),
  search: (p) => (
    <Svg {...p}>
      <circle cx="11" cy="11" r="6.5"/>
      <path d="m16.5 16.5 3.5 3.5"/>
    </Svg>
  ),
  settings: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.36.62.95 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </Svg>
  ),
  invite: (p) => (
    <Svg {...p}>
      <path d="M15.5 21v-1.6A3.4 3.4 0 0 0 12.1 16H6.4A3.4 3.4 0 0 0 3 19.4V21"/>
      <circle cx="9.25" cy="8" r="3.25"/>
      <path d="M18 8v6M15 11h6"/>
    </Svg>
  ),
  meet: (p) => (
    <Svg {...p}>
      <rect x="2.5" y="6" width="13.5" height="12" rx="2.5"/>
      <path d="m16 9.5 5-3v11l-5-3"/>
    </Svg>
  ),
  sun: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="3.75"/>
      <path d="M12 2.75v1.75M12 19.5v1.75M4.4 4.4l1.25 1.25M18.35 18.35l1.25 1.25M2.75 12h1.75M19.5 12h1.75M4.4 19.6l1.25-1.25M18.35 5.65l1.25-1.25"/>
    </Svg>
  ),
  moon: (p) => (
    <Svg {...p}>
      <path d="M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5 6.8 6.8 0 0 0 20.5 13.2z"/>
    </Svg>
  ),
  user: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="8" r="3.5"/>
      <path d="M5 20.25c.9-3.4 3.6-5.25 7-5.25s6.1 1.85 7 5.25"/>
    </Svg>
  ),
  chat: (p) => (
    <Svg {...p}>
      <path d="M7.5 19.5 4 21.25V7.5A3.5 3.5 0 0 1 7.5 4h9A3.5 3.5 0 0 1 20 7.5v6a3.5 3.5 0 0 1-3.5 3.5H9.2z"/>
    </Svg>
  ),
  calendar: (p) => (
    <Svg {...p}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/>
      <path d="M8 3.5v3M16 3.5v3M3.5 10h17"/>
    </Svg>
  ),
  caretRight: (p) => (
    <Svg {...p} size={p.size || 12}>
      <path d="m9 6 5 6-5 6"/>
    </Svg>
  ),
  caretLeft: (p) => (
    <Svg {...p} size={p.size || 12}>
      <path d="m15 6-5 6 5 6"/>
    </Svg>
  ),
  caretDown: (p) => (
    <Svg {...p} size={p.size || 12}>
      <path d="m6 9 6 5 6-5"/>
    </Svg>
  ),
  plus: (p) => (
    <Svg {...p}>
      <path d="M12 5v14M5 12h14"/>
    </Svg>
  ),
  close: (p) => (
    <Svg {...p}>
      <path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5"/>
    </Svg>
  ),
  mic: (p) => (
    <Svg {...p}>
      <rect x="9" y="3" width="6" height="10" rx="3"/>
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>
    </Svg>
  ),
  micOff: (p) => (
    <Svg {...p}>
      <path d="m4 4 16 16"/>
      <path d="M9 9.2V13a3 3 0 0 0 4.7 2.5M15 10.2V6a3 3 0 0 0-5.8-1.1"/>
      <path d="M5.5 11.5a6.5 6.5 0 0 0 10.4 5.1M18.5 13.2c.1-.5.1-1.1.1-1.7M12 18v3"/>
    </Svg>
  ),
  cam: (p) => (
    <Svg {...p}>
      <rect x="2.5" y="6" width="13.5" height="12" rx="2.5"/>
      <path d="m16 9.5 5-3v11l-5-3"/>
    </Svg>
  ),
  camOff: (p) => (
    <Svg {...p}>
      <path d="m3.5 3.5 17 17"/>
      <path d="M9.2 6H16a2.5 2.5 0 0 1 2.5 2.5v1.1L21 8v8l-2.2-1.3"/>
      <path d="M16 16.3V15.5A2.5 2.5 0 0 1 13.5 18H5A2.5 2.5 0 0 1 2.5 15.5v-7A2.5 2.5 0 0 1 5 6h.4"/>
    </Svg>
  ),
  upload: (p) => (
    <Svg {...p}>
      <path d="M12 15.5V4.5M8 8l4-4 4 4"/>
      <path d="M4.5 15.5v2A2.5 2.5 0 0 0 7 20h10a2.5 2.5 0 0 0 2.5-2.5v-2"/>
    </Svg>
  ),
  text: (p) => (
    <Svg {...p}>
      <path d="M5 6.5V5h14v1.5M12 5v14M9 19h6"/>
    </Svg>
  ),
  doc: (p) => (
    <Svg {...p}>
      <path d="M14 3.5H7.5A2.5 2.5 0 0 0 5 6v12a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18V8.5z"/>
      <path d="M14 3.5V8h4.5M8.5 12.5h7M8.5 16h5"/>
    </Svg>
  ),
  video: (p) => (
    <Svg {...p}>
      <rect x="2.5" y="6" width="13.5" height="12" rx="2.5"/>
      <path d="m16 9.5 5-3v11l-5-3"/>
    </Svg>
  ),
  code: (p) => (
    <Svg {...p}>
      <path d="m8 7.5-4.5 4.5L8 16.5M16 7.5l4.5 4.5L16 16.5M13.5 5.5 10.5 18.5"/>
    </Svg>
  ),
  whiteboard: (p) => (
    <Svg {...p}>
      <rect x="3.5" y="4" width="17" height="12.5" rx="2.5"/>
      <path d="M12 16.5v4M8.5 20.5h7"/>
    </Svg>
  ),
  screenShare: (p) => (
    <Svg {...p}>
      <rect x="3" y="4" width="18" height="13" rx="2.5"/>
      <path d="M12 14V8M8.75 11.25 12 8l3.25 3.25M8 21h8M12 17v4"/>
    </Svg>
  ),
  customize: (p) => (
    <Svg {...p}>
      <path d="M4 7h10M18 7h2M4 17h2M10 17h10M4 12h4M12 12h8"/>
      <circle cx="16" cy="7" r="2"/>
      <circle cx="8" cy="17" r="2"/>
      <circle cx="10" cy="12" r="2"/>
    </Svg>
  ),
  globe: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="8.5"/>
      <path d="M3.5 12h17M12 3.5c2.4 2.6 3.6 5.5 3.6 8.5s-1.2 5.9-3.6 8.5c-2.4-2.6-3.6-5.5-3.6-8.5s1.2-5.9 3.6-8.5z"/>
    </Svg>
  ),
  door: (p) => (
    <Svg {...p}>
      <path d="M4.5 20.5V5.5A2 2 0 0 1 6.5 3.5h7A2 2 0 0 1 15.5 5.5v15"/>
      <path d="M4.5 20.5h15M12.75 12h.01"/>
    </Svg>
  ),
  pencil: (p) => (
    <Svg {...p}>
      <path d="m14.5 5.5 4 4M4 20l3.2-.7L19.2 7.3a2 2 0 0 0 0-2.8L17.5 2.8a2 2 0 0 0-2.8 0L3.3 14.2 4 20z"/>
    </Svg>
  ),
  share: (p) => (
    <Svg {...p}>
      <circle cx="18" cy="5.5" r="2.5"/>
      <circle cx="6" cy="12" r="2.5"/>
      <circle cx="18" cy="18.5" r="2.5"/>
      <path d="m8.3 13.2 7.4 3.6M15.7 7.2 8.3 10.8"/>
    </Svg>
  ),
  broadcast: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="2"/>
      <path d="M7.2 7.2a6.8 6.8 0 0 0 0 9.6M16.8 7.2a6.8 6.8 0 0 1 0 9.6M4.5 4.5a10.5 10.5 0 0 0 0 15M19.5 4.5a10.5 10.5 0 0 1 0 15"/>
    </Svg>
  ),
  megaphone: (p) => (
    <Svg {...p}>
      <path d="M3.5 11.5h2.8l8.2-5v13l-8.2-5H3.5z"/>
      <path d="M6.3 14.2v3.3a2 2 0 0 0 2.4 2l1.3-.4M18.5 8.5v7"/>
    </Svg>
  ),
  grid: (p) => (
    <Svg {...p}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.75"/>
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.75"/>
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.75"/>
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.75"/>
    </Svg>
  ),
  power: (p) => (
    <Svg {...p}>
      <path d="M12 3v8.5M7.2 6.3a7.5 7.5 0 1 0 9.6 0"/>
    </Svg>
  ),
  help: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="8.5"/>
      <path d="M9.6 9.2a2.5 2.5 0 1 1 3.4 2.3c-.8.4-1.5 1.1-1.5 2"/>
      <circle cx="12" cy="16.8" r="0.8" fill="currentColor" stroke="none"/>
    </Svg>
  ),
  info: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="8.5"/>
      <path d="M12 11v5"/>
      <circle cx="12" cy="8" r="0.8" fill="currentColor" stroke="none"/>
    </Svg>
  ),
  bug: (p) => (
    <Svg {...p}>
      <rect x="8" y="7" width="8" height="12" rx="4"/>
      <path d="M12 3.5v3.5M19 8l-3 2M5 8l3 2M19 13.5h-3M5 13.5h3M19 19l-3-2M5 19l3-2"/>
    </Svg>
  ),
  pin: (p) => (
    <Svg {...p}>
      <path d="M12 16.5V21M8.2 4h7.6c.7 0 1.2.7.9 1.3l-1.4 2.8a2 2 0 0 0 .3 2.2l1.5 1.7c.5.6.1 1.5-.7 1.5H8.6c-.8 0-1.2-.9-.7-1.5l1.5-1.7a2 2 0 0 0 .3-2.2L8.3 5.3C8 4.7 8.5 4 9.2 4z"/>
    </Svg>
  ),
  pinFilled: (p) => (
    <Svg {...p} fill="currentColor" stroke="none">
      <path d="M12 16.5V21a1 1 0 1 1-2 0v-4.5H8.6c-1.5 0-2.4-1.7-1.4-2.9l1.5-1.7a1 1 0 0 0 .15-1.1L7.5 6.1C6.8 4.8 7.7 3 9.2 3h7.6c1.5 0 2.4 1.8 1.7 3.1l-1.35 2.7a1 1 0 0 0 .15 1.1l1.5 1.7c1 1.2.1 2.9-1.4 2.9H12z"/>
    </Svg>
  ),
  star: (p) => (
    <Svg {...p}>
      <path d="m12 3.5 2.3 5.2 5.7.6-4.3 3.8 1.3 5.6L12 16.2 6.9 18.7l1.3-5.6L4 9.3l5.7-.6z"/>
    </Svg>
  ),
  home: (p) => (
    <Svg {...p}>
      <path d="m4 11 8-7.5 8 7.5"/>
      <path d="M6.5 9.8V19a1.5 1.5 0 0 0 1.5 1.5h3.2v-5.2h3.6V20.5H18A1.5 1.5 0 0 0 19.5 19V9.8"/>
    </Svg>
  ),
  clock: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="8.5"/>
      <path d="M12 7.5v5l3.2 2"/>
    </Svg>
  ),
  chart: (p) => (
    <Svg {...p}>
      <path d="M4 19.5h16"/>
      <path d="M7.5 16.5v-5M12 16.5V7.5M16.5 16.5v-8"/>
    </Svg>
  ),
  recording: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="8.5"/>
      <circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/>
    </Svg>
  ),
  users: (p) => (
    <Svg {...p}>
      <circle cx="9" cy="8" r="3.2"/>
      <path d="M3.5 19.5c.7-3 2.9-4.6 5.5-4.6s4.8 1.6 5.5 4.6"/>
      <circle cx="16.7" cy="8.8" r="2.5"/>
      <path d="M15.2 14.9c1.9.2 3.5 1.4 4.3 3.6"/>
    </Svg>
  ),
  receipt: (p) => (
    <Svg {...p}>
      <path d="M6.5 3.5h11A1.5 1.5 0 0 1 19 5v15.5l-2.2-1.4-2.3 1.4-2.3-1.4-2.3 1.4-2.3-1.4-2.2 1.4V5A1.5 1.5 0 0 1 6.5 3.5z"/>
      <path d="M9 9.5h6M9 13h6M9 16.5h3.5"/>
    </Svg>
  ),
  ghost: (p) => (
    <Svg {...p}>
      <path d="M12 3.5a7.5 7.5 0 0 0-7.5 7.5v9l2.5-2 2 2 3-2.5 3 2.5 2-2 2.5 2v-9A7.5 7.5 0 0 0 12 3.5z"/>
      <circle cx="9.2" cy="11" r="0.9" fill="currentColor" stroke="none"/>
      <circle cx="14.8" cy="11" r="0.9" fill="currentColor" stroke="none"/>
    </Svg>
  ),
  send: (p) => (
    <Svg {...p}>
      <path d="m4.5 11.2 14.2-7.1a.8.8 0 0 1 1.1 1L12.7 20.4a.9.9 0 0 1-1.6.1L8.5 14.2 4.5 11.2z"/>
      <path d="m8.5 14.2 12.3-10.1"/>
    </Svg>
  ),
  emoji: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="8.5"/>
      <path d="M8.8 14.2s1.4 2 3.2 2 3.2-2 3.2-2"/>
      <circle cx="9.2" cy="10" r="0.9" fill="currentColor" stroke="none"/>
      <circle cx="14.8" cy="10" r="0.9" fill="currentColor" stroke="none"/>
    </Svg>
  ),
  expand: (p) => (
    <Svg {...p}>
      <path d="M14.5 4.5H19.5v5M9.5 19.5H4.5v-5M19.5 4.5 14 10M4.5 19.5 10 14"/>
    </Svg>
  ),
  more: (p) => (
    <Svg {...p}>
      <circle cx="5.5" cy="12" r="1.35" fill="currentColor" stroke="none"/>
      <circle cx="12" cy="12" r="1.35" fill="currentColor" stroke="none"/>
      <circle cx="18.5" cy="12" r="1.35" fill="currentColor" stroke="none"/>
    </Svg>
  ),
  shield: (p) => (
    <Svg {...p}>
      <path d="M12 3.5 19.5 6.5v5.2c0 4.8-3.1 8.1-7.5 9.3-4.4-1.2-7.5-4.5-7.5-9.3V6.5z"/>
    </Svg>
  ),
  check: (p) => (
    <Svg {...p}>
      <path d="m5 12.5 4.5 4.5L19 7.5"/>
    </Svg>
  ),
  flag: (p) => (
    <Svg {...p}>
      <path d="M5 21.5V4.5"/>
      <path d="M5 5.5s1.2-1 3.8-1 3.7 2 6.2 2 3.5-.9 3.5-.9v8s-1 .9-3.5.9-3.6-2-6.2-2-3.8 1-3.8 1z"/>
    </Svg>
  ),
  instagram: (p) => (
    <Svg {...p}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5"/>
      <circle cx="12" cy="12" r="4"/>
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/>
    </Svg>
  ),
  plug: (p) => (
    <Svg {...p}>
      <path d="M9 7V3.5M15 7V3.5M8 12.5v3A4 4 0 0 0 12 19.5 4 4 0 0 0 16 15.5v-3"/>
      <path d="M7 7.5h10v4a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 11.5z"/>
      <path d="M12 19.5V21"/>
    </Svg>
  ),
  wallet: (p) => (
    <Svg {...p}>
      <path d="M3.5 8.5A2.5 2.5 0 0 1 6 6h12.5A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20H6A2.5 2.5 0 0 1 3.5 17.5z"/>
      <path d="M3.5 9.5H21M16.5 14.5h.01"/>
    </Svg>
  ),
  layers: (p) => (
    <Svg {...p}>
      <path d="m12 3.5 8 4.2-8 4.3-8-4.3z"/>
      <path d="m4 12.2 8 4.3 8-4.3"/>
      <path d="m4 16.5 8 4 8-4"/>
    </Svg>
  ),
  link: (p) => (
    <Svg {...p}>
      <path d="M9.5 14.5a4.5 4.5 0 0 1 0-6.4l2.1-2.1a4.5 4.5 0 0 1 6.4 6.4l-1.1 1.1"/>
      <path d="M14.5 9.5a4.5 4.5 0 0 1 0 6.4l-2.1 2.1a4.5 4.5 0 1 1-6.4-6.4l1.1-1.1"/>
    </Svg>
  ),
};

Object.assign(window, { Icon });
