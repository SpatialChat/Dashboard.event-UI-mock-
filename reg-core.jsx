/* global React, Icon */
/* Registration & Events — shared core.
   Owns: the event store (single source of truth for every Registration/Events screen),
   theme presets, date formatting, and the small primitives the screens share. */
const { useState: useRgState, useEffect: useRgEffect, useRef: useRgRef } = React;

/* ---------- Themes (copied exactly from the product spec) ---------- */
const REG_THEMES = [
  { id: 'graphite',  name: 'Graphite',  a1: '#111111', a2: '#555555', font: 'default',   hero: 'solid',    pattern: 'grid',     mode: 'auto'  },
  { id: 'pine',      name: 'Pine',      a1: '#0E6B4C', a2: '#B7791F', font: 'default',   hero: 'gradient', pattern: 'grid',     mode: 'auto'  },
  { id: 'sunset',    name: 'Sunset',    a1: '#F97316', a2: '#E11D48', font: 'default',   hero: 'gradient', pattern: 'wave',     mode: 'auto'  },
  { id: 'forest',    name: 'Forest',    a1: '#059669', a2: '#0D9488', font: 'humanist',  hero: 'gradient', pattern: 'diamond',  mode: 'light' },
  { id: 'noir',      name: 'Noir',      a1: '#111827', a2: '#374151', font: 'serif',     hero: 'solid',    pattern: 'grid',     mode: 'dark'  },
  { id: 'editorial', name: 'Editorial', a1: '#8E1B2C', a2: '#C2410C', font: 'slab',      hero: 'gradient', pattern: 'cross',    mode: 'light' },
  { id: 'blueprint', name: 'Blueprint', a1: '#0F766E', a2: '#1D4ED8', font: 'mono',      hero: 'pattern',  pattern: 'cross',    mode: 'light' },
  { id: 'carnival',  name: 'Carnival',  a1: '#DB2777', a2: '#F59E0B', font: 'condensed', hero: 'pattern',  pattern: 'polkadot', mode: 'auto'  },
];
const REG_DEFAULT_THEME = 'graphite';
const REG_FONTS = {
  default: '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  humanist: '"Avenir Next", Avenir, "Segoe UI", Candara, "Gill Sans", "Trebuchet MS", sans-serif',
  serif: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
  slab: 'Rockwell, "Roboto Slab", "Zilla Slab", "Courier New", Georgia, serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  condensed: '"Avenir Next Condensed", "Arial Narrow", "Roboto Condensed", "Helvetica Neue", sans-serif',
};
// Corner style each theme gives its public page.
const REG_RADII = { graphite: 12, pine: 14, sunset: 18, forest: 16, noir: 6, editorial: 2, blueprint: 4, carnival: 22 };
// Line patterns get a scanning beam; dot-type patterns get a roaming spotlight.
const REG_LINE_PATTERNS = ['grid', 'wave', 'diamond'];

function regTheme(id) {
  const t = REG_THEMES.find(x => x.id === id);
  if (!t) throw new Error(`Unknown registration theme "${id}"`);
  return t;
}
function regLum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
/** CSS variables a themed surface needs. Near-black accents flip to near-white on dark surfaces so buttons stay visible. */
function regThemeVars(theme, dark) {
  const flip = dark && regLum(theme.a1) < 0.03;
  const btn = flip ? '#EDEDF0' : theme.a1;
  return {
    '--reg-a1': flip ? '#D9D9DE' : theme.a1,
    '--reg-a2': flip ? '#8E8E96' : theme.a2,
    '--reg-btn': btn,
    '--reg-btn-fg': regLum(btn) > 0.45 ? '#111111' : '#FFFFFF',
    '--reg-font': REG_FONTS[theme.font],
    '--reg-radius': `${REG_RADII[theme.id]}px`,
  };
}

