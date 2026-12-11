/* global React, ReactDOM, Icon, PlatformPages, PLATFORM, CreateEventModal, RegistrationApp, ChangePlanModal, SpacePickerModal, IntegrationsPage, SpacesDashboard */
// Event Platform — shell (sidebar + header), Home dashboard, page router

const { useState: useShellState, useRef: useShellRef, useEffect: useShellFx, useCallback: useShellCallback } = React;

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'spaces', label: 'My Spaces', icon: 'grid' },
  { id: 'registration', label: 'Registration', icon: 'doc' },
  { id: 'events', label: 'Events', icon: 'calendar' },
  { id: 'analytics', label: 'Analytics', icon: 'chart' },
  { id: 'people', label: 'People', icon: 'users' },
  { id: 'studio', label: 'SpatialChat Studio', icon: 'layers' },
  { id: 'ai', label: 'SpatialChat AI', icon: 'chat' },
  { id: 'revenue', label: 'Revenue', icon: 'wallet' },
  { id: 'integrations', label: 'Integrations', icon: 'plug' },
  { id: 'billing', label: 'Billing', icon: 'receipt' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
  { id: 'support', label: 'Support', icon: 'help' },
];

// ---- charts ----
function AreaChart({ data, fmt }) {
  const W = 640, H = 240, padX = 8, padTop = 18, padB = 28;
  const innerW = W - padX * 2, innerH = H - padTop - padB;
  const max = Math.max(...data.map(d => d.v)) * 1.15 || 1;
  const stepX = innerW / (data.length - 1);
  const x = i => padX + i * stepX;
  const y = v => padTop + innerH - (v / max) * innerH;
  let line = `M ${x(0)} ${y(data[0].v)}`;
  for (let i = 1; i < data.length; i++) {
    const xc = (x(i - 1) + x(i)) / 2, yc = (y(data[i - 1].v) + y(data[i].v)) / 2;
    line += ` Q ${x(i - 1)} ${y(data[i - 1].v)} ${xc} ${yc}`;
  }
  line += ` T ${x(data.length - 1)} ${y(data[data.length - 1].v)}`;
  const area = `${line} L ${x(data.length - 1)} ${padTop + innerH} L ${x(0)} ${padTop + innerH} Z`;
  const ticks = [0, max / 2, max];
  return (
    <svg className="plat-area" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="platArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--plat-ink)" stopOpacity="0.18"/>
          <stop offset="100%" stopColor="var(--plat-ink)" stopOpacity="0.01"/>
        </linearGradient>
      </defs>
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={padX} x2={W - padX} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth="1" strokeDasharray="3 4" vectorEffect="non-scaling-stroke"/>
          <text className="plat-axis" x={padX} y={y(t) - 3}>{fmt ? fmt(t) : Math.round(t)}</text>
        </g>
      ))}
      <path d={area} fill="url(#platArea)"/>
      <path d={line} fill="none" stroke="var(--plat-ink)" strokeWidth="2.25" vectorEffect="non-scaling-stroke" strokeLinecap="round"/>
      {data.map((d, i) => <text key={i} className="plat-axis" x={x(i)} y={H - 8} textAnchor="middle">{d.m}</text>)}
    </svg>
  );
}

function Donut({ segments }) {
  const r = 60, cx = 84, cy = 84, sw = 18;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg className="plat-donut" viewBox="0 0 168 168">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={sw}/>
      {segments.map((s, i) => {
        const len = (s.pct / 100) * circ;
        const seg = <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth={sw}
          strokeDasharray={`${len} ${circ - len}`} strokeDashoffset={-offset} transform={`rotate(-90 ${cx} ${cy})`}/>;
        offset += len;
        return seg;
      })}
    </svg>
  );
}

// Combo chart — daily new registrations (bars) + cumulative total (line)
function ComboChart({ data }) {
  const W = 660, H = 220, padL = 40, padR = 16, padTop = 14, padB = 30;
  const innerW = W - padL - padR, innerH = H - padTop - padB;
  const maxN = Math.max(...data.map(d => d.n)) * 1.15 || 1;
  let cum = 0; const cumData = data.map(d => (cum += d.n));
  const maxC = cum * 1.05 || 1;
  const bw = innerW / data.length;
  const xC = i => padL + bw * i + bw / 2;
  const yN = v => padTop + innerH - (v / maxN) * innerH;
  const yC = v => padTop + innerH - (v / maxC) * innerH;
  let line = `M ${xC(0)} ${yC(cumData[0])}`;
  for (let i = 1; i < cumData.length; i++) {
    const xc = (xC(i - 1) + xC(i)) / 2;
    line += ` Q ${xC(i - 1)} ${yC(cumData[i - 1])} ${xc} ${(yC(cumData[i - 1]) + yC(cumData[i])) / 2}`;
  }
  line += ` T ${xC(data.length - 1)} ${yC(cumData[data.length - 1])}`;
  const ticks = [0, maxN / 2, maxN];
  return (
    <svg className="plat-area hw-chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
      {ticks.map((t, i) => (
        <g key={i}>
          <line className="hw-chart-grid" x1={padL} x2={W - padR} y1={yN(t)} y2={yN(t)} strokeWidth="1" vectorEffect="non-scaling-stroke"/>
          <text className="plat-axis" x={padL - 8} y={yN(t)} textAnchor="end" dominantBaseline="middle">{Math.round(t)}</text>
        </g>
      ))}
      {data.map((d, i) => {
        const bh = (d.n / maxN) * innerH;
        return <rect key={i} className="hw-chart-bar" x={xC(i) - bw * 0.22} y={padTop + innerH - bh} width={bw * 0.44} height={Math.max(bh, 1)} rx="3" opacity={0.22 + (d.n / maxN) * 0.68}/>;
      })}
      <path className="hw-chart-line" d={line} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round"/>
      {cumData.map((v, i) => i === cumData.length - 1 ? <circle key={i} className="hw-chart-dot" cx={xC(i)} cy={yC(v)} r="3.5"/> : null)}
      {data.map((d, i) => (i % 2 === 0) && <text key={`lbl-${i}`} className="plat-axis" x={xC(i)} y={H - 8} textAnchor="middle">{d.d}</text>)}
    </svg>
  );
}

