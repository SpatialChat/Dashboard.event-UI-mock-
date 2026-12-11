/* global React, RegCore, RegAttendee */
/* Registration & Events — dashboard screens: Events list, Create event, Event created, Event workspace.
   RegistrationApp is the single entry the dashboard shell renders for both sidebar items. */
const { useState: useRpState, useEffect: useRpEffect, useRef: useRpRef, useCallback: useRpCallback } = React;

const REG_TEAM_PATH = '#/dashboard/team/thinkies';
function regViewHash(view, attendee) {
  if (attendee) return `#/e/${attendee.eventId}${attendee.page === 'register' ? '/register' : ''}`;
  if (view.v === 'create') return `${REG_TEAM_PATH}/registration`;
  if (view.v === 'created') return `${REG_TEAM_PATH}/registration/created/${view.id}`;
  if (view.v === 'event') return `${REG_TEAM_PATH}/events/${view.id}/${view.tab}${view.sub ? `/${view.sub}` : ''}`;
  return `${REG_TEAM_PATH}/events`;
}
/** Read a deep link (used on refresh). Returns null when the hash isn't a Registration/Events URL. */
function regParseHash(hash) {
  const ev = hash.match(/^#\/e\/([^/]+)(\/register)?$/);
  if (ev) return { view: { v: 'list' }, attendee: { eventId: ev[1], page: ev[2] ? 'register' : 'public' } };
  const m = hash.match(/^#\/dashboard\/team\/[^/]+\/(registration|events)(?:\/([^/]+))?(?:\/([^/]+))?(?:\/([^/]+))?$/);
  if (!m) return null;
  if (m[1] === 'registration') return { view: m[2] === 'created' && m[3] ? { v: 'created', id: m[3] } : { v: 'create' }, attendee: null };
  if (m[2]) return { view: { v: 'event', id: m[2], tab: m[3] || 'overview', sub: m[4] || null }, attendee: null };
  return { view: { v: 'list' }, attendee: null };
}

/* ======================================================================= */
function RegistrationApp({ mode, onToast }) {
  const [ready, setReady] = useRpState(false);
  const [state, setState] = useRpState(() => {
    const deep = regParseHash(location.hash);
    const known = (id) => RegCore.regGetEvents().some(e => e.id === id);
    if (deep && (!deep.view.id || known(deep.view.id)) && (!deep.attendee || known(deep.attendee.eventId))
      && ((mode === 'create') === (deep.view.v === 'create' || deep.view.v === 'created'))) return deep;
    return { view: mode === 'create' ? { v: 'create' } : { v: 'list' }, attendee: null };
  });
  const { view, attendee } = state;

  // Draw fully before showing anything: "Loading Events…" first, then the page in one go.
  useRpEffect(() => { const t = setTimeout(() => setReady(true), 420); return () => clearTimeout(t); }, []);
  // URL follows navigation, so refresh and Back keep your place.
  useRpEffect(() => { history.replaceState({ reg: state }, '', regViewHash(view, attendee)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useRpEffect(() => {
    const onPop = (e) => { if (e.state && e.state.reg) setState(e.state.reg); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const navigate = useRpCallback((next) => {
    history.pushState({ reg: next }, '', regViewHash(next.view, next.attendee));
    setState(next);
  }, []);
  const go = (v) => navigate({ view: v, attendee: null });
  const openEvent = (id, tab = 'overview', sub = null) => go({ v: 'event', id, tab, sub });
  const openAttendee = (eventId, page = 'public') => navigate({ view, attendee: { eventId, page } });
  const closeAttendee = useRpCallback(() => navigate({ view: state.view, attendee: null }), [navigate, state.view]);

  if (!ready) return <div className="rg-root"><div className="rg-loading" role="status">Loading Events…</div></div>;

  let screen;
  if (view.v === 'create') screen = <RegCreateEvent onCreated={(id) => go({ v: 'created', id })}/>;
  else if (view.v === 'created') screen = (
    <RegCreated eventId={view.id} onToast={onToast} onPreview={() => openAttendee(view.id)}
      onFinish={(tab, sub) => openEvent(view.id, tab, sub)} onManage={() => openEvent(view.id)} onCreateAnother={() => go({ v: 'create' })}/>
  );
  else if (view.v === 'event') screen = (
    <RegWorkspace key={view.id} eventId={view.id} tab={view.tab} sub={view.sub} onToast={onToast}
      onTab={(tab, sub) => go({ v: 'event', id: view.id, tab, sub })} onBack={() => go({ v: 'list' })}
      onPreview={() => openAttendee(view.id)} onOpenEvent={openEvent}/>
  );
  else screen = <RegEventsList onOpen={openEvent} onCreate={() => go({ v: 'create' })}/>;

  return (
    <div className="rg-root">
      {screen}
      {attendee && (
        <RegAttendee eventId={attendee.eventId} page={attendee.page} fromDashboard
          onPage={(page) => navigate({ view, attendee: { ...attendee, page } })} onClose={closeAttendee}/>
      )}
    </div>
  );
}

/** Applies an event theme to a dashboard page: accent variables plus the animated wash. */
function RegThemed({ themeId, className = '', children }) {
  const { regTheme, regThemeVars, useRegDark, RegBackdrop } = RegCore;
  const dark = useRegDark();
  const theme = regTheme(themeId);
  return (
    <div className={`rg-themed ${className}`} style={regThemeVars(theme, dark)}>
      <RegBackdrop theme={theme}/>
      <div className="rg-themed-content">{children}</div>
    </div>
  );
}

/* ======================================================================= *
 * A. Events list
 * ======================================================================= */
function RegFilterPill({ label, value, options, onChange }) {
  const { useRegPop, RegIcon } = RegCore;
  const pop = useRegPop();
  const current = options.find(o => o.value === value);
  return (
    <div className="rg-pop-wrap" ref={pop.ref}>
      <div className={`rg-pill ${current ? 'set' : ''} ${pop.open ? 'open' : ''}`}>
        <button type="button" className="rg-pill-main" onClick={() => pop.setOpen(o => !o)} aria-haspopup="listbox" aria-expanded={pop.open}>
          {current ? <>{label}: <strong>{current.label}</strong></> : <>{label}{RegIcon.caret(14)}</>}
        </button>
        {current && <button type="button" className="rg-pill-x" onClick={() => onChange(null)} aria-label={`Clear ${label} filter`}>{RegIcon.x(13)}</button>}
      </div>
      {pop.open && (
        <div className="rg-float rg-menu" role="listbox" aria-label={label}>
          {options.map(o => (
            <button key={o.value} type="button" role="option" aria-selected={o.value === value} className={o.value === value ? 'on' : ''} onClick={() => { onChange(o.value); pop.setOpen(false); }}>
              {o.icon}<span>{o.label}</span>{o.value === value && RegIcon.check(15)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const REG_RANGE_PRESETS = [
  { id: '30', label: '30 days' }, { id: '90', label: '90 days' }, { id: 'year', label: 'This year' }, { id: 'all', label: 'All time' },
];
function regRangeLabel(r) {
  if (r.preset === 'custom') {
    const f = (d) => new Date(`${d}T00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return r.from && r.to ? `${f(r.from)} – ${f(r.to)}` : r.from ? `From ${f(r.from)}` : r.to ? `Until ${f(r.to)}` : 'All time';
  }
  return REG_RANGE_PRESETS.find(p => p.id === r.preset).label;
}
function regInRange(ev, r, when) {
  const t = new Date(ev.start).getTime();
  const now = Date.now();
  const day = 86400000;
  if (r.preset === 'all') return true;
  if (r.preset === '30' || r.preset === '90') {
    const span = Number(r.preset) * day;
    return when === 'upcoming' ? t <= now + span : t >= now - span;
  }
  if (r.preset === 'year') return new Date(t).getFullYear() === new Date().getFullYear();
  const from = r.from ? new Date(`${r.from}T00:00`).getTime() : -Infinity;
  const to = r.to ? new Date(`${r.to}T23:59:59`).getTime() : Infinity;
  return t >= from && t <= to;
}
function RegDateRange({ value, onChange }) {
  const { useRegPop, RegIcon } = RegCore;
  const pop = useRegPop();
  const [draft, setDraft] = useRpState(value);
  useRpEffect(() => { if (pop.open) setDraft(value); }, [pop.open]); // eslint-disable-line react-hooks/exhaustive-deps
  const invalid = draft.preset === 'custom' && draft.from && draft.to && draft.from > draft.to;
  return (
    <div className="rg-pop-wrap" ref={pop.ref}>
      <button type="button" className={`rg-pill ${value.preset !== 'all' ? 'set' : ''} ${pop.open ? 'open' : ''}`} onClick={() => pop.setOpen(o => !o)} aria-haspopup="dialog" aria-expanded={pop.open}>
        <span className="rg-pill-main">{RegIcon.calendar(15)}{regRangeLabel(value)}</span>
      </button>
      {pop.open && (
        <div className="rg-float rg-range" role="dialog" aria-label="Date range">
          <div className="rg-range-presets">
            {REG_RANGE_PRESETS.map(p => (
              <button key={p.id} type="button" className={draft.preset === p.id ? 'on' : ''} onClick={() => setDraft({ preset: p.id, from: '', to: '' })}>{p.label}</button>
            ))}
          </div>
          <div className="rg-range-dates">
            <label><span>From</span><input type="date" value={draft.from} onChange={(e) => setDraft(d => ({ ...d, preset: 'custom', from: e.target.value }))}/></label>
            <label><span>To</span><input type="date" value={draft.to} onChange={(e) => setDraft(d => ({ ...d, preset: 'custom', to: e.target.value }))}/></label>
          </div>
          {invalid && <p className="rg-error">“From” must be on or before “To”.</p>}
          <div className="rg-range-foot">
            <button type="button" className="rg-btn primary sm" disabled={invalid} onClick={() => { onChange(draft); pop.setOpen(false); }}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}

function RegEventsList({ onOpen, onCreate }) {
  const { useRegEvents, regStatus, regFmt, regTz, regPriceLabel, REG_STATUS_LABEL, REG_HOSTS, RegSeg, RegCover, RegIcon, RegAvatar } = RegCore;
  const events = useRegEvents();
  const [when, setWhen] = useRpState('upcoming');
  const [query, setQuery] = useRpState('');
  const [statusF, setStatusF] = useRpState(null);
  const [hostF, setHostF] = useRpState(null);
  const [range, setRange] = useRpState({ preset: 'all', from: '', to: '' });
  const [loading, setLoading] = useRpState(true);
  useRpEffect(() => { const t = setTimeout(() => setLoading(false), 650); return () => clearTimeout(t); }, []);

  const statusOptions = (when === 'upcoming' ? ['live', 'upcoming', 'draft'] : ['past', 'cancelled']).map(s => ({ value: s, label: REG_STATUS_LABEL[s] }));
  const switchWhen = (w) => { setWhen(w); if (statusF && !(w === 'upcoming' ? ['live', 'upcoming', 'draft'] : ['past', 'cancelled']).includes(statusF)) setStatusF(null); };
  const needle = query.trim().toLowerCase();
  const now = Date.now();
  const list = events.filter(ev => {
    const st = regStatus(ev, now);
    const isPast = st === 'past' || (st === 'cancelled' && new Date(ev.end).getTime() < now) || st === 'cancelled';
    if (when === 'upcoming' ? isPast : !isPast) return false;
    if (statusF && st !== statusF) return false;
    if (hostF && ev.host.id !== hostF) return false;
    if (needle && !`${ev.name} ${ev.host.name}`.toLowerCase().includes(needle)) return false;
    return regInRange(ev, range, when);
  }).sort((a, b) => (when === 'upcoming' ? 1 : -1) * (new Date(a.start) - new Date(b.start)));

  const groups = [];
  list.forEach(ev => {
    const key = regFmt.dayKey(ev.start);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(ev); else groups.push({ key, iso: ev.start, items: [ev] });
  });
  const filtered = !!(needle || statusF || hostF || range.preset !== 'all');
  const clearAll = () => { setQuery(''); setStatusF(null); setHostF(null); setRange({ preset: 'all', from: '', to: '' }); };

  return (
    <div className="rg-page rg-rise">
      <header className="rg-page-head">
        <h1 className="rg-title">Events</h1>
        <RegSeg value={when} onChange={switchWhen} label="Which events" options={[{ value: 'upcoming', label: 'Upcoming' }, { value: 'past', label: 'Past' }]}/>
      </header>

      <div className="rg-toolbar">
        <label className="rg-search">
          {RegIcon.search(16)}
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search events…" aria-label="Search events"/>
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search">{RegIcon.x(14)}</button>}
        </label>
        <RegFilterPill label="Status" value={statusF} onChange={setStatusF} options={statusOptions}/>
        <RegFilterPill label="Host" value={hostF} onChange={setHostF}
          options={REG_HOSTS.map(h => ({ value: h.id, label: h.name, icon: <RegAvatar person={h} size={18}/> }))}/>
        <RegDateRange value={range} onChange={setRange}/>
        <span className="rg-toolbar-gap"/>
        <button type="button" className="rg-btn ghost sm" onClick={onCreate}>{RegIcon.plus(15)} New event</button>
      </div>

      {loading ? (
        <div className="rg-timeline" aria-busy="true" aria-label="Loading events">
          {[0, 1].map(g => (
            <section key={g} className="rg-day">
              <div className="rg-day-label"><span className="rg-skel w60"/><span className="rg-skel w40"/></div>
              <div className="rg-day-rows">
                {[0, 1].map(r => <div key={r} className="rg-ev-row skel"><span className="rg-skel w30"/><span className="rg-skel thumb"/><span className="rg-skel w70"/></div>)}
              </div>
            </section>
          ))}
        </div>
      ) : groups.length === 0 ? (
        <div className="rg-empty">
          <strong>{filtered ? 'No events match these filters' : when === 'upcoming' ? 'Nothing scheduled yet' : 'No past events'}</strong>
          <p>{filtered ? 'Try a wider date range or clear the filters.' : 'Create an event and it will show up here.'}</p>
          {filtered ? <button type="button" className="rg-btn ghost" onClick={clearAll}>Clear filters</button>
            : <button type="button" className="rg-btn primary" onClick={onCreate}>Create event</button>}
        </div>
      ) : (
        <div className="rg-timeline">
          {groups.map(g => {
            const rel = regFmt.rel(g.iso);
            return (
              <section key={g.key} className={`rg-day ${rel === 'Today' ? 'today' : ''}`}>
                <div className="rg-day-label">
                  <strong>{rel || new Date(g.iso).toLocaleDateString('en-US', { weekday: 'long' })}</strong>
                  <span>{new Date(g.iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: new Date(g.iso).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined })}</span>
                </div>
                <div className="rg-day-rows">
                  {g.items.map(ev => {
                    const st = regStatus(ev, now);
                    const going = ev.guests.filter(x => x.status === 'going').length;
                    return (
                      <button key={ev.id} type="button" className="rg-ev-row" onClick={() => onOpen(ev.id)}>
                        <time className="rg-ev-time">{regFmt.time(ev.start)}<span>{regTz(ev.tz).short}</span></time>
                        <RegCover name={ev.name} cover={ev.cover} themeId={ev.themeId} className="rg-ev-thumb"/>
                        <span className="rg-ev-main">
                          <strong>{ev.name}</strong>
                          <span>{ev.format === 'webinar' ? 'Webinar' : 'Virtual event'} · {regPriceLabel(ev)} · {ev.host.name}</span>
                        </span>
                        <span className={`rg-status s-${st}`}>{REG_STATUS_LABEL[st]}</span>
                        <span className="rg-ev-count">{going}<em>going</em></span>
                        <span className="rg-ev-go">{RegIcon.chevron(16)}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ======================================================================= *
 * B. Create event
 * ======================================================================= */
function RegCoverEditor({ name, cover, themeId, onChange }) {
  const { useRegPop, REG_COVERS, RegCover, RegIcon } = RegCore;
  const pop = useRegPop();
  const fileRef = useRpRef(null);
  const [error, setError] = useRpState('');
  const pick = (url) => { onChange(url); setError(''); pop.setOpen(false); };
  const upload = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Choose an image file (JPG, PNG, WebP or GIF).'); return; }
    if (file.size > 10 * 1024 * 1024) { setError('That image is over 10 MB. Pick a smaller one.'); return; }
    pick(URL.createObjectURL(file));
  };
  return (
    <div className="rg-cover-edit rg-pop-wrap" ref={pop.ref}>
      <RegCover name={name} cover={cover} themeId={themeId} className="rg-cover-square" letterSize={132}/>
      <button type="button" className="rg-cover-pencil" onClick={() => pop.setOpen(o => !o)} aria-label="Change cover" aria-expanded={pop.open}>{RegIcon.pencil(16)}</button>
      {pop.open && (
        <div className="rg-float rg-cover-pop" role="dialog" aria-label="Choose a cover">
          <div className="rg-cover-grid">
            {REG_COVERS.map(c => (
              <button key={c.id} type="button" className={cover === c.url ? 'on' : ''} style={{ backgroundImage: `url("${c.url}")` }} onClick={() => pick(c.url)} aria-label={`Cover: ${c.id}`}/>
            ))}
          </div>
          <div className="rg-cover-actions">
            <button type="button" className="rg-btn ghost sm" onClick={() => fileRef.current.click()}>{RegIcon.upload(15)} Upload image</button>
            {cover && <button type="button" className="rg-link" onClick={() => pick(null)}>Use the letter</button>}
          </div>
          {error && <p className="rg-error">{error}</p>}
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={upload}/>
        </div>
      )}
    </div>
  );
}

function RegOptionRow({ icon, label, sub, children }) {
  return (
    <div className="rg-opt">
      <span className="rg-opt-ico">{icon}</span>
      <div className="rg-opt-text"><span>{label}</span>{sub && <em>{sub}</em>}</div>
      <div className="rg-opt-ctl">{children}</div>
    </div>
  );
}

function regDefaultStart() { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(18, 0, 0, 0); return d.toISOString(); }

function RegCreateEvent({ onCreated }) {
  const C = RegCore;
  const [d, setD] = useRpState(() => {
    const start = regDefaultStart();
    return {
      name: '', cover: null, themeId: C.REG_DEFAULT_THEME, start, end: new Date(new Date(start).getTime() + 3600000).toISOString(),
      tz: C.regLocalTz(), link: '', description: '', tickets: 'free', format: 'webinar', approval: false, capacity: '', showHost: true, hideSearch: false,
    };
  });
  const [errors, setErrors] = useRpState({});
  const nameRef = useRpRef(null);
  // Editing a field clears its own error; the rest stay until the next Create.
  const set = (patch) => {
    setD(cur => ({ ...cur, ...patch }));
    setErrors(cur => { const next = { ...cur }; Object.keys(patch).forEach(k => delete next[k]); return next; });
  };
  const descRef = useRpRef(null);
  const setStart = (iso) => {
    setD(cur => ({ ...cur, start: iso, end: new Date(new Date(iso).getTime() + (new Date(cur.end) - new Date(cur.start))).toISOString() }));
    setErrors(cur => { const { end, ...rest } = cur; return rest; });
  };
  // Title and description grow with their text instead of scrolling.
  useRpEffect(() => {
    [nameRef.current, descRef.current].forEach(el => { if (el) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px`; } });
  }, [d.name, d.description]);

  const create = () => {
    const next = {};
    if (!d.name.trim()) next.name = 'Give your event a name.';
    if (new Date(d.end) <= new Date(d.start)) next.end = 'End must be after the start.';
    if (d.link.trim() && !/^https?:\/\/\S+\.\S+/.test(d.link.trim())) next.link = 'Enter a full link, starting with https://';
    const cap = d.capacity === '' ? null : Number(d.capacity);
    if (cap != null && (!Number.isInteger(cap) || cap < 1)) next.capacity = 'Use a whole number, or leave it empty for unlimited.';
    setErrors(next);
    if (Object.keys(next).length) { if (next.name) nameRef.current?.focus(); return; }
    const id = C.regSlug(d.name);
    C.regSetEvents(list => [...list, C.regNewEvent({
      id, name: d.name.trim(), cover: d.cover, themeId: d.themeId, start: d.start, end: d.end, tz: d.tz,
      link: d.link.trim(), description: d.description.trim(), tickets: d.tickets, format: d.format, approval: d.approval,
      capacity: cap, showHost: d.showHost, hideSearch: d.hideSearch,
      // Paid events wait for ticket prices before the page goes live.
      published: d.tickets === 'free',
      ticketTypes: [{ id: 't1', name: 'General admission', price: 0, qty: cap }],
    })]);
    onCreated(id);
  };

  return (
    <RegThemed themeId={d.themeId}>
      <div className="rg-create rg-rise">
        <aside className="rg-create-media">
          <RegCoverEditor name={d.name} cover={d.cover} themeId={d.themeId} onChange={(cover) => set({ cover })}/>
          <C.RegThemeCard themeId={d.themeId} onChange={(themeId) => set({ themeId })}/>
        </aside>

        <div className="rg-create-form">
          <textarea ref={nameRef} className={`rg-name-input ${errors.name ? 'err' : ''}`} rows={1} value={d.name} maxLength={120}
            onChange={(e) => set({ name: e.target.value.replace(/\n/g, '') })} placeholder="Event name" aria-label="Event name" autoFocus/>
          {errors.name && <p className="rg-error">{errors.name}</p>}

          <section className="rg-when" aria-label="When">
            <div className="rg-when-rail" aria-hidden="true"><span className="dot filled"/><span className="line"/><span className="dot"/></div>
            <div className="rg-when-rows">
              <div className="rg-when-row"><span>Start</span><C.RegDateTimeField value={d.start} onChange={setStart}/></div>
              <div className="rg-when-row"><span>End</span><C.RegTimeField value={d.end} startIso={d.start} onChange={(end) => set({ end })}/></div>
            </div>
            <C.RegTzField value={d.tz} onChange={(tz) => set({ tz })}/>
          </section>
          {errors.end && <p className="rg-error">{errors.end}</p>}

          <label className="rg-line-field">
            <span className="rg-line-ico">{C.RegIcon.video(18)}</span>
            <span className="rg-line-body">
              <input value={d.link} onChange={(e) => set({ link: e.target.value })} placeholder="Add SpatialChat link" aria-label="SpatialChat link" inputMode="url"/>
              <em>Shown only to people who registered, never on the public page.</em>
              {errors.link && <span className="rg-error">{errors.link}</span>}
            </span>
          </label>
          <label className="rg-line-field">
            <span className="rg-line-ico">{C.RegIcon.doc(18)}</span>
            <span className="rg-line-body">
              <textarea ref={descRef} rows={1} value={d.description} onChange={(e) => set({ description: e.target.value })} placeholder="Add description" aria-label="Description"/>
              <em>One or two lines on what to expect.</em>
            </span>
          </label>

          <section className="rg-opts" aria-label="Event options">
            <h2 className="rg-opts-title">Event options</h2>
            <RegOptionRow icon={C.RegIcon.ticket(18)} label="Tickets" sub={d.tickets === 'paid' ? 'Set prices later under Registration.' : null}>
              <C.RegSeg size="sm" value={d.tickets} onChange={(tickets) => set({ tickets })} label="Tickets" options={[{ value: 'free', label: 'Free' }, { value: 'paid', label: 'Paid' }]}/>
            </RegOptionRow>
            <RegOptionRow icon={C.RegIcon.format(18)} label="Format">
              <C.RegSeg size="sm" value={d.format} onChange={(format) => set({ format })} label="Format" options={[{ value: 'webinar', label: 'Webinar' }, { value: 'virtual', label: 'Virtual event' }]}/>
            </RegOptionRow>
            <RegOptionRow icon={C.RegIcon.approval(18)} label="Require approval">
              <C.RegToggle checked={d.approval} onChange={(approval) => set({ approval })} label="Require approval"/>
            </RegOptionRow>
            <RegOptionRow icon={C.RegIcon.capacity(18)} label="Capacity" sub={errors.capacity}>
              <input className="rg-cap-input" type="number" min="1" step="1" inputMode="numeric" value={d.capacity}
                onChange={(e) => set({ capacity: e.target.value })} placeholder="Unlimited" aria-label="Capacity"/>
            </RegOptionRow>
            <RegOptionRow icon={C.RegIcon.host(18)} label="Show me as host">
              <C.RegToggle checked={d.showHost} onChange={(showHost) => set({ showHost })} label="Show me as host"/>
            </RegOptionRow>
            <RegOptionRow icon={C.RegIcon.hidden(18)} label="Hide from search engines"
              sub={d.hideSearch ? 'Only people with the link can find the page.' : 'Search engines may list the public page.'}>
              <C.RegToggle checked={d.hideSearch} onChange={(hideSearch) => set({ hideSearch })} label="Hide from search engines"/>
            </RegOptionRow>
          </section>

          <button type="button" className="rg-btn primary xl" onClick={create}>Create event</button>
          <p className="rg-help center">Creating publishes the page, so you leave with a link to share.</p>
        </div>
      </div>
    </RegThemed>
  );
}

/* ======================================================================= *
 * C. Event created
 * ======================================================================= */
async function regCopy(text, onToast) {
  try {
    await navigator.clipboard.writeText(text);
    onToast('Link copied');
  } catch (err) {
    onToast('Couldn’t copy automatically. Select the link and copy it.');
  }
}
function RegShareLink({ ev, onToast }) {
  const { regPublicUrl, RegIcon } = RegCore;
  const url = regPublicUrl(ev);
  const share = async () => {
    if (!navigator.share) { regCopy(url, onToast); return; }
    try { await navigator.share({ title: ev.name, url }); } catch (err) { if (err.name !== 'AbortError') onToast('Sharing isn’t available here. The link was not sent.'); }
  };
  return (
    <div className="rg-share">
      <input readOnly value={url.replace('https://', '')} aria-label="Public link" onFocus={(e) => e.target.select()}/>
      <button type="button" className="rg-btn ghost sm" onClick={() => regCopy(url, onToast)}>{RegIcon.copy(15)} Copy</button>
      <button type="button" className="rg-btn ghost sm" onClick={share}>{RegIcon.share(15)} Share</button>
    </div>
  );
}
function RegCreated({ eventId, onFinish, onManage, onPreview, onCreateAnother, onToast }) {
  const { useRegEvent, regFmt, RegCover, RegIcon } = RegCore;
  const ev = useRegEvent(eventId);
  if (!ev) throw new Error(`RegCreated: event "${eventId}" not found`);
  return (
    <RegThemed themeId={ev.themeId}>
      <div className="rg-created rg-rise">
        <div className="rg-created-art">
          <RegCover name={ev.name} cover={ev.cover} themeId={ev.themeId} className="rg-created-cover" letterSize={72}/>
          <span className="rg-created-check">{RegIcon.check(20)}</span>
        </div>
        <span className="rg-micro">{ev.published ? 'Event created' : 'Event saved as draft'}</span>
        <h1 className="rg-title">{ev.published ? `${ev.name} is live` : `${ev.name} is ready to finish`}</h1>
        <p className="rg-lead">{regFmt.long(ev.start)} · {regFmt.time(ev.start)}
          {ev.published ? '' : ' — add ticket prices to publish the page.'}</p>
        <RegShareLink ev={ev} onToast={onToast}/>
        <button type="button" className="rg-link" onClick={onPreview}>Open public page {RegIcon.external(14)}</button>
        <div className="rg-created-actions">
          <button type="button" className="rg-btn primary lg" onClick={() => (ev.published ? onFinish('page', 'sections') : onFinish('registration', 'tickets'))}>
            Finish setup {RegIcon.chevron(16)}
          </button>
          {!ev.published && <button type="button" className="rg-btn ghost lg" onClick={onManage}>Manage event</button>}
        </div>
        <button type="button" className="rg-link subtle" onClick={onCreateAnother}>Create another event</button>
      </div>
    </RegThemed>
  );
}

/* ======================================================================= *
 * D. Event workspace
 * ======================================================================= */
const REG_WS_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'guests', label: 'Guests' },
  { id: 'registration', label: 'Registration', subs: [{ id: 'tickets', label: 'Tickets' }, { id: 'form', label: 'Form & approval' }] },
  { id: 'page', label: 'Page', subs: [{ id: 'sections', label: 'Sections' }, { id: 'agenda', label: 'Agenda' }, { id: 'theme', label: 'Theme' }] },
  { id: 'blasts', label: 'Blasts', subs: [{ id: 'blasts', label: 'Blasts' }, { id: 'auto', label: 'Automated emails' }, { id: 'messages', label: 'Messages' }] },
  { id: 'insights', label: 'Insights' },
  { id: 'more', label: 'More' },
];

function RegWorkspace({ eventId, tab, sub, onTab, onBack, onPreview, onOpenEvent, onToast }) {
  const { useRegEvent, regStatus, regFmt, regTz, REG_STATUS_LABEL, RegIcon } = RegCore;
  const ev = useRegEvent(eventId);
  if (!ev) return (
    <div className="rg-page"><div className="rg-empty"><strong>This event no longer exists</strong><button type="button" className="rg-btn ghost" onClick={onBack}>Back to events</button></div></div>
  );
  const tabDef = REG_WS_TABS.find(t => t.id === tab) || REG_WS_TABS[0];
  const subId = tabDef.subs ? (tabDef.subs.find(s => s.id === sub) ? sub : tabDef.subs[0].id) : null;
  const st = regStatus(ev);
  const pending = ev.guests.filter(g => g.status === 'pending').length;
  const props = { ev, onToast, go: onTab };

  let body;
  if (tabDef.id === 'overview') body = <RegWsOverview {...props} onPreview={onPreview}/>;
  else if (tabDef.id === 'guests') body = <RegWsGuests {...props}/>;
  else if (tabDef.id === 'registration') body = subId === 'tickets' ? <RegWsTickets {...props}/> : <RegWsForm {...props}/>;
  else if (tabDef.id === 'page') body = subId === 'sections' ? <RegWsSections {...props}/> : subId === 'agenda' ? <RegWsAgenda {...props}/> : <RegWsTheme {...props}/>;
  else if (tabDef.id === 'blasts') body = subId === 'blasts' ? <RegWsBlasts {...props}/> : subId === 'auto' ? <RegWsAuto {...props}/> : <RegWsMessages {...props}/>;
  else if (tabDef.id === 'insights') body = <RegWsInsights {...props}/>;
  else body = <RegWsMore {...props} onBack={onBack} onOpenEvent={onOpenEvent}/>;

  return (
    <RegThemed themeId={ev.themeId}>
      <div className="rg-page rg-ws rg-rise">
        <button type="button" className="rg-crumb" onClick={onBack}>{RegIcon.arrowLeft(15)} Events</button>
        <header className="rg-ws-head">
          <div className="rg-ws-title">
            <h1 className="rg-title">{ev.name}</h1>
            <div className="rg-ws-meta">
              <span className={`rg-status s-${st}`}>{REG_STATUS_LABEL[st]}</span>
              <span>{regFmt.long(ev.start)} · {regFmt.time(ev.start)} – {regFmt.time(ev.end)} {regTz(ev.tz).short}</span>
              <span>{ev.format === 'webinar' ? 'Webinar' : 'Virtual event'}</span>
            </div>
          </div>
          <div className="rg-ws-actions">
            <button type="button" className="rg-btn ghost" onClick={() => regCopy(RegCore.regPublicUrl(ev), onToast)}>{RegIcon.copy(15)} Copy link</button>
            <button type="button" className="rg-btn primary" onClick={onPreview}>Event page {RegIcon.external(15)}</button>
          </div>
        </header>
        <nav className="rg-tabs" aria-label="Event sections">
          {REG_WS_TABS.map(t => (
            <button key={t.id} type="button" className={t.id === tabDef.id ? 'on' : ''} aria-current={t.id === tabDef.id ? 'page' : undefined} onClick={() => onTab(t.id, null)}>
              {t.label}{t.id === 'guests' && pending > 0 && <em>{pending}</em>}
            </button>
          ))}
        </nav>
        {tabDef.subs && (
          <nav className="rg-subtabs" aria-label={`${tabDef.label} sections`}>
            {tabDef.subs.map(s => (
              <button key={s.id} type="button" className={s.id === subId ? 'on' : ''} onClick={() => onTab(tabDef.id, s.id)}>{s.label}</button>
            ))}
          </nav>
        )}
        <div key={`${tabDef.id}-${subId}`} className="rg-ws-body rg-fade">{body}</div>
      </div>
    </RegThemed>
  );
}

function RegWsOverview({ ev, go, onToast, onPreview }) {
  const { RegIcon, regStatus } = RegCore;
  const going = ev.guests.filter(g => g.status === 'going').length;
  const pending = ev.guests.filter(g => g.status === 'pending').length;
  const steps = [
    { done: !!ev.description, label: 'Describe the event', to: ['page', 'sections'] },
    { done: !!ev.cover, label: 'Add a cover image', to: ['page', 'theme'] },
    { done: ev.tickets === 'free' || ev.ticketTypes.some(t => Number(t.price) > 0), label: 'Set ticket prices', to: ['registration', 'tickets'] },
    { done: ev.blasts.length > 0, label: 'Send a first blast to guests', to: ['blasts', 'blasts'] },
    { done: ev.autoEmails.reminderDay || ev.autoEmails.reminderHour, label: 'Turn on reminders', to: ['blasts', 'auto'] },
  ];
  return (
    <div className="rg-ov">
      <div className="rg-ov-main">
        <section className="rg-card">
          <h3>Share</h3>
          {ev.published ? <RegShareLink ev={ev} onToast={onToast}/> : (
            <p className="rg-help">The page isn’t published yet. <button type="button" className="rg-link" onClick={() => go('registration', 'tickets')}>Set ticket prices</button> to publish it.</p>
          )}
          <button type="button" className="rg-link" onClick={onPreview}>Preview the public page {RegIcon.external(14)}</button>
        </section>
        <section className="rg-card">
          <h3>Finish setting up</h3>
          <ul className="rg-steps">
            {steps.map(s => (
              <li key={s.label} className={s.done ? 'done' : ''}>
                <span className="rg-step-mark">{s.done && RegIcon.check(13)}</span>
                <button type="button" onClick={() => go(...s.to)}>{s.label}</button>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className="rg-card rg-stats">
        <div><strong>{going}</strong><span>Going</span></div>
        <div><strong>{pending}</strong><span>Waiting for approval</span>{pending > 0 && <button type="button" className="rg-link" onClick={() => go('guests')}>Review</button>}</div>
        <div><strong>{ev.capacity ? Math.max(0, ev.capacity - going) : '∞'}</strong><span>{ev.capacity ? `Spots left of ${ev.capacity}` : 'Unlimited capacity'}</span></div>
        <div><strong>{ev.views}</strong><span>Page views</span></div>
        <div><strong>{regStatus(ev) === 'past' ? ev.guests.filter(g => g.status === 'checked-in').length : '—'}</strong><span>Checked in</span></div>
      </section>
    </div>
  );
}

const REG_GUEST_STATUS = { going: 'Going', pending: 'Pending', 'checked-in': 'Checked in', declined: 'Declined' };
function RegWsGuests({ ev, onToast }) {
  const { regUpdateEvent, regFmt } = RegCore;
  const [q, setQ] = useRpState('');
  const [filter, setFilter] = useRpState('all');
  const [adding, setAdding] = useRpState(false);
  const [form, setForm] = useRpState({ name: '', email: '' });
  const [formErr, setFormErr] = useRpState('');
  const setStatus = (id, status) => regUpdateEvent(ev.id, cur => ({ guests: cur.guests.map(g => (g.id === id ? { ...g, status } : g)) }));
  const counts = ev.guests.reduce((m, g) => ({ ...m, [g.status]: (m[g.status] || 0) + 1 }), {});
  const needle = q.trim().toLowerCase();
  const rows = ev.guests.filter(g => (filter === 'all' || g.status === filter) && (!needle || `${g.name} ${g.email}`.toLowerCase().includes(needle)));
  const add = (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setFormErr('Enter a name.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) { setFormErr('Enter a valid email address.'); return; }
    if (ev.guests.some(g => g.email === form.email.trim().toLowerCase())) { setFormErr('That email is already on the list.'); return; }
    regUpdateEvent(ev.id, cur => ({ guests: [{ id: `g${Date.now()}`, name: form.name.trim(), email: form.email.trim().toLowerCase(), status: 'going', at: new Date().toISOString() }, ...cur.guests] }));
    setForm({ name: '', email: '' }); setFormErr(''); setAdding(false); onToast('Guest added');
  };
  const exportCsv = () => {
    const csv = ['Name,Email,Status,Registered'].concat(ev.guests.map(g => [g.name, g.email, REG_GUEST_STATUS[g.status], g.at].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `${ev.id}-guests.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return (
    <div>
      <div className="rg-toolbar">
        <label className="rg-search"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search guests…" aria-label="Search guests"/></label>
        <div className="rg-textfilters">
          {[['all', `All ${ev.guests.length}`], ['going', `Going ${counts.going || 0}`], ['pending', `Pending ${counts.pending || 0}`], ['checked-in', `Checked in ${counts['checked-in'] || 0}`]].map(([v, l]) => (
            <button key={v} type="button" className={filter === v ? 'on' : ''} onClick={() => setFilter(v)}>{l}</button>
          ))}
        </div>
        <span className="rg-toolbar-gap"/>
        <button type="button" className="rg-btn ghost sm" onClick={exportCsv} disabled={!ev.guests.length}>Export CSV</button>
        <button type="button" className="rg-btn primary sm" onClick={() => setAdding(a => !a)}>Add guest</button>
      </div>
      {adding && (
        <form className="rg-inline-form" onSubmit={add}>
          <input value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Full name" aria-label="Guest name" autoFocus/>
          <input value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} placeholder="Email address" aria-label="Guest email"/>
          <button type="submit" className="rg-btn primary sm">Add</button>
          <button type="button" className="rg-link" onClick={() => { setAdding(false); setFormErr(''); }}>Cancel</button>
          {formErr && <p className="rg-error">{formErr}</p>}
        </form>
      )}
      {rows.length === 0 ? (
        <div className="rg-empty sm"><strong>{ev.guests.length ? 'No guests match' : 'No guests yet'}</strong><p>{ev.guests.length ? 'Try another search or filter.' : 'Share the event link and registrations land here.'}</p></div>
      ) : (
        <div className="rg-table" role="table" aria-label="Guests">
          {rows.map(g => (
            <div key={g.id} className="rg-tr" role="row">
              <span className="rg-guest-ini" aria-hidden="true">{g.name.charAt(0)}</span>
              <span className="rg-td-main" role="cell"><strong>{g.name}</strong><span>{g.email}</span></span>
              <span role="cell" className={`rg-gstatus g-${g.status}`}>{REG_GUEST_STATUS[g.status]}</span>
              <span role="cell" className="rg-td-muted">{regFmt.ago(g.at)}</span>
              <span role="cell" className="rg-td-actions">
                {g.status === 'pending' && <>
                  <button type="button" className="rg-btn primary sm" onClick={() => { setStatus(g.id, 'going'); onToast(`${g.name} approved`); }}>Approve</button>
                  <button type="button" className="rg-btn ghost sm" onClick={() => { setStatus(g.id, 'declined'); onToast(`${g.name} declined`); }}>Decline</button>
                </>}
                {g.status === 'going' && <button type="button" className="rg-btn ghost sm" onClick={() => setStatus(g.id, 'checked-in')}>Check in</button>}
                {g.status === 'checked-in' && <button type="button" className="rg-link" onClick={() => setStatus(g.id, 'going')}>Undo</button>}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RegWsTickets({ ev, onToast }) {
  const { regUpdateEvent, RegSeg, RegIcon } = RegCore;
  const update = (id, patch) => regUpdateEvent(ev.id, cur => ({ ticketTypes: cur.ticketTypes.map(t => (t.id === id ? { ...t, ...patch } : t)) }));
  const priced = ev.ticketTypes.some(t => Number(t.price) > 0);
  const canPublish = !ev.published && !ev.cancelled && (ev.tickets === 'free' || priced);
  return (
    <div className="rg-stack">
      <section className="rg-card">
        <div className="rg-card-row">
          <div><h3>Tickets</h3><p className="rg-help">{ev.tickets === 'free' ? 'Everyone registers for free.' : 'Guests pay at registration. Set a price on at least one ticket.'}</p></div>
          <RegSeg size="sm" value={ev.tickets} onChange={(tickets) => regUpdateEvent(ev.id, { tickets })} label="Tickets" options={[{ value: 'free', label: 'Free' }, { value: 'paid', label: 'Paid' }]}/>
        </div>
        <div className="rg-tickets">
          <div className="rg-ticket head"><span>Name</span><span>Price</span><span>Quantity</span><span/></div>
          {ev.ticketTypes.map(t => (
            <div key={t.id} className="rg-ticket">
              <input value={t.name} onChange={(e) => update(t.id, { name: e.target.value })} aria-label="Ticket name"/>
              <span className="rg-money"><em>$</em><input type="number" min="0" step="1" value={ev.tickets === 'free' ? 0 : t.price} disabled={ev.tickets === 'free'}
                onChange={(e) => update(t.id, { price: Math.max(0, Number(e.target.value) || 0) })} aria-label="Price"/></span>
              <input type="number" min="1" value={t.qty ?? ''} placeholder="Unlimited" onChange={(e) => update(t.id, { qty: e.target.value === '' ? null : Math.max(1, Number(e.target.value) || 1) })} aria-label="Quantity"/>
              <button type="button" className="rg-icon-btn" disabled={ev.ticketTypes.length === 1} aria-label={`Remove ${t.name}`}
                onClick={() => regUpdateEvent(ev.id, cur => ({ ticketTypes: cur.ticketTypes.filter(x => x.id !== t.id) }))}>{RegIcon.trash(16)}</button>
            </div>
          ))}
        </div>
        <button type="button" className="rg-link" onClick={() => regUpdateEvent(ev.id, cur => ({ ticketTypes: [...cur.ticketTypes, { id: `t${Date.now()}`, name: 'New ticket', price: 0, qty: null }] }))}>{RegIcon.plus(14)} Add ticket type</button>
      </section>
      {!ev.published && (
        <section className="rg-card rg-publish">
          <div><h3>Publish the page</h3><p className="rg-help">{canPublish ? 'Prices are set. Publishing makes the page and link live.' : 'Set a price on at least one ticket first.'}</p></div>
          <button type="button" className="rg-btn primary" disabled={!canPublish} onClick={() => { regUpdateEvent(ev.id, { published: true }); onToast('Event published'); }}>Publish</button>
        </section>
      )}
    </div>
  );
}

function RegWsForm({ ev }) {
  const { regUpdateEvent, RegToggle, RegIcon } = RegCore;
  const setQ = (id, patch) => regUpdateEvent(ev.id, cur => ({ questions: cur.questions.map(q => (q.id === id ? { ...q, ...patch } : q)) }));
  return (
    <div className="rg-stack">
      <section className="rg-card rg-card-row">
        <div><h3>Require approval</h3><p className="rg-help">{ev.approval ? 'Each registration waits for you in Guests.' : 'Anyone who registers is in straight away.'}</p></div>
        <RegToggle checked={ev.approval} onChange={(approval) => regUpdateEvent(ev.id, { approval })} label="Require approval"/>
      </section>
      <section className="rg-card">
        <h3>Registration form</h3>
        <div className="rg-q locked"><span>Full name</span><em>Required</em></div>
        <div className="rg-q locked"><span>Email address</span><em>Required</em></div>
        {ev.questions.map(q => (
          <div key={q.id} className="rg-q">
            <input value={q.label} onChange={(e) => setQ(q.id, { label: e.target.value })} aria-label="Question" placeholder="Question"/>
            <select value={q.type} onChange={(e) => setQ(q.id, { type: e.target.value })} aria-label="Answer type">
              <option value="text">Short answer</option><option value="long">Paragraph</option><option value="choice">Multiple choice</option>
            </select>
            <label className="rg-q-req"><RegToggle checked={q.required} onChange={(required) => setQ(q.id, { required })} label="Required"/>Required</label>
            <button type="button" className="rg-icon-btn" aria-label="Remove question" onClick={() => regUpdateEvent(ev.id, cur => ({ questions: cur.questions.filter(x => x.id !== q.id) }))}>{RegIcon.trash(16)}</button>
          </div>
        ))}
        <button type="button" className="rg-link" onClick={() => regUpdateEvent(ev.id, cur => ({ questions: [...cur.questions, { id: `q${Date.now()}`, label: '', type: 'text', required: false }] }))}>{RegIcon.plus(14)} Add question</button>
      </section>
    </div>
  );
}

function RegWsSections({ ev }) {
  const { regUpdateEvent, RegToggle } = RegCore;
  const rows = [
    ['about', 'About', 'The description under the hero.'],
    ['agenda', 'Agenda', 'Times and titles from the Agenda tab.'],
    ['hosts', 'Hosts', 'Who is running the event.'],
    ['faq', 'FAQ', 'Common questions and answers.'],
  ];
  return (
    <div className="rg-stack">
      <section className="rg-card">
        <h3>Description</h3>
        <textarea className="rg-textarea" rows={3} value={ev.description} onChange={(e) => regUpdateEvent(ev.id, { description: e.target.value })} placeholder="One or two lines on what to expect."/>
      </section>
      <section className="rg-card">
        <h3>Sections on the page</h3>
        {rows.map(([key, label, sub]) => (
          <div key={key} className="rg-opt">
            <div className="rg-opt-text"><span>{label}</span><em>{sub}</em></div>
            <div className="rg-opt-ctl"><RegToggle checked={ev.sections[key]} label={label} onChange={(v) => regUpdateEvent(ev.id, cur => ({ sections: { ...cur.sections, [key]: v } }))}/></div>
          </div>
        ))}
      </section>
    </div>
  );
}

function RegWsAgenda({ ev }) {
  const { regUpdateEvent, RegIcon } = RegCore;
  const [time, setTime] = useRpState('');
  const [title, setTitle] = useRpState('');
  const add = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    regUpdateEvent(ev.id, cur => ({ agenda: [...cur.agenda, { id: `a${Date.now()}`, time: time || '—', title: title.trim() }].sort((a, b) => a.time.localeCompare(b.time)) }));
    setTime(''); setTitle('');
  };
  return (
    <section className="rg-card">
      <h3>Agenda</h3>
      {ev.agenda.length === 0 && <p className="rg-help">No agenda items yet. Add the first one below.</p>}
      <ol className="rg-agenda">
        {ev.agenda.map(a => (
          <li key={a.id}><time>{a.time}</time><span>{a.title}</span>
            <button type="button" className="rg-icon-btn" aria-label={`Remove ${a.title}`} onClick={() => regUpdateEvent(ev.id, cur => ({ agenda: cur.agenda.filter(x => x.id !== a.id) }))}>{RegIcon.trash(15)}</button></li>
        ))}
      </ol>
      <form className="rg-inline-form" onSubmit={add}>
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Time"/>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What happens" aria-label="Agenda item"/>
        <button type="submit" className="rg-btn primary sm" disabled={!title.trim()}>Add</button>
      </form>
    </section>
  );
}

function RegWsTheme({ ev }) {
  const { regUpdateEvent, RegThemeCard } = RegCore;
  return (
    <div className="rg-ws-theme">
      <RegCoverEditor name={ev.name} cover={ev.cover} themeId={ev.themeId} onChange={(cover) => regUpdateEvent(ev.id, { cover })}/>
      <RegThemeCard themeId={ev.themeId} onChange={(themeId) => regUpdateEvent(ev.id, { themeId })} note="Changes apply to the public page right away."/>
    </div>
  );
}

function RegWsBlasts({ ev, onToast }) {
  const { regUpdateEvent, regFmt } = RegCore;
  const [subject, setSubject] = useRpState('');
  const [body, setBody] = useRpState('');
  const [audience, setAudience] = useRpState('going');
  const recipients = ev.guests.filter(g => (audience === 'all' ? g.status !== 'declined' : g.status === audience)).length;
  const send = (e) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim() || !recipients) return;
    regUpdateEvent(ev.id, cur => ({ blasts: [{ id: `b${Date.now()}`, subject: subject.trim(), body: body.trim(), to: recipients, at: new Date().toISOString() }, ...cur.blasts] }));
    setSubject(''); setBody('');
    onToast(`Blast sent to ${recipients} ${recipients === 1 ? 'guest' : 'guests'}`);
  };
  return (
    <div className="rg-stack">
      <form className="rg-card rg-compose" onSubmit={send}>
        <h3>New blast</h3>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" aria-label="Subject"/>
        <textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a short update for your guests…" aria-label="Message"/>
        <div className="rg-compose-foot">
          <select value={audience} onChange={(e) => setAudience(e.target.value)} aria-label="Send to">
            <option value="going">Going</option><option value="pending">Waiting for approval</option><option value="all">Everyone registered</option>
          </select>
          <span className="rg-help">{recipients} {recipients === 1 ? 'recipient' : 'recipients'}</span>
          <span className="rg-toolbar-gap"/>
          <button type="submit" className="rg-btn primary sm" disabled={!subject.trim() || !body.trim() || !recipients}>Send blast</button>
        </div>
      </form>
      <section className="rg-card">
        <h3>Sent</h3>
        {ev.blasts.length === 0 ? <p className="rg-help">Nothing sent yet.</p> : ev.blasts.map(b => (
          <div key={b.id} className="rg-sent"><strong>{b.subject}</strong><span>{b.to} recipients · {regFmt.ago(b.at)}</span><p>{b.body}</p></div>
        ))}
      </section>
    </div>
  );
}

function RegWsAuto({ ev }) {
  const { regUpdateEvent, RegToggle } = RegCore;
  const rows = [
    ['confirmation', 'Registration confirmation', 'Sent right after someone registers, with the join link.'],
    ['reminderDay', 'Reminder · 1 day before', 'Date, time and the join link.'],
    ['reminderHour', 'Reminder · 1 hour before', 'A short nudge with the join link.'],
    ['followUp', 'Follow-up · after the event', 'Thanks, plus the recording when it’s ready.'],
  ];
  return (
    <section className="rg-card">
      <h3>Automated emails</h3>
      {rows.map(([key, label, sub]) => (
        <div key={key} className="rg-opt">
          <span className="rg-opt-ico">{RegCore.RegIcon.mail(18)}</span>
          <div className="rg-opt-text"><span>{label}</span><em>{sub}</em></div>
          <div className="rg-opt-ctl"><RegToggle checked={ev.autoEmails[key]} label={label} onChange={(v) => regUpdateEvent(ev.id, cur => ({ autoEmails: { ...cur.autoEmails, [key]: v } }))}/></div>
        </div>
      ))}
    </section>
  );
}

function RegWsMessages({ ev }) {
  return (
    <div className="rg-empty sm">
      <strong>No messages</strong>
      <p>When guests reply to a blast or write to the host, the conversation shows up here.</p>
    </div>
  );
}

function RegWsInsights({ ev }) {
  const days = 14;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const buckets = Array.from({ length: days }, (_, i) => {
    const d = new Date(today); d.setDate(d.getDate() - (days - 1 - i));
    return { d, n: 0 };
  });
  ev.guests.forEach(g => {
    const t = new Date(g.at); t.setHours(0, 0, 0, 0);
    const b = buckets.find(x => x.d.getTime() === t.getTime());
    if (b) b.n += 1;
  });
  const max = Math.max(1, ...buckets.map(b => b.n));
  const total = ev.guests.filter(g => g.status !== 'declined').length;
  const conv = ev.views ? Math.round((total / ev.views) * 100) : 0;
  const sources = [['Direct link', 46], ['Email', 31], ['Social', 15], ['Other', 8]];
  return (
    <div className="rg-ins">
      <section className="rg-card rg-ins-chart">
        <div className="rg-card-row"><h3>Registrations · last 14 days</h3><strong className="rg-big">{buckets.reduce((s, b) => s + b.n, 0)}</strong></div>
        <div className="rg-bars" role="img" aria-label="Registrations per day for the last 14 days">
          {buckets.map((b, i) => (
            <span key={i} className="rg-bar" style={{ '--h': `${(b.n / max) * 100}%` }} title={`${b.d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}: ${b.n}`}>
              <i/>{(i === 0 || i === days - 1) && <em>{b.d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</em>}
            </span>
          ))}
        </div>
      </section>
      <section className="rg-card rg-stats">
        <div><strong>{total}</strong><span>Registered</span></div>
        <div><strong>{ev.views}</strong><span>Page views</span></div>
        <div><strong>{conv}%</strong><span>View → registration</span></div>
      </section>
      <section className="rg-card">
        <h3>Where guests came from</h3>
        {sources.map(([label, pct]) => (
          <div key={label} className="rg-src"><span>{label}</span><span className="rg-src-bar"><i style={{ width: `${pct}%` }}/></span><strong>{pct}%</strong></div>
        ))}
      </section>
    </div>
  );
}

function RegWsMore({ ev, onToast, onBack, onOpenEvent }) {
  const { regUpdateEvent, regSetEvents, regSlug, RegDialog } = RegCore;
  const [confirm, setConfirm] = useRpState(null);
  const duplicate = () => {
    const id = regSlug(ev.name);
    regSetEvents(list => [...list, { ...ev, id, name: `${ev.name} (copy)`, guests: [], blasts: [], views: 0, published: false, cancelled: false }]);
    onToast('Duplicated as a draft');
    onOpenEvent(id);
  };
  return (
    <div className="rg-stack">
      <section className="rg-card rg-card-row">
        <div><h3>Duplicate event</h3><p className="rg-help">Copies the settings, page and tickets into a new draft. Guests aren’t copied.</p></div>
        <button type="button" className="rg-btn ghost" onClick={duplicate}>Duplicate</button>
      </section>
      <section className="rg-card rg-card-row">
        <div><h3>{ev.published ? 'Unpublish' : 'Publish'}</h3><p className="rg-help">{ev.published ? 'Takes the public page offline. Guests keep their registration.' : 'Makes the page and link live.'}</p></div>
        <button type="button" className="rg-btn ghost" disabled={ev.cancelled} onClick={() => ev.published ? setConfirm('unpublish') : (regUpdateEvent(ev.id, { published: true }), onToast('Event published'))}>
          {ev.published ? 'Unpublish' : 'Publish'}
        </button>
      </section>
      <section className="rg-card rg-card-row danger">
        <div><h3>Cancel event</h3><p className="rg-help">Guests get a cancellation email and the page says the event was cancelled.</p></div>
        <button type="button" className="rg-btn danger" disabled={ev.cancelled} onClick={() => setConfirm('cancel')}>{ev.cancelled ? 'Cancelled' : 'Cancel event'}</button>
      </section>
      {confirm === 'cancel' && (
        <RegDialog title="Cancel this event?" danger confirm="Cancel event"
          body={`${ev.guests.filter(g => g.status !== 'declined').length} guests will get a cancellation email. You can’t undo this.`}
          onClose={() => setConfirm(null)} onConfirm={() => { regUpdateEvent(ev.id, { cancelled: true }); setConfirm(null); onToast('Event cancelled'); onBack(); }}/>
      )}
      {confirm === 'unpublish' && (
        <RegDialog title="Unpublish the page?" confirm="Unpublish" body="The public link stops working until you publish again."
          onClose={() => setConfirm(null)} onConfirm={() => { regUpdateEvent(ev.id, { published: false }); setConfirm(null); onToast('Event unpublished'); }}/>
      )}
    </div>
  );
}

Object.assign(window, { RegistrationApp });