/* Follow the dashboard's light/dark setting (html[data-theme]). */
function useRegDark() {
  const read = () => document.documentElement.getAttribute('data-theme') === 'dark';
  const [dark, setDark] = useRgState(read);
  useRgEffect(() => {
    const mo = new MutationObserver(() => setDark(read()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

/* ---------- People, covers, time zones ---------- */
const REG_HOSTS = [
  { id: 'ethan', name: 'Ethan Carter', avatar: './assets/jake-thompson.jpg' },
  { id: 'emily', name: 'Emily Parker', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=96&q=80' },
  { id: 'jake', name: 'Jake Thompson', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=96&q=80' },
];
const REG_ME = REG_HOSTS[0];
const REG_COVERS = [
  { id: 'stage', url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&q=80' },
  { id: 'keynote', url: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=900&q=80' },
  { id: 'crowd', url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=900&q=80' },
  { id: 'studio', url: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=900&q=80' },
  { id: 'desk', url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=900&q=80' },
  { id: 'lights', url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900&q=80' },
];
const REG_TZS = [
  { id: 'America/Los_Angeles', label: 'Pacific Time', short: 'PT' },
  { id: 'America/Denver', label: 'Mountain Time', short: 'MT' },
  { id: 'America/Chicago', label: 'Central Time', short: 'CT' },
  { id: 'America/New_York', label: 'Eastern Time', short: 'ET' },
  { id: 'Europe/London', label: 'London', short: 'GMT' },
  { id: 'Europe/Berlin', label: 'Central Europe', short: 'CET' },
  { id: 'Asia/Kolkata', label: 'India', short: 'IST' },
  { id: 'Asia/Singapore', label: 'Singapore', short: 'SGT' },
  { id: 'Australia/Sydney', label: 'Sydney', short: 'AEDT' },
];
function regTz(id) { return REG_TZS.find(t => t.id === id) || { id, label: id.split('/').pop().replace(/_/g, ' '), short: '' }; }
function regLocalTz() {
  const id = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return REG_TZS.some(t => t.id === id) ? id : 'America/New_York';
}

/* ---------- Formatting ---------- */
const regFmt = {
  day: (iso) => new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
  long: (iso) => new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
  full: (iso) => new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }),
  time: (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
  dayKey: (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; },
  rel: (iso) => {
    const a = new Date(iso); a.setHours(0, 0, 0, 0);
    const b = new Date(); b.setHours(0, 0, 0, 0);
    const diff = Math.round((a - b) / 86400000);
    return diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : diff === -1 ? 'Yesterday' : '';
  },
  ago: (iso) => {
    const m = Math.round((Date.now() - new Date(iso)) / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.round(m / 60);
    return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
  },
};
const regPublicUrl = (ev) => `https://events.spatial.chat/e/${ev.id}`;
function regSlug(name) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'event';
  return `${base}-${Math.random().toString(36).slice(2, 6)}`;
}

/* ---------- Event store ---------- */
const REG_GUEST_NAMES = ['Ava Martinez', 'Noah Kim', 'Mia Johnson', 'Liam Patel', 'Sofia Rossi', 'Lucas Meyer', 'Isla Brown', 'Mateo Garcia',
  'Zoe Chen', 'Ethan Wright', 'Aria Singh', 'Leo Dubois', 'Nora Silva', 'Owen Murphy', 'Maya Cohen', 'Kai Nakamura', 'Ella Novak', 'Finn Larsen'];
function regMakeGuests(going, pending, startIso) {
  // Registrations always happened before now (and before the event).
  const start = Math.min(new Date(startIso).getTime(), Date.now() - 20 * 60000);
  return Array.from({ length: going + pending }, (_, i) => {
    const name = REG_GUEST_NAMES[i % REG_GUEST_NAMES.length] + (i >= REG_GUEST_NAMES.length ? ` ${Math.floor(i / REG_GUEST_NAMES.length) + 1}` : '');
    const [first, last] = name.toLowerCase().split(' ');
    return {
      id: `g${i}`,
      name,
      email: `${first}.${last}@example.com`,
      status: i < going ? 'going' : 'pending',
      at: new Date(start - (i + 1) * 9.5 * 3600000).toISOString(),
    };
  });
}
function regNewEvent(fields) {
  const base = {
    tz: 'America/New_York', link: '', description: '', tickets: 'free', format: 'webinar', approval: false, capacity: null,
    showHost: true, hideSearch: false, published: true, cancelled: false, cover: null, themeId: REG_DEFAULT_THEME, host: REG_ME,
    ticketTypes: [{ id: 't1', name: 'General admission', price: 0, qty: null }],
    questions: [{ id: 'q1', label: 'Company', type: 'text', required: false }],
    sections: { about: true, hosts: true, agenda: true, faq: false },
    agenda: [], blasts: [], messages: [], views: 0,
    autoEmails: { confirmation: true, reminderDay: true, reminderHour: true, followUp: false },
    guests: [],
  };
  const ev = { ...base, ...fields };
  if (!ev.id || !ev.name || !ev.start || !ev.end) throw new Error('regNewEvent: id, name, start and end are required');
  return ev;
}
function regSeed() {
  const at = (dayOffset, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + dayOffset); d.setHours(h, m, 0, 0); return d; };
  const span = (d, mins) => [d.toISOString(), new Date(d.getTime() + mins * 60000).toISOString()];
  const mk = (o, going, pending = 0) => {
    const [start, end] = span(o.startDate, o.mins);
    const { startDate, mins, ...rest } = o;
    return regNewEvent({ ...rest, start, end, guests: regMakeGuests(going, pending, start), views: going * 3 + 40 });
  };
  const liveStart = new Date(Date.now() - 30 * 60000);
  return [
    mk({ id: 'growth-summit', name: 'Growth Summit 2026', startDate: at(-24, 16), mins: 150, themeId: 'pine', format: 'virtual', tickets: 'paid',
      cover: REG_COVERS[0].url, ticketTypes: [{ id: 't1', name: 'General', price: 49, qty: 300 }, { id: 't2', name: 'VIP', price: 149, qty: 40 }],
      description: 'A half-day of talks on audience growth, community and events as a channel.' }, 186),
    mk({ id: 'alumni-night', name: 'Alumni Networking Night', startDate: at(-7, 18), mins: 120, themeId: 'forest', format: 'virtual', host: REG_HOSTS[1],
      description: 'Catch up with classmates in themed rooms. Drop in any time.' }, 74),
    mk({ id: 'product-ama', name: 'Product AMA: Winter Release', startDate: at(-1, 17), mins: 60, themeId: 'graphite',
      description: 'Ask the product team anything about the winter release.' }, 132),
    mk({ id: 'design-crit', name: 'Live Design Crit', startDate: liveStart, mins: 90, themeId: 'sunset', host: REG_HOSTS[2],
      cover: REG_COVERS[3].url, description: 'Bring a work-in-progress and get feedback from senior designers, live.' }, 58),
    mk({ id: 'founder-fireside', name: 'Founder Fireside Chat', startDate: at(1, 15), mins: 60, themeId: 'noir', approval: true, capacity: 120,
      description: 'An honest conversation about the first three years of building a company.' }, 41, 9),
    mk({ id: 'host-onboarding', name: 'Onboarding Webinar for New Hosts', startDate: at(3, 11), mins: 45, themeId: 'blueprint',
      description: 'Everything you need to run your first event: rooms, stage, recording and follow-up.' }, 23),
    mk({ id: 'holiday-mixer', name: 'Holiday Mixer', startDate: at(3, 19), mins: 120, themeId: 'carnival', format: 'virtual', host: REG_HOSTS[1],
      cover: REG_COVERS[5].url, description: 'Games, music and a little end-of-year mischief.' }, 97),
    mk({ id: 'editorial-salon', name: 'Editorial Salon: Writing for the Web', startDate: at(8, 14), mins: 75, themeId: 'editorial', tickets: 'paid',
      published: false, ticketTypes: [{ id: 't1', name: 'Seat', price: 0, qty: 60 }], description: '' }, 0),
    mk({ id: 'spatial-summit', name: 'Spatial Summit 2026', startDate: at(15, 10), mins: 240, themeId: 'pine', format: 'virtual', tickets: 'paid',
      cover: REG_COVERS[1].url, ticketTypes: [{ id: 't1', name: 'General', price: 79, qty: 500 }],
      description: 'Our flagship gathering for people who run events online.',
      agenda: [{ id: 'a1', time: '10:00', title: 'Opening keynote' }, { id: 'a2', time: '11:00', title: 'Breakout rooms' }, { id: 'a3', time: '13:00', title: 'Closing panel' }] }, 142, 0),
    mk({ id: 'q1-kickoff', name: 'Q1 Community Kickoff', startDate: at(34, 16), mins: 60, themeId: 'graphite', description: 'Plans, priorities and a few surprises for the new quarter.' }, 12),
  ];
}
// Persisted locally so refresh and deep links (#/e/:id, …/events/:id) still find events created in this browser.
const REG_STORE_KEY = 'spatialchat.registration.events.v1';
let regEventsState = null;
const regListeners = new Set();
function regLoad() {
  let raw = null;
  try { raw = localStorage.getItem(REG_STORE_KEY); } catch (err) { console.warn('Registration: storage unavailable, using sample events.', err); }
  if (!raw) return regSeed();
  try {
    const list = JSON.parse(raw);
    if (Array.isArray(list) && list.every(e => e && e.id && e.name && e.start && e.end && Array.isArray(e.guests))) return list;
  } catch (err) { /* fall through to the reset below */ }
  console.warn('Registration: saved events were unreadable and have been reset to the samples.');
  return regSeed();
}
function regSave(list) {
  // Uploaded covers are page-local blob: URLs and cannot outlive a reload.
  const portable = list.map(e => (e.cover && e.cover.startsWith('blob:') ? { ...e, cover: null } : e));
  try { localStorage.setItem(REG_STORE_KEY, JSON.stringify(portable)); } catch (err) { console.warn('Registration: could not save events locally.', err); }
}
function regGetEvents() { if (!regEventsState) regEventsState = regLoad(); return regEventsState; }
function regSetEvents(updater) {
  const next = typeof updater === 'function' ? updater(regGetEvents()) : updater;
  if (!Array.isArray(next)) throw new Error('regSetEvents: expected an array of events');
  regEventsState = next;
  regSave(next);
  regListeners.forEach(l => l(next));
}
function regUpdateEvent(id, patch) {
  if (!regGetEvents().some(e => e.id === id)) throw new Error(`regUpdateEvent: no event "${id}"`);
  regSetEvents(list => list.map(e => (e.id === id ? { ...e, ...(typeof patch === 'function' ? patch(e) : patch) } : e)));
}
function useRegEvents() {
  const [list, setList] = useRgState(regGetEvents);
  useRgEffect(() => { regListeners.add(setList); return () => { regListeners.delete(setList); }; }, []);
  return list;
}
function useRegEvent(id) { return useRegEvents().find(e => e.id === id) || null; }
/** 'cancelled' | 'draft' | 'live' | 'past' | 'upcoming' */
function regStatus(ev, now = Date.now()) {
  if (ev.cancelled) return 'cancelled';
  if (new Date(ev.end).getTime() < now) return 'past';
  if (!ev.published) return 'draft';
  if (new Date(ev.start).getTime() <= now) return 'live';
  return 'upcoming';
}
const REG_STATUS_LABEL = { live: 'Live', upcoming: 'Upcoming', draft: 'Draft', past: 'Past', cancelled: 'Cancelled' };
function regPriceLabel(ev) {
  if (ev.tickets === 'free') return 'Free';
  const prices = ev.ticketTypes.map(t => Number(t.price) || 0).filter(p => p > 0);
  return prices.length ? `From $${Math.min(...prices)}` : 'Paid';
}

/* ---------- Icons used only here ---------- */
const regSvg = (d, size = 18, extra) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}{extra}</svg>
);
const RegIcon = {
  ticket: (s) => regSvg(<path d="M4 8a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4Z M14 6v12" />, s),
  format: (s) => regSvg(<><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/></>, s),
  approval: (s) => regSvg(<><path d="M12 3 5 6v5c0 4.5 3 8.4 7 10 4-1.6 7-5.5 7-10V6Z"/><path d="m9 12 2 2 4-4"/></>, s),
  capacity: (s) => regSvg(<><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5"/><path d="M16 5.5a3 3 0 0 1 0 5.5M18 14.5c1.4.6 2.3 2 2.6 4.5"/></>, s),
  host: (s) => regSvg(<><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-3.6 3.8-5.5 7-5.5s6 1.9 7 5.5"/></>, s),
  hidden: (s) => regSvg(<><path d="M3 3l18 18"/><path d="M10.6 6.1A9.6 9.6 0 0 1 12 6c5 0 8.5 4.5 9 6-.3.9-1.2 2.3-2.6 3.6M6.5 7.6C4.6 8.9 3.4 10.8 3 12c.5 1.5 4 6 9 6 1.6 0 3-.4 4.3-1.1"/><path d="M9.9 10a3 3 0 0 0 4.1 4.1"/></>, s),
  shuffle: (s) => regSvg(<path d="M4 7h3c4 0 6 10 10 10h3M17 4l3 3-3 3M4 17h3c1.5 0 2.7-1.2 3.7-2.9M13.3 9.9C14.3 8.2 15.5 7 17 7h3M17 14l3 3-3 3" />, s),
  reset: (s) => regSvg(<><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/></>, s),
  pencil: (s) => regSvg(<path d="M4 20h4L19 9l-4-4L4 16Zm9-13 4 4" />, s),
  copy: (s) => regSvg(<><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></>, s),
  external: (s) => regSvg(<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />, s),
  arrowLeft: (s) => regSvg(<path d="M19 12H5M11 6l-6 6 6 6" />, s),
  chevron: (s) => regSvg(<path d="m9 6 6 6-6 6" />, s),
  caret: (s) => regSvg(<path d="m7 10 5 5 5-5" />, s),
  check: (s) => regSvg(<path d="m5 12.5 4.5 4.5L19 7.5" />, s),
  x: (s) => regSvg(<path d="M6 6l12 12M18 6 6 18" />, s),
  plus: (s) => regSvg(<path d="M12 5v14M5 12h14" />, s),
  search: (s) => regSvg(<><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></>, s),
  calendar: (s) => regSvg(<><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></>, s),
  globe: (s) => regSvg(<><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.6 3.6 5.4 3.6 8.5s-1.2 5.9-3.6 8.5c-2.4-2.6-3.6-5.4-3.6-8.5S9.6 6.1 12 3.5Z"/></>, s),
  video: (s) => regSvg(<><rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10.5 5-3v9l-5-3"/></>, s),
  doc: (s) => regSvg(<><path d="M6 3h8l4 4v14H6Z"/><path d="M14 3v4h4M9 12h6M9 16h4"/></>, s),
  pin: (s) => regSvg(<><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></>, s),
  mail: (s) => regSvg(<><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7 8 6 8-6"/></>, s),
  share: (s) => regSvg(<><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12"/></>, s),
  upload: (s) => regSvg(<path d="M12 16V4M7 9l5-5 5 5M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16" />, s),
  trash: (s) => regSvg(<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" />, s),
};

/* ---------- Primitives ---------- */
/** Open/close state for a floating panel, closed by outside click or Escape. */
function useRegPop() {
  const [open, setOpen] = useRgState(false);
  const ref = useRgRef(null);
  useRgEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);
  return { open, setOpen, ref };
}

function RegToggle({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`rg-toggle ${checked ? 'on' : ''}`} onClick={() => onChange(!checked)}>
      <span/>
    </button>
  );
}

/** Two-to-four option switch with a sliding thumb. */
function RegSeg({ value, options, onChange, label, size = 'md' }) {
  const idx = Math.max(0, options.findIndex(o => o.value === value));
  return (
    <div className={`rg-seg ${size}`} role="radiogroup" aria-label={label} style={{ '--n': options.length, '--i': idx }}>
      <span className="rg-seg-thumb" aria-hidden="true"/>
      {options.map(o => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} className={o.value === value ? 'on' : ''} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

function RegAvatar({ person, size = 24 }) {
  return person.avatar
    ? <img className="rg-avatar" src={person.avatar} alt="" style={{ width: size, height: size }}/>
    : <span className="rg-avatar rg-avatar-ini" style={{ width: size, height: size, fontSize: size * 0.42 }}>{person.name.charAt(0)}</span>;
}

/** Cover art: the uploaded/preset image, or the theme gradient with the event's first letter. */
function RegCover({ name, cover, themeId, className = '', letterSize }) {
  const t = regTheme(themeId);
  if (cover) return <div className={`rg-cover ${className}`} style={{ backgroundImage: `url("${cover}")` }}/>;
  return (
    <div className={`rg-cover rg-cover-letter ${className}`} style={{ '--c1': t.a1, '--c2': t.a2, fontFamily: REG_FONTS[t.font] }}>
      <span style={letterSize ? { fontSize: letterSize } : undefined}>{(name || '').trim().charAt(0).toUpperCase() || 'E'}</span>
    </div>
  );
}

/** Theme wash behind a page: soft tint, drifting blobs and the theme's animated pattern. */
function RegBackdrop({ theme }) {
  const motion = REG_LINE_PATTERNS.includes(theme.pattern) ? 'beam' : 'spot';
  return (
    <div className="rg-backdrop" aria-hidden="true">
      <div className="rg-wash"/>
      <span className="rg-blob b1"/><span className="rg-blob b2"/><span className="rg-blob b3"/>
      <div key={theme.id} className={`rg-pattern p-${theme.pattern}`}>
        <div className="rg-pattern-base"/>
        <div className={`rg-pattern-hi ${motion}`}/>
      </div>
    </div>
  );
}

/** Theme card: current swatch, Reset / Shuffle, and the preset row. */
function RegThemeCard({ themeId, onChange, note = 'The page takes the theme’s colour. So will the event’s public page.' }) {
  const t = regTheme(themeId);
  const shuffle = () => {
    const others = REG_THEMES.filter(x => x.id !== themeId);
    onChange(others[Math.floor(Math.random() * others.length)].id);
  };
  return (
    <section className="rg-theme-card">
      <div className="rg-theme-head">
        <span className="rg-theme-swatch" style={{ '--c1': t.a1, '--c2': t.a2 }}/>
        <div className="rg-theme-name">
          <span className="rg-micro">Theme</span>
          <strong>{t.name}</strong>
        </div>
        <button type="button" className="rg-icon-btn" onClick={() => onChange(REG_DEFAULT_THEME)} disabled={themeId === REG_DEFAULT_THEME} title="Reset to Graphite" aria-label="Reset theme">{RegIcon.reset(16)}</button>
        <button type="button" className="rg-icon-btn" onClick={shuffle} title="Shuffle theme" aria-label="Shuffle theme">{RegIcon.shuffle(16)}</button>
      </div>
      <div className="rg-theme-row" role="radiogroup" aria-label="Theme presets">
        {REG_THEMES.map(x => (
          <button key={x.id} type="button" role="radio" aria-checked={x.id === themeId} title={x.name} aria-label={x.name}
            className={`rg-theme-dot ${x.id === themeId ? 'on' : ''}`} style={{ '--c1': x.a1, '--c2': x.a2 }} onClick={() => onChange(x.id)}/>
        ))}
      </div>
      {note && <p className="rg-help">{note}</p>}
    </section>
  );
}

/* ---------- Date & time ---------- */
const REG_TIMES = Array.from({ length: 48 }, (_, i) => ({ h: Math.floor(i / 2), m: (i % 2) * 30 }));
const regTimeLabel = ({ h, m }) => new Date(2000, 0, 1, h, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
function regWithTime(iso, h, m) { const d = new Date(iso); d.setHours(h, m, 0, 0); return d.toISOString(); }

function RegCalendar({ value, onPick }) {
  const sel = new Date(value);
  const [view, setView] = useRgState(() => new Date(sel.getFullYear(), sel.getMonth(), 1));
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const first = view.getDay();
  const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: first + days }, (_, i) => (i < first ? null : i - first + 1));
  const move = (n) => setView(v => new Date(v.getFullYear(), v.getMonth() + n, 1));
  return (
    <div className="rg-cal">
      <div className="rg-cal-head">
        <strong>{view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</strong>
        <button type="button" className="rg-icon-btn sm" onClick={() => move(-1)} aria-label="Previous month"><span style={{ transform: 'rotate(180deg)', display: 'grid' }}>{RegIcon.chevron(15)}</span></button>
        <button type="button" className="rg-icon-btn sm" onClick={() => move(1)} aria-label="Next month">{RegIcon.chevron(15)}</button>
      </div>
      <div className="rg-cal-grid">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="rg-cal-dow">{d}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={i}/>;
          const date = new Date(view.getFullYear(), view.getMonth(), d);
          const isSel = date.toDateString() === sel.toDateString();
          const isPast = date < today;
          return (
            <button key={i} type="button" className={`rg-cal-day ${isSel ? 'on' : ''} ${date.getTime() === today.getTime() ? 'today' : ''}`} disabled={isPast}
              onClick={() => { const n = new Date(value); n.setFullYear(date.getFullYear(), date.getMonth(), date.getDate()); onPick(n.toISOString()); }}>{d}</button>
          );
        })}
      </div>
    </div>
  );
}

function RegTimeList({ value, onPick, after }) {
  const cur = new Date(value);
  const listRef = useRgRef(null);
  useRgEffect(() => { listRef.current?.querySelector('.on')?.scrollIntoView({ block: 'center' }); }, []);
  return (
    <div className="rg-times" ref={listRef} role="listbox" aria-label="Time">
      {REG_TIMES.map(t => {
        const on = cur.getHours() === t.h && cur.getMinutes() === t.m;
        const disabled = after != null && t.h * 60 + t.m <= after;
        return (
          <button key={`${t.h}:${t.m}`} type="button" role="option" aria-selected={on} className={on ? 'on' : ''} disabled={disabled} onClick={() => onPick(t)}>{regTimeLabel(t)}</button>
        );
      })}
    </div>
  );
}

/** Start: date + time in one floating picker. */
function RegDateTimeField({ value, onChange }) {
  const pop = useRegPop();
  return (
    <div className="rg-pop-wrap" ref={pop.ref}>
      <button type="button" className={`rg-field-btn ${pop.open ? 'open' : ''}`} onClick={() => pop.setOpen(o => !o)} aria-haspopup="dialog" aria-expanded={pop.open}>
        <span>{regFmt.day(value)}</span><span className="rg-field-sep"/><span>{regFmt.time(value)}</span>
      </button>
      {pop.open && (
        <div className="rg-float rg-dt-pop" role="dialog" aria-label="Pick a start date and time">
          <RegCalendar value={value} onPick={onChange}/>
          <RegTimeList value={value} onPick={(t) => { onChange(regWithTime(value, t.h, t.m)); pop.setOpen(false); }}/>
        </div>
      )}
    </div>
  );
}

/** End: a time on the start day (must be after the start). */
function RegTimeField({ value, startIso, onChange }) {
  const pop = useRegPop();
  const s = new Date(startIso);
  return (
    <div className="rg-pop-wrap" ref={pop.ref}>
      <button type="button" className={`rg-field-btn ${pop.open ? 'open' : ''}`} onClick={() => pop.setOpen(o => !o)} aria-haspopup="listbox" aria-expanded={pop.open}>
        {regFmt.time(value)}
      </button>
      {pop.open && (
        <div className="rg-float rg-time-pop">
          <RegTimeList value={value} after={s.getHours() * 60 + s.getMinutes()} onPick={(t) => { onChange(regWithTime(startIso, t.h, t.m)); pop.setOpen(false); }}/>
        </div>
      )}
    </div>
  );
}

function RegTzField({ value, onChange }) {
  const pop = useRegPop();
  const tz = regTz(value);
  return (
    <div className="rg-pop-wrap" ref={pop.ref}>
      <button type="button" className={`rg-tz-btn ${pop.open ? 'open' : ''}`} onClick={() => pop.setOpen(o => !o)} aria-haspopup="listbox" aria-expanded={pop.open}>
        {RegIcon.globe(15)}<span>{tz.label}</span>{tz.short && <em>{tz.short}</em>}{RegIcon.caret(14)}
      </button>
      {pop.open && (
        <div className="rg-float rg-menu" role="listbox" aria-label="Time zone">
          {REG_TZS.map(t => (
            <button key={t.id} type="button" role="option" aria-selected={t.id === value} className={t.id === value ? 'on' : ''} onClick={() => { onChange(t.id); pop.setOpen(false); }}>
              <span>{t.label}</span><em>{t.short}</em>{t.id === value && RegIcon.check(15)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Confirmation dialog: solid panel over a light blur. */
function RegDialog({ title, body, confirm, danger, onConfirm, onClose }) {
  useRgEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return ReactDOM.createPortal(
    <div className="rg-dialog-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="rg-dialog" role="dialog" aria-modal="true" aria-label={title}>
        <h3>{title}</h3>
        <p>{body}</p>
        <div className="rg-dialog-actions">
          <button type="button" className="rg-btn ghost" onClick={onClose}>Keep it</button>
          <button type="button" className={`rg-btn ${danger ? 'danger' : 'primary'}`} onClick={onConfirm} autoFocus>{confirm}</button>
        </div>
      </div>
    </div>,
    document.body
  );
}

Object.assign(window, {
  RegCore: {
    REG_THEMES, REG_DEFAULT_THEME, REG_FONTS, REG_HOSTS, REG_ME, REG_COVERS, REG_TZS, REG_STATUS_LABEL,
    regTheme, regThemeVars, useRegDark, regTz, regLocalTz, regFmt, regPublicUrl, regSlug, regNewEvent,
    regGetEvents, regSetEvents, regUpdateEvent, useRegEvents, useRegEvent, regStatus, regPriceLabel, regWithTime,
    RegIcon, useRegPop, RegToggle, RegSeg, RegAvatar, RegCover, RegBackdrop, RegThemeCard,
    RegDateTimeField, RegTimeField, RegTzField, RegDialog,
  },
});