// Simple smooth line chart
function LineChart({ data, valKey, labelKey }) {
  const W = 560, H = 200, padL = 36, padR = 12, padTop = 14, padB = 30;
  const innerW = W - padL - padR, innerH = H - padTop - padB;
  const max = Math.max(...data.map(d => d[valKey])) * 1.15 || 1;
  const stepX = innerW / Math.max(data.length - 1, 1);
  const x = i => padL + i * stepX;
  const y = v => padTop + innerH - (v / max) * innerH;
  let line = `M ${x(0)} ${y(data[0][valKey])}`;
  for (let i = 1; i < data.length; i++) {
    const xc = (x(i - 1) + x(i)) / 2;
    line += ` Q ${x(i - 1)} ${y(data[i - 1][valKey])} ${xc} ${(y(data[i - 1][valKey]) + y(data[i][valKey])) / 2}`;
  }
  line += ` T ${x(data.length - 1)} ${y(data[data.length - 1][valKey])}`;
  const ticks = [0, max / 2, max];
  return (
    <svg className="plat-area hw-chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" style={{ aspectRatio: '560 / 200' }}>
      {ticks.map((t, i) => (
        <g key={i}>
          <line className="hw-chart-grid" x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} strokeWidth="1" vectorEffect="non-scaling-stroke"/>
          <text className="plat-axis" x={padL - 8} y={y(t)} textAnchor="end" dominantBaseline="middle">{Math.round(t)}</text>
        </g>
      ))}
      <path className="hw-chart-line" d={line} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round"/>
      {data.map((d, i) => (
        <circle key={`d-${i}`} className="hw-chart-dot" cx={x(i)} cy={y(d[valKey])} r={i === data.length - 1 ? 3.5 : 2.25} opacity={i === data.length - 1 ? 1 : 0.55}/>
      ))}
      {data.map((d, i) => <text key={i} className="plat-axis" x={x(i)} y={H - 8} textAnchor="middle">{d[labelKey]}</text>)}
    </svg>
  );
}

// Ranked breakdown — editorial list (replaces donut for Home insights)
function RankList({ segments, center, valueKey, maxKey }) {
  const max = Math.max(...segments.map(s => s.pct || parseFloat(String(s[maxKey || valueKey]).replace(/[^0-9.]/g, '')) || 0), 1);
  return (
    <div className="hw-rank">
      <div className="hw-rank-hero">
        <div className="hw-rank-total">{center}</div>
        <div className="hw-rank-total-lbl">Total</div>
      </div>
      <div className="hw-rank-list">
        {segments.map(s => {
          const w = Math.max(6, (s.pct / max) * 100);
          return (
            <div key={s.name} className="hw-rank-row">
              <div className="hw-rank-top">
                <span className="hw-rank-name">{s.name}</span>
                <span className="hw-rank-val">{s[valueKey]}</span>
              </div>
              <div className="hw-rank-track"><span className="hw-rank-fill" style={{ width: `${w}%` }}/></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Keep DonutLegend for any non-Home use
function DonutLegend({ segments, center, valueKey }) {
  return <RankList segments={segments} center={center} valueKey={valueKey} />;
}

function UpcomingEventCard({ event: e, onEdit, onEnter, onToast, onNav }) {
  const [menuOpen, setMenuOpen] = useShellState(false);
  const menuRef = useShellRef(null);

  useShellFx(() => {
    if (!menuOpen) return;
    const onDown = (ev) => { if (!menuRef.current?.contains(ev.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [menuOpen]);

  const actions = [
    { id: 'edit', label: 'Edit event', icon: 'pencil', run: () => onEdit?.(e) },
    { id: 'agenda', label: 'Agenda & rooms', icon: 'calendar', run: () => onEdit?.(e, 'agenda') },
    { id: 'tickets', label: 'Tickets & pricing', icon: 'receipt', run: () => onEdit?.(e, 'tickets') },
    { id: 'emails', label: 'Emails', icon: 'chat', run: () => onEdit?.(e, 'emails') },
    { id: 'invite', label: 'Invite attendees', icon: 'invite', run: () => onEdit?.(e, 'details') },
    { id: 'share', label: 'Copy share link', icon: 'share', run: () => { onToast?.('Share link copied'); setMenuOpen(false); } },
    { id: 'dup', label: 'Duplicate event', icon: 'plus', run: () => { onToast?.(`Duplicated “${e.name}”`); setMenuOpen(false); } },
    { id: 'cancel', label: 'Cancel event', icon: 'close', danger: true, run: () => { onToast?.('Event cancelled'); setMenuOpen(false); } },
  ];

  return (
    <div className="home-up-card">
      <div
        className="home-up-cover"
        style={e.cover ? { backgroundImage: `url('${e.cover}')` } : undefined}
      >
        <div className="home-up-cover-shade"/>
        <span className={`plat-tag home-up-cover-tag ${e.status === 'Live' ? 'live' : e.status === 'Upcoming' ? 'upcoming' : 'ended'}`}>{e.status}</span>
      </div>
      <div className="home-up-body">
        <div className="home-up-top">
          <span className="home-up-date">{e.date}</span>
        </div>
        <div className="home-up-name">{e.name}</div>
        <div className="home-up-meta">{e.host} · {e.registered || e.attendees} registered · {e.tickets}</div>
        <div className="home-up-actions">
          <button type="button" className="home-up-btn primary" onClick={() => onEdit?.(e)}>
            <Icon.pencil size={13}/> Edit
          </button>
          <button type="button" className="home-up-btn" onClick={() => onEnter?.()}>
            <Icon.door size={13}/> Enter
          </button>
          <button type="button" className="home-up-btn" onClick={() => onNav?.('registration')}>
            <Icon.users size={13}/> Guests
          </button>
          <div className="home-up-more" ref={menuRef}>
            <button
              type="button"
              className={`home-up-btn icon ${menuOpen ? 'on' : ''}`}
              title="More actions"
              aria-label="More actions"
              onClick={() => setMenuOpen(o => !o)}
            >
              <Icon.more size={14}/>
            </button>
            {menuOpen && (
              <div className="home-up-menu">
                {actions.map(a => {
                  const Ic = Icon[a.icon] || Icon.settings;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      className={`home-up-menu-item ${a.danger ? 'danger' : ''}`}
                      onClick={() => { a.run(); setMenuOpen(false); }}
                    >
                      <Ic size={14}/> {a.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function HomePage({ onEnterRoom, onNav, onCreateEvent, onEditEvent, onToast, headerTarget }) {
  const h = PLATFORM.home;
  const firstName = (PLATFORM.user?.name || 'there').split(' ')[0];
  const STORAGE_KEY = 'sc-home-widgets-v7';
  const [dateFrom, setDateFrom] = useShellState('2026-04-01');
  const [dateTo, setDateTo] = useShellState('2026-05-31');
  const [rangePreset, setRangePreset] = useShellState('all');
  const [dateRangeOpen, setDateRangeOpen] = useShellState(false);
  const applyRangePreset = (value) => {
    setRangePreset(value);
    const ranges = {
      '30d': ['2026-05-02', '2026-05-31'],
      '60d': ['2026-04-02', '2026-05-31'],
      'q2': ['2026-04-01', '2026-06-30'],
      'all': ['2026-04-01', '2026-05-31'],
    };
    const next = ranges[value];
    if (next) { setDateFrom(next[0]); setDateTo(next[1]); }
  };
  const shortDate = (date) => new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const WIDGET_CATALOG = {
    'reg-timeline': {
      label: 'Registrations timeline',
      desc: 'Daily new vs cumulative total',
      defaultTitle: 'Registrations',
      defaultSub: 'New daily · cumulative trend',
      span: 2,
      group: 'charts',
    },
    'weekly-reg': {
      label: 'Weekly registrations',
      desc: 'New registrations per week',
      defaultTitle: 'Weekly registrations',
      defaultSub: 'New per week',
      span: 1,
      group: 'charts',
    },
    'stat-trio': {
      label: 'Registration summary',
      desc: 'Registrants, first-time & returning',
      defaultTitle: 'Registration summary',
      defaultSub: 'Across your events',
      span: 2,
      group: 'metrics',
    },
    'revenue-ticket': {
      label: 'Revenue by ticket',
      desc: 'Breakdown across ticket tiers',
      defaultTitle: 'Revenue by ticket',
      defaultSub: 'Share of ticket sales',
      span: 1,
      group: 'charts',
    },
    'reg-ticket': {
      label: 'Registrations by ticket',
      desc: 'Distribution by ticket type',
      defaultTitle: 'Registrations by ticket',
      defaultSub: `${h.regTotal} total registrations`,
      span: 1,
      group: 'charts',
    },
    'event-performance': {
      label: 'Event performance',
      desc: 'Exploration rate by event',
      defaultTitle: 'Exploration',
      defaultSub: 'Share of rooms visited',
      span: 1,
      group: 'lists',
    },
    'recent-activity': {
      label: 'Recent activity',
      desc: 'Highlights from your events',
      defaultTitle: 'Highlights',
      defaultSub: 'From recent sessions',
      span: 1,
      group: 'lists',
    },
    'engagement-mix': {
      label: 'Engagement actions',
      desc: 'Mic, chat, camera & shares across events',
      defaultTitle: 'Engagement',
      defaultSub: 'Tracked actions across events',
      span: 1,
      group: 'lists',
    },
    'personas': {
      label: 'Audience personas',
      desc: 'Explorer, Observer, Connector, Drop-in',
      defaultTitle: 'Personas',
      defaultSub: 'How people showed up',
      span: 1,
      group: 'lists',
    },
    'audience-geo': {
      label: 'Audience geography',
      desc: 'Where registrants joined from',
      defaultTitle: 'Geography',
      defaultSub: 'Share of attendees by region',
      span: 1,
      group: 'lists',
    },
  };

  const DEFAULT_LAYOUT = [
    { id: 'reg-timeline', visible: false, span: 2 },
    { id: 'audience-geo', visible: false, span: 1 },
    { id: 'recent-activity', visible: false, span: 1 },
    { id: 'engagement-mix', visible: false, span: 1 },
    { id: 'revenue-ticket', visible: false, span: 1 },
    { id: 'stat-trio', visible: false, span: 2 },
    { id: 'personas', visible: false, span: 1 },
    { id: 'reg-ticket', visible: false, span: 1 },
    { id: 'event-performance', visible: false, span: 1 },
    { id: 'weekly-reg', visible: false, span: 1 },
  ];

  const loadLayout = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_LAYOUT;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return DEFAULT_LAYOUT;
      const known = new Set(Object.keys(WIDGET_CATALOG));
      const cleaned = parsed.filter(w => known.has(w.id)).map(w => ({
        id: w.id,
        visible: w.visible !== false,
        span: w.span === 2 ? 2 : 1,
        title: w.title || '',
        sub: w.sub || '',
      }));
      DEFAULT_LAYOUT.forEach(def => {
        if (!cleaned.some(w => w.id === def.id)) cleaned.push({ ...def });
      });
      return cleaned;
    } catch { return DEFAULT_LAYOUT; }
  };

  const [layout, setLayout] = useShellState(loadLayout);
  const [editing, setEditing] = useShellState(false);
  const [addOpen, setAddOpen] = useShellState(false);
  const [settingsId, setSettingsId] = useShellState(null);

  const persist = (next) => {
    setLayout(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const visibleWidgets = layout.filter(w => w.visible);
  const hiddenWidgets = layout.filter(w => !w.visible);

  const meta = (id) => WIDGET_CATALOG[id] || {};
  const titleOf = (w) => w.title || meta(w.id).defaultTitle || w.id;
  const subOf = (w) => w.sub || meta(w.id).defaultSub || '';

  const updateWidget = (id, patch) => persist(layout.map(w => w.id === id ? { ...w, ...patch } : w));
  const removeWidget = (id) => updateWidget(id, { visible: false });
  const addWidget = (id) => updateWidget(id, { visible: true });
  const moveWidget = (id, dir) => {
    const vis = layout.filter(w => w.visible);
    const idx = vis.findIndex(w => w.id === id);
    if (idx < 0) return;
    const swap = dir === 'up' ? idx - 1 : idx + 1;
    if (swap < 0 || swap >= vis.length) return;
    const order = vis.map(w => w.id);
    [order[idx], order[swap]] = [order[swap], order[idx]];
    const hidden = layout.filter(w => !w.visible);
    const reordered = order.map(oid => layout.find(w => w.id === oid)).concat(hidden);
    persist(reordered);
  };

  const resetLayout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setLayout(DEFAULT_LAYOUT.map(w => ({ ...w })));
    setSettingsId(null);
    setAddOpen(false);
  };

  const renderWidgetBody = (w) => {
    switch (w.id) {
      case 'reg-timeline':
        return (
          <>
            <div className="plat-card-head">
              <div>
                <div className="plat-card-title">{titleOf(w)}</div>
                <div className="plat-card-sub">{subOf(w)}</div>
              </div>
              {!editing && <span className="plat-card-link" onClick={() => onNav('analytics')}>Details <Icon.expand size={12}/></span>}
            </div>
            <div className="hw-chart-legend">
              <span><i className="hw-lg-bar"/> New</span>
              <span><i className="hw-lg-line"/> Cumulative</span>
            </div>
            <ComboChart data={h.regTimeline}/>
          </>
        );
      case 'weekly-reg':
        return (
          <>
            <div className="plat-card-head">
              <div>
                <div className="plat-card-title">{titleOf(w)}</div>
                <div className="plat-card-sub">{subOf(w)}</div>
              </div>
            </div>
            <LineChart data={h.weeklyReg} valKey="v" labelKey="w"/>
          </>
        );
      case 'stat-trio':
        return (
          <div className="home-stat-trio-inner">
            {(editing || !w.title) && (
              <div className="home-widget-section-label">
                <div className="plat-card-title">{titleOf(w)}</div>
                {subOf(w) && <div className="plat-card-sub">{subOf(w)}</div>}
              </div>
            )}
            <div className="plat-trio" style={{ marginBottom: 0 }}>
              {h.statTrio.map(s => (
                <div key={s.label} className="plat-stat-big">
                  <div className="plat-stat-big-label">{s.label}</div>
                  <div className="plat-stat-big-val">{s.value.toLocaleString()}</div>
                  <div className="plat-stat-big-sub">{s.sub}</div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'revenue-ticket':
        return (
          <>
            <div className="plat-card-head">
              <div>
                <div className="plat-card-title">{titleOf(w)}</div>
                <div className="plat-card-sub">{subOf(w)}</div>
              </div>
              {!editing && <span className="plat-card-link" onClick={() => onNav('revenue')}>Revenue <Icon.expand size={12}/></span>}
            </div>
            <RankList segments={h.revenueByTicket} center={h.revenueTotal} valueKey="amt"/>
          </>
        );
      case 'reg-ticket':
        return (
          <>
            <div className="plat-card-head">
              <div>
                <div className="plat-card-title">{titleOf(w)}</div>
                <div className="plat-card-sub">{subOf(w)}</div>
              </div>
            </div>
            <RankList segments={h.regByTicket} center={h.regTotal} valueKey="cnt"/>
          </>
        );
      case 'event-performance':
        return (
          <>
            <div className="plat-card-head" style={{ marginBottom: 4 }}>
              <div>
                <div className="plat-card-title">{titleOf(w)}</div>
                <div className="plat-card-sub">{subOf(w)}</div>
              </div>
              {!editing && <span className="plat-card-link" onClick={() => onNav('analytics')}>Analytics <Icon.expand size={12}/></span>}
            </div>
            <div className="hw-perf">
              {h.performance.map(p => (
                <div key={p.name} className="hw-perf-row">
                  <div className="hw-perf-top">
                    <span className="hw-perf-name">{p.name}</span>
                    <span className="hw-perf-pct">{p.pct}%</span>
                  </div>
                  <div className="hw-perf-track"><span className="hw-perf-fill" style={{ width: `${p.pct}%` }}/></div>
                </div>
              ))}
            </div>
          </>
        );
      case 'recent-activity':
        return (
          <>
            <div className="plat-card-head" style={{ marginBottom: 4 }}>
              <div>
                <div className="plat-card-title">{titleOf(w)}</div>
                <div className="plat-card-sub">{subOf(w)}</div>
              </div>
            </div>
            <div className="hw-feed">
              {h.activity.map((a, i) => (
                <div key={i} className="hw-feed-row">
                  <div className="hw-feed-when">{a.when}</div>
                  <div className="hw-feed-text"><b>{a.who}</b> {a.act}</div>
                </div>
              ))}
            </div>
          </>
        );
      case 'engagement-mix': {
        const actions = (PLATFORM.engagement?.actions || []).slice(0, 5);
        const max = Math.max(...actions.map(a => a.count), 1);
        return (
          <>
            <div className="plat-card-head" style={{ marginBottom: 4 }}>
              <div>
                <div className="plat-card-title">{titleOf(w)}</div>
                <div className="plat-card-sub">{subOf(w)}</div>
              </div>
              {!editing && <span className="plat-card-link" onClick={() => onNav('engagement')}>Engagement <Icon.expand size={12}/></span>}
            </div>
            <div className="hw-perf">
              {actions.map(a => (
                <div key={a.name} className="hw-perf-row">
                  <div className="hw-perf-top">
                    <span className="hw-perf-name">{a.name}</span>
                    <span className="hw-perf-pct">{a.count}</span>
                  </div>
                  <div className="hw-perf-track"><span className="hw-perf-fill" style={{ width: `${(a.count / max) * 100}%` }}/></div>
                </div>
              ))}
            </div>
          </>
        );
      }
      case 'personas': {
        const personas = PLATFORM.personaTotals || [];
        const total = personas.reduce((n, p) => n + p.count, 0) || 1;
        return (
          <>
            <div className="plat-card-head" style={{ marginBottom: 4 }}>
              <div>
                <div className="plat-card-title">{titleOf(w)}</div>
                <div className="plat-card-sub">{subOf(w)}</div>
              </div>
              {!editing && <span className="plat-card-link" onClick={() => onNav('analytics')}>Analytics <Icon.expand size={12}/></span>}
            </div>
            <div className="hw-persona">
              {personas.map(p => (
                <div key={p.name} className="hw-persona-row">
                  <span className="hw-persona-dot" style={{ background: p.color }}/>
                  <span className="hw-persona-name">{p.name}</span>
                  <span className="hw-persona-cnt">{p.count}</span>
                  <span className="hw-persona-pct">{Math.round((p.count / total) * 100)}%</span>
                </div>
              ))}
            </div>
          </>
        );
      }
      case 'audience-geo':
        return (
          <>
            <div className="plat-card-head" style={{ marginBottom: 4 }}>
              <div>
                <div className="plat-card-title">{titleOf(w)}</div>
                <div className="plat-card-sub">{subOf(w)}</div>
              </div>
            </div>
            <div className="hw-perf">
              {h.geo.map(g => (
                <div key={g.name} className="hw-perf-row">
                  <div className="hw-perf-top">
                    <span className="hw-perf-name">{g.name}</span>
                    <span className="hw-perf-pct">{g.pct}%</span>
                  </div>
                  <div className="hw-perf-track"><span className="hw-perf-fill" style={{ width: `${g.pct}%`, background: g.color }}/></div>
                </div>
              ))}
            </div>
          </>
        );
      default: return null;
    }
  };

  const settingsWidget = settingsId ? layout.find(w => w.id === settingsId) : null;
  const analyzedEvents = Object.values(window.EVENTS_DATA || {}).filter(event => {
    const eventDate = new Date(event.date).getTime();
    return eventDate >= new Date(`${dateFrom}T00:00:00`).getTime() && eventDate <= new Date(`${dateTo}T23:59:59`).getTime();
  });
  const sourceAttendeeCount = analyzedEvents.reduce((sum, event) => sum + (event.kpis?.uniqueAttendees || 0), 0);
  const weightedKpi = (key) => analyzedEvents.reduce((sum, event) => sum + ((event.kpis?.[key] || 0) * (event.kpis?.uniqueAttendees || 0)), 0) / Math.max(sourceAttendeeCount, 1);
  const overviewScale = sourceAttendeeCount / 107;
  const registeredHeadline = Math.round(5721 * overviewScale);
  const attendeeCount = Math.round(registeredHeadline * 0.857);
  const onDemandHeadline = Math.round(2078 * overviewScale);
  const companiesHeadline = Math.round(88 * overviewScale);
  const averageTimeHeadline = sourceAttendeeCount ? 36.3 : 0;
  const revenueHeadline = Math.round(128420 * overviewScale);
  const sourceRooms = analyzedEvents.flatMap(event => event.rooms || []).sort((a, b) => b.attendees - a.attendees);
  const overviewRooms = sourceRooms.map(room => ({ ...room, attendees: Math.round(room.attendees * attendeeCount / Math.max(sourceAttendeeCount, 1)) }));
  const overviewAttendees = analyzedEvents.flatMap(event => event.topAttendees || []).sort((a, b) => b.score - a.score);
  const personaMap = new Map();
  analyzedEvents.flatMap(event => event.personas || []).forEach(persona => {
    const current = personaMap.get(persona.name) || { ...persona, count: 0 };
    current.count += persona.count;
    personaMap.set(persona.name, current);
  });
  const sourcePersonas = Array.from(personaMap.values()).sort((a, b) => b.count - a.count);
  const overviewPersonas = sourcePersonas.map(persona => ({ ...persona, count: Math.round(persona.count * attendeeCount / Math.max(sourceAttendeeCount, 1)) }));
  const actionScale = sourceAttendeeCount ? (18346 * overviewScale) / Math.max(analyzedEvents.reduce((sum, event) => sum + (event.actions || []).reduce((n, action) => n + action.count, 0), 0), 1) : 0;
  const overviewActions = analyzedEvents.flatMap(event => event.actions || []).sort((a, b) => b.count - a.count).map(action => ({ ...action, count: Math.round(action.count * actionScale) }));
  const pomona = {
    date: `${analyzedEvents.length} analyzed events`,
    kpis: {
      peakConcurrency: Math.round(1248 * overviewScale),
      avgDwell: averageTimeHeadline, medianDwell: sourceAttendeeCount ? 32.8 : 0,
      explorationRate: weightedKpi('explorationRate'), avgRooms: weightedKpi('avgRooms'),
      interactionRate: weightedKpi('interactionRate'), stayed30: weightedKpi('stayed30'), stayed60: weightedKpi('stayed60'),
    },
    rooms: overviewRooms, actions: overviewActions, topAttendees: overviewAttendees, personas: overviewPersonas,
  };
  const pomonaActions = Math.round(18346 * overviewScale);
  const registeredCount = registeredHeadline;
  const stayed30Count = Math.round(attendeeCount * pomona.kpis.stayed30 / 100);
  const stayed60Count = Math.round(attendeeCount * pomona.kpis.stayed60 / 100);
  const concurrencySeries = h.weeklyReg.map(point => ({ label: point.w, value: Math.round(point.v * overviewScale * 8.2) }));

  return (
    <>
      {headerTarget && ReactDOM.createPortal(<div className="home-premium-head">
        <div className="home-premium-brand">
          <div className="home-premium-greeting">
            <h1 className="home-premium-title">Good morning, {firstName}</h1>
            <span className="home-fresh"><i/> Updated now</span>
          </div>
        </div>
        {editing && <div className="plat-page-actions">
            <>
              <button className="home-dash-btn" onClick={() => setAddOpen(o => !o)}><Icon.plus size={14}/> Add widget</button>
              <button className="home-dash-btn" onClick={resetLayout}>Reset</button>
              <button className="plat-cta" onClick={() => { setEditing(false); setAddOpen(false); setSettingsId(null); }}>Done</button>
            </>
        </div>}
      </div>, headerTarget)}

      {!editing && (
        <>
          <section className="stripe-analytics">
            <div className="home-today">
              <div className="home-today-heading">
                <div><span className="home-today-eyebrow">Today</span><h2>Event activity</h2></div>
                <span className="home-today-time">Updated just now</span>
              </div>
              <div className="home-today-grid">
                <button type="button" onClick={() => onNav('registration')}><span>New registrations</span><strong>{Math.max(18, Math.round(registeredHeadline * .032)).toLocaleString()}</strong><small>Since midnight</small></button>
                <button type="button" onClick={() => onNav('analytics')}><span>Peak live audience</span><strong>{pomona.kpis.peakConcurrency.toLocaleString()}</strong><small>Across active events</small></button>
                <button type="button" onClick={() => onNav('revenue')}><span>Ticket revenue</span><strong>${Math.round(revenueHeadline * .067).toLocaleString()}</strong><small>Captured today</small></button>
              </div>
            </div>
            <div className="home-overview-heading">
              <div><span className="home-today-eyebrow">Your overview</span><h2>Performance at a glance</h2></div>
              <button type="button" onClick={() => onNav('analytics')}>Open analytics <Icon.caretRight size={13}/></button>
            </div>
            <div className="home-overview-filters">
              <div className="home-date-filter-wrap">
                <button type="button" className="home-date-trigger" aria-expanded={dateRangeOpen} onClick={() => setDateRangeOpen(open => !open)}>
                  <Icon.calendar size={14}/><span>{shortDate(dateFrom)} – {shortDate(dateTo)}</span><Icon.caretDown size={11}/>
                </button>
                {dateRangeOpen && <>
                  <div className="home-date-backdrop" onClick={() => setDateRangeOpen(false)}/>
                  <div className="home-date-popover">
                    <div className="home-date-popover-head"><strong>Date range</strong><span>Analytics overview</span></div>
                    <div className="home-date-presets">
                      {[['30d','30 days'],['60d','60 days'],['q2','Q2'],['all','All time']].map(([value,label]) => <button key={value} className={rangePreset === value ? 'active' : ''} onClick={() => applyRangePreset(value)}>{label}</button>)}
                    </div>
                    <div className="home-date-fields">
                      <label><span>From</span><input type="date" value={dateFrom} max={dateTo} onChange={event => { setDateFrom(event.target.value); setRangePreset('custom'); }}/></label>
                      <label><span>To</span><input type="date" value={dateTo} min={dateFrom} onChange={event => { setDateTo(event.target.value); setRangePreset('custom'); }}/></label>
                    </div>
                    <button className="home-date-apply" onClick={() => setDateRangeOpen(false)}>Done</button>
                  </div>
                </>}
              </div>
              <div className="home-overview-actions">
                <button className="home-dash-btn" onClick={() => setEditing(true)}><Icon.pencil size={14}/> Customize</button>
                <button className="plat-cta" onClick={onCreateEvent}><Icon.plus size={15}/> Create Event</button>
              </div>
            </div>
            <div className="home-overview-kpis" aria-label="Analytics overview">
              <article className="home-overview-kpi">
                <span className="home-overview-kpi-title">Registered</span>
                <span className="home-overview-kpi-sub">Total registrations</span>
                <strong>{registeredHeadline.toLocaleString()}</strong>
              </article>
              <article className="home-overview-kpi">
                <span className="home-overview-kpi-title">Attended</span>
                <span className="home-overview-kpi-sub">Unique attendees</span>
                <strong>{attendeeCount.toLocaleString()}</strong>
              </article>
              <article className="home-overview-kpi">
                <span className="home-overview-kpi-title">Average time spent</span>
                <span className="home-overview-kpi-sub">Across all event experiences</span>
                <strong>{averageTimeHeadline.toFixed(1)} min</strong>
              </article>
              <article className="home-overview-kpi home-overview-kpi-link" onClick={() => onNav('revenue')}>
                <span className="home-overview-kpi-title">Revenue</span>
                <span className="home-overview-kpi-sub">Gross ticket sales</span>
                <strong>${revenueHeadline.toLocaleString()}</strong>
              </article>
            </div>
            <div className="stripe-card-grid">
              <article className="stripe-card audience-card">
                <div className="stripe-card-head"><span>Audience</span><Icon.info size={13}/><button onClick={() => onNav('analytics')}><Icon.expand size={13}/></button></div>
                <div className="stripe-card-value">{attendeeCount}</div><div className="stripe-card-sub">unique attendees</div>
                <div className="stripe-stack"><i style={{width:'89.7%'}}/><i style={{width:'10.3%'}}/></div>
                <div className="stripe-list"><div><span><i className="guest"/>Guests</span><b>{Math.round(attendeeCount * .897).toLocaleString()}</b></div><div><span><i className="member"/>Members</span><b>{Math.round(attendeeCount * .103).toLocaleString()}</b></div></div>
                <div className="stripe-card-foot"><span>Across {analyzedEvents.length} analyzed events</span><button onClick={() => onNav('analytics')}>View all</button></div>
              </article>
              <article className="stripe-card chart-card">
                <div className="stripe-card-head"><span>Live audience</span><Icon.info size={13}/><button onClick={() => onNav('analytics')}><Icon.expand size={13}/></button></div>
                <div className="stripe-card-value">{pomona.kpis.peakConcurrency}</div><div className="stripe-card-sub">combined peak attendance across analyzed events</div>
                <LineChart data={concurrencySeries} valKey="value" labelKey="label"/>
                <div className="stripe-card-foot"><span>Recent registration trend</span><button onClick={() => onNav('analytics')}>More details</button></div>
              </article>
              <article className="stripe-card chart-card">
                <div className="stripe-card-head"><span>Time present</span><Icon.info size={13}/><button onClick={() => onNav('analytics')}><Icon.expand size={13}/></button></div>
                <div className="stripe-card-value">{pomona.kpis.medianDwell.toFixed(1)} min</div><div className="stripe-card-sub">weighted median attendee dwell</div>
                <div className="stripe-retention"><div><b>{pomona.kpis.stayed30.toFixed(1)}%</b><span>Stayed 30+ min</span><i><em style={{width:`${pomona.kpis.stayed30}%`}}/></i></div><div><b>{pomona.kpis.stayed60.toFixed(1)}%</b><span>Stayed 60+ min</span><i><em style={{width:`${pomona.kpis.stayed60}%`}}/></i></div></div>
                <div className="stripe-card-foot"><span>Average {pomona.kpis.avgDwell.toFixed(1)} min</span><button onClick={() => onNav('analytics')}>More details</button></div>
              </article>
              <article className="stripe-card">
                <div className="stripe-card-head"><span>Room distribution</span><Icon.info size={13}/><button onClick={() => onNav('analytics')}><Icon.expand size={13}/></button></div>
                <div className="stripe-card-value">{pomona.kpis.explorationRate.toFixed(1)}%</div><div className="stripe-card-sub">explored multiple rooms · {pomona.kpis.avgRooms.toFixed(1)} average</div>
                <div className="stripe-room-list">{(pomona?.rooms || []).slice(0,4).map(room => <div key={room.name}><span>{room.name}</span><b>{room.share}%</b><i><em style={{width:`${room.share}%`}}/></i></div>)}</div>
                <div className="stripe-card-foot"><span>{overviewRooms.length} rooms analyzed</span><button onClick={() => onNav('analytics')}>View all</button></div>
              </article>
              <article className="stripe-card">
                <div className="stripe-card-head"><span>Engagement actions</span><Icon.info size={13}/><button onClick={() => onNav('analytics')}><Icon.expand size={13}/></button></div>
                <div className="stripe-card-value">{pomonaActions}</div><div className="stripe-card-sub">tracked actions across analyzed events</div>
                <div className="stripe-action-list">{(pomona?.actions || []).slice(0,5).map(action => <div key={action.name}><span>{action.name}</span><b>{action.count}</b></div>)}</div>
                <div className="stripe-card-foot"><span>{pomona.kpis.interactionRate.toFixed(1)}% weighted interaction rate</span><button onClick={() => onNav('analytics')}>View all</button></div>
              </article>
              <article className="stripe-card stripe-revenue-card">
                <div className="stripe-card-head"><span>Revenue</span><Icon.info size={13}/><button onClick={() => onNav('revenue')}><Icon.expand size={13}/></button></div>
                <div className="stripe-card-value">${revenueHeadline.toLocaleString()}</div><div className="stripe-card-sub">gross ticket revenue across events</div>
                <div className="stripe-revenue-list">{h.revenueByTicket.slice(0,4).map(ticket => <div key={ticket.name}><span>{ticket.name}</span><b>${Math.round(revenueHeadline * ticket.pct / 100).toLocaleString()}</b><i><em style={{width:`${ticket.pct}%`}}/></i></div>)}</div>
                <div className="stripe-card-foot"><span>Across paid ticket tiers</span><button onClick={() => onNav('revenue')}>View revenue</button></div>
              </article>
              <article className="stripe-card">
                <div className="stripe-card-head"><span>Top attendees</span><Icon.info size={13}/><button onClick={() => onNav('analytics')}><Icon.expand size={13}/></button></div>
                <div className="stripe-top-list">{(pomona?.topAttendees || []).slice(0,4).map(person => <div key={person.name}><span><b>{person.name}</b><small>{person.persona} · {person.min} min</small></span><strong>{person.score}</strong></div>)}</div>
                <div className="stripe-card-foot"><span>Engagement score</span><button onClick={() => onNav('analytics')}>View all</button></div>
              </article>
              <article className="stripe-card">
                <div className="stripe-card-head"><span>Attendance funnel</span><Icon.info size={13}/><button onClick={() => onNav('registration')}><Icon.expand size={13}/></button></div>
                <div className="stripe-card-value">85.7%</div><div className="stripe-card-sub">registration-to-attendance conversion</div>
                <div className="stripe-funnel"><div><span>Registered</span><b>{registeredCount}</b><i><em style={{width:'100%'}}/></i></div><div><span>Attended</span><b>{attendeeCount}</b><i><em style={{width:'85.7%'}}/></i></div><div><span>Stayed 30+ min</span><b>{stayed30Count}</b><i><em style={{width:`${stayed30Count / registeredCount * 100}%`}}/></i></div><div><span>Stayed 60+ min</span><b>{stayed60Count}</b><i><em style={{width:`${stayed60Count / registeredCount * 100}%`}}/></i></div></div>
                <div className="stripe-card-foot"><span>{registeredCount - attendeeCount} registrant no-shows</span><button onClick={() => onNav('registration')}>View registrants</button></div>
              </article>
              <article className="stripe-card">
                <div className="stripe-card-head"><span>Session reach</span><Icon.info size={13}/><button onClick={() => onNav('analytics')}><Icon.expand size={13}/></button></div>
                <div className="stripe-card-value">{overviewRooms[0]?.attendees || 0}</div><div className="stripe-card-sub">attended the highest-reach room</div>
                <div className="stripe-session-list">{(pomona?.rooms || []).slice(0,4).map((room, index) => <div key={room.name}><span><i>{index + 1}</i><b>{room.name}</b><small>{room.avg} min average dwell</small></span><strong>{room.attendees}</strong></div>)}</div>
                <div className="stripe-card-foot"><span>{overviewRooms[0]?.name || 'Top room'}</span><button onClick={() => onNav('analytics')}>View sessions</button></div>
              </article>
              <article className="stripe-card">
                <div className="stripe-card-head"><span>Audience personas</span><Icon.info size={13}/><button onClick={() => onNav('analytics')}><Icon.expand size={13}/></button></div>
                <div className="stripe-card-value">{((pomona?.personas?.[0]?.count / attendeeCount) * 100).toFixed(1)}%</div><div className="stripe-card-sub">of attendees were active Explorers</div>
                <div className="stripe-persona-stack">{(pomona?.personas || []).map(persona => <i key={persona.name} style={{width:`${(persona.count / attendeeCount) * 100}%`,background:persona.color}} title={persona.name}/>)}</div>
                <div className="stripe-persona-list">{(pomona?.personas || []).map(persona => <div key={persona.name}><span><i style={{background:persona.color}}/>{persona.name}</span><b>{persona.count}</b><small>{((persona.count / attendeeCount) * 100).toFixed(1)}%</small></div>)}</div>
                <div className="stripe-card-foot"><span>Behavior-based segments</span><button onClick={() => onNav('analytics')}>View personas</button></div>
              </article>
            </div>
          </section>

        </>
      )}

      {editing && (
        <div className="home-edit-banner">
          <Icon.settings size={15}/>
          <span>Customize layout: reorder widgets, change size, edit titles, or hide widgets. Layout saves automatically.</span>
        </div>
      )}

      {editing && addOpen && (
        <div className="home-add-panel">
          <div className="home-add-head">
            <span>Add widgets to your dashboard</span>
            <button className="home-add-close" onClick={() => setAddOpen(false)}><Icon.close size={14}/></button>
          </div>
          <div className="home-add-grid">
            {hiddenWidgets.length === 0 && <div className="home-add-empty">All widgets are already on your dashboard.</div>}
            {hiddenWidgets.map(w => {
              const m = meta(w.id);
              return (
                <button key={w.id} className="home-add-item" onClick={() => addWidget(w.id)}>
                  <span className="home-add-item-name">{m.label}</span>
                  <span className="home-add-item-desc">{m.desc}</span>
                  <span className="home-add-item-action"><Icon.plus size={14}/> Add</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {(editing || visibleWidgets.length > 0) && (
      <div className={`home-widgets ${editing ? 'editing' : ''}`}>
        {visibleWidgets.map((w, i) => (
          <div
            key={w.id}
            className={`home-widget ${w.span === 2 ? 'span-2' : 'span-1'} ${w.id === 'stat-trio' ? 'is-trio' : ''}`}
            data-widget={w.id}
          >
            {editing && (
              <div className="home-widget-toolbar">
                <span className="home-widget-drag-label"><Icon.grid size={13}/> {meta(w.id).label}</span>
                <div className="home-widget-actions">
                  <button title="Move up" disabled={i === 0} onClick={() => moveWidget(w.id, 'up')}><Icon.caretDown size={14} style={{ transform: 'rotate(180deg)' }}/></button>
                  <button title="Move down" disabled={i === visibleWidgets.length - 1} onClick={() => moveWidget(w.id, 'down')}><Icon.caretDown size={14}/></button>
                  <button title="Widget settings" className={settingsId === w.id ? 'active' : ''} onClick={() => setSettingsId(settingsId === w.id ? null : w.id)}><Icon.settings size={14}/></button>
                  <button title="Remove widget" onClick={() => removeWidget(w.id)}><Icon.close size={14}/></button>
                </div>
              </div>
            )}
            {editing && settingsId === w.id && (
              <div className="home-widget-settings">
                <label>
                  <span>Title</span>
                  <input value={w.title ?? ''} placeholder={meta(w.id).defaultTitle}
                    onChange={e => updateWidget(w.id, { title: e.target.value })}/>
                </label>
                <label>
                  <span>Subtitle</span>
                  <input value={w.sub ?? ''} placeholder={meta(w.id).defaultSub}
                    onChange={e => updateWidget(w.id, { sub: e.target.value })}/>
                </label>
                {w.id !== 'stat-trio' && (
                  <label>
                    <span>Width</span>
                    <div className="home-width-pills">
                      <button className={w.span === 1 ? 'active' : ''} onClick={() => updateWidget(w.id, { span: 1 })}>Half</button>
                      <button className={w.span === 2 ? 'active' : ''} onClick={() => updateWidget(w.id, { span: 2 })}>Full</button>
                    </div>
                  </label>
                )}
              </div>
            )}
            <div className={`plat-card home-widget-card ${w.id === 'stat-trio' ? 'home-trio-card' : ''}`}>
              {renderWidgetBody(w)}
            </div>
          </div>
        ))}
      </div>
      )}

      {editing && visibleWidgets.length === 0 && (
        <div className="home-empty-dash">
          <div className="plat-empty-ico"><Icon.chart size={24}/></div>
          <div className="plat-empty-title">No widgets on your dashboard</div>
          <div className="plat-empty-text">Add analytics widgets to build a view that works for your team.</div>
          <button className="plat-cta" onClick={() => setAddOpen(true)}><Icon.plus size={14}/> Add widget</button>
        </div>
      )}
    </>
  );
}

function Kpi({ label, value, trend, icon, tint }) {
  const Ic = icon;
  return (
    <div className="plat-kpi">
      <div className="plat-kpi-top">
        <span className="plat-kpi-label">{label}</span>
        <span className="plat-kpi-ico" style={{ background: `${tint}1A`, color: tint }}><Ic size={16}/></span>
      </div>
      <div className="plat-kpi-value">{value}</div>
      <div className="plat-kpi-trend"><Icon.chart size={13}/> <span className="lbl">{trend}</span></div>
    </div>
  );
}
function Mini({ icon, value, label }) {
  const Ic = icon;
  return (
    <div className="plat-mini-tile">
      <span className="plat-mini-ico"><Ic size={17}/></span>
      <span className="plat-mini-val">{value}</span>
      <span className="plat-mini-label">{label}</span>
    </div>
  );
}

function PlatformDashboard({ onEnterRoom, theme, onToggleTheme, dashMode = 'platform', onDashModeChange, user }) {
  // Registration/Events deep links (#/dashboard/team/:id/registration|events…, #/e/:id) reopen their page on refresh.
  const [page, setPage] = useShellState(() => {
    const h = location.hash;
    if (/^#\/dashboard\/team\/[^/]+\/registration/.test(h)) return 'registration';
    if (/^#\/(e\/|dashboard\/team\/[^/]+\/events)/.test(h)) return 'events';
    return 'home';
  });
  const [navSeq, setNavSeq] = useShellState(0);
  const [collapsed, setCollapsed] = useShellState(false);
  const [navOpen, setNavOpen] = useShellState(false);
  const [userOpen, setUserOpen] = useShellState(false);
  const [analyticsEvent, setAnalyticsEvent] = useShellState(null);
  const [editEvent, setEditEvent] = useShellState(null);
  const [editStep, setEditStep] = useShellState(null);
  const [modal, setModal] = useShellState(null);
  const [toast, setToast] = useShellState(null);
  const [headerTarget, setHeaderTarget] = useShellState(null);
  const [aiResetKey, setAiResetKey] = useShellState(0);
  const mainRef = useShellRef(null);
  const userRef = useShellRef(null);
  const toastTimer = useShellRef(null);
  const headerSlotRef = useShellCallback(node => setHeaderTarget(node), []);
  const PP = PlatformPages;

  useShellFx(() => { if (mainRef.current) mainRef.current.scrollTop = 0; }, [page]);
  useShellFx(() => {
    if (!userOpen) return;
    const onDown = e => { if (!userRef.current?.contains(e.target)) setUserOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [userOpen]);
  useShellFx(() => {
    const onResize = () => { if (window.innerWidth > 900) setNavOpen(false); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  useShellFx(() => {
    document.body.style.overflow = navOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [navOpen]);

  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  };

  if (dashMode === 'spaces') {
    return (
      <>
        <SpacesDashboard
          dashMode={dashMode}
          onDashModeChange={onDashModeChange}
          user={user || PLATFORM.user}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onEnterSpace={onEnterRoom}
          onToast={showToast}
        />
        {toast && <div className="toast">{toast}</div>}
      </>
    );
  }

  const openCreate = () => { setEditEvent(null); setEditStep(null); go('registration'); };
  // Editing a dashboard (Home) event keeps the existing editor; new events go through RegistrationApp.
  const openEditEvent = (event, step = 'details') => {
    setEditEvent(event);
    setEditStep(step);
    go('registration');
  };
  const openPlan = () => setModal('plan');
  const openSpacePicker = () => setModal('space');
  const pickSpace = (space) => { setModal(null); onEnterRoom(space); };

  const go = (id) => {
    // Leaving Registration/Events drops its deep link so a refresh lands on the page actually shown.
    if (id !== 'registration' && id !== 'events' && location.hash) history.replaceState(null, '', location.pathname + location.search);
    setPage(id); setNavSeq(n => n + 1); setAnalyticsEvent(null); setNavOpen(false);
  };
  const openAnalytics = (evId) => { setPage('analytics'); setAnalyticsEvent(evId); setNavOpen(false); };

  let content;
  switch (page) {
    case 'home': content = <HomePage headerTarget={headerTarget} onEnterRoom={openSpacePicker} onNav={go} onCreateEvent={openCreate} onEditEvent={openEditEvent} onToast={showToast}/>; break;
    case 'spaces': content = <PP.SpacesPage onEnter={pickSpace}/>; break;
    case 'events': content = <RegistrationApp key={`events-${navSeq}`} mode="events" onToast={showToast}/>; break;
    case 'registration': content = editEvent
      ? <CreateEventModal
          inline
          editEvent={editEvent}
          initialView={editStep || 'details'}
          onClose={() => { setEditEvent(null); setEditStep(null); go('home'); }}
          onToast={showToast}
          eventType="webinar"
        />
      : <RegistrationApp key={`registration-${navSeq}`} mode="create" onToast={showToast}/>;
      break;
    case 'people': content = <PP.PeoplePage/>; break;
    case 'engagement': content = <PP.AnalyticsView initialEvent={analyticsEvent}/>; break;
    case 'analytics': content = <PP.AnalyticsView key={analyticsEvent || 'list'} initialEvent={analyticsEvent} onEnterRoom={openSpacePicker}/>; break;
    case 'revenue': content = <PP.RevenuePage/>; break;
    case 'recordings': content = <PP.StudioPage initialView="recordings" onToast={showToast}/>; break;
    case 'networking': content = <PP.NetworkingPage/>; break;
    case 'community': content = <PP.CommunityPage/>; break;
    case 'studio': content = <PP.StudioPage onToast={showToast}/>; break;
    case 'billing': content = <PP.BillingPage onChangePlan={openPlan}/>; break;
    case 'settings': content = <PP.SettingsPage/>; break;
    case 'ai': content = <PP.AIAgentPage key={aiResetKey} onToast={showToast}/>; break;
    case 'integrations': content = <IntegrationsPage/>; break;
    case 'support': content = <PP.SupportPage onToast={showToast}/>; break;
    default: content = <HomePage headerTarget={headerTarget} onEnterRoom={openSpacePicker} onNav={go} onCreateEvent={openCreate} onEditEvent={openEditEvent} onToast={showToast}/>;
  }

  return (
    <div className={`plat ${collapsed ? 'collapsed' : ''} ${navOpen ? 'nav-open' : ''}`} data-screen-label={`Platform – ${page}`}>
      <div className="plat-nav-backdrop" onClick={() => setNavOpen(false)} aria-hidden={!navOpen}/>
      <aside className="plat-side">
        <div className="plat-logo">
          <span className="plat-logo-mark"><img src="assets/spatialchat-logo.png" alt=""/></span>
          <img className="plat-logo-word" src="assets/spatialchat-wordmark.png" alt="SpatialChat"/>
          <button className="plat-side-close" onClick={() => setNavOpen(false)} title="Close menu" aria-label="Close menu">
            <Icon.close size={16}/>
          </button>
        </div>
        <nav className="plat-nav">
          {NAV_ITEMS.map(item => {
            const NavIcon = Icon[item.icon] || Icon.grid;
            return (
              <button key={item.id} className={`plat-nav-item ${page === item.id ? 'active' : ''}`}
                onClick={() => !item.soon && go(item.id)} title={item.label}>
                <span className="plat-nav-ico"><NavIcon size={18}/></span>
                <span className="plat-nav-label">{item.label}</span>
                {item.soon && <span className="plat-nav-soon">SOON</span>}
              </button>
            );
          })}
        </nav>
        <div className="plat-side-foot">
          <button
            type="button"
            className="plat-collapse"
            onClick={() => setCollapsed(c => !c)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <Icon.caretRight size={14} style={{ transform: collapsed ? 'none' : 'rotate(180deg)' }}/>
          </button>
        </div>
      </aside>

      <div className="plat-main" ref={mainRef}>
        <div className="plat-header">
          <button className="plat-menu-btn" onClick={() => setNavOpen(true)} title="Open menu" aria-label="Open menu">
            <Icon.menu size={18}/>
          </button>
          <div className="plat-header-slot" ref={headerSlotRef}>
            {page === 'ai' && (
              <div className="plat-ai-header">
                <div className="plat-ai-header-title">SpatialChat AI</div>
                <button type="button" className="plat-ai-new" onClick={() => { setAiResetKey(k => k + 1); showToast('New chat'); }}>
                  <Icon.plus size={16}/> New chat
                </button>
              </div>
            )}
          </div>
          <div className="plat-header-right">
            <button type="button" className="plat-cta plat-enter-space" onClick={openSpacePicker}>
              <span>Enter space</span>
            </button>
            <button className="plat-hbtn" onClick={onToggleTheme} title="Toggle theme">
              {theme === 'light' ? <Icon.moon size={15}/> : <Icon.sun size={15}/>}
            </button>
            <div style={{ position: 'relative' }} ref={userRef}>
              <button className="plat-user" onClick={() => setUserOpen(o => !o)} title={PLATFORM.user.name} aria-label={`Open ${PLATFORM.user.name} account menu`}>
                <span className="plat-user-avatar"><img src="./assets/jake-thompson.jpg" alt="Ethan Carter"/></span>
              </button>
              {userOpen && (
                <div className="dropdown" style={{ top: 'calc(100% + 6px)', right: 0 }}>
                  <div className="dropdown-header">
                    <div className="dropdown-name">{PLATFORM.user.name}</div>
                    <div className="dropdown-role">{PLATFORM.user.email}</div>
                  </div>
                  <button className="dropdown-item" onClick={() => { setUserOpen(false); go('settings'); }}><Icon.settings size={14}/> Settings</button>
                  <button className="dropdown-item" onClick={() => { setUserOpen(false); openSpacePicker(); }}><Icon.door size={14}/> Go to My Space</button>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="plat-body">{content}</div>
      </div>

      {modal === 'plan' && <ChangePlanModal onClose={() => setModal(null)} onToast={showToast}/>}
      {modal === 'space' && <SpacePickerModal onClose={() => setModal(null)} onPick={pickSpace}/>}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

Object.assign(window, { PlatformDashboard });
