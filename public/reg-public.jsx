/* global React, ReactDOM, RegCore */
/* Registration — attendee pages: the public event page (/e/:id) and the register page (/e/:id/register).
   In the mock they open over the dashboard as a full browser-tab view, outside the dashboard shell. */
const { useState: useRuState, useEffect: useRuEffect } = React;

function regIcsHref(ev) {
  const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = (s) => String(s || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SpatialChat//Registration mock//EN', 'BEGIN:VEVENT',
    `UID:${ev.id}@events.spatial.chat`, `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(ev.start)}`, `DTEND:${stamp(ev.end)}`,
    `SUMMARY:${esc(ev.name)}`, `DESCRIPTION:${esc(ev.description)}`, `URL:${RegCore.regPublicUrl(ev)}`, 'LOCATION:Online · SpatialChat',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  return URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
}
function regGoogleCalHref(ev) {
  const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const q = new URLSearchParams({ action: 'TEMPLATE', text: ev.name, dates: `${stamp(ev.start)}/${stamp(ev.end)}`, details: RegCore.regPublicUrl(ev) });
  return `https://calendar.google.com/calendar/render?${q}`;
}

/** Shell for both attendee pages: themed full-page surface with the optional dashboard preview band. */
function RegAttendee({ eventId, page, onPage, onClose, fromDashboard }) {
  const { useRegEvent, useRegDark, regTheme, regThemeVars, RegBackdrop, RegIcon, regPublicUrl } = RegCore;
  const ev = useRegEvent(eventId);
  const dashDark = useRegDark();
  const [registered, setRegistered] = useRuState(null); // { status: 'going' | 'pending' }
  useRuEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape' && fromDashboard) onClose(); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', onKey); };
  }, [fromDashboard, onClose]);
  if (!ev) throw new Error(`RegAttendee: event "${eventId}" not found`);
  const theme = regTheme(ev.themeId);
  const dark = theme.mode === 'auto' ? dashDark : theme.mode === 'dark';

  return ReactDOM.createPortal(
    <div className="rgp" data-mode={dark ? 'dark' : 'light'} style={regThemeVars(theme, dark)}>
      <RegBackdrop theme={theme}/>
      {fromDashboard && (
        <div className="rgp-preview">
          <span className="rgp-preview-dot"/>
          <span>Preview · what guests see at <strong>{regPublicUrl(ev).replace('https://', '')}{page === 'register' ? '/register' : ''}</strong></span>
          <button type="button" onClick={onClose}>{RegIcon.arrowLeft(15)} Back to dashboard</button>
        </div>
      )}
      <div className="rgp-scroll">
        {page === 'register'
          ? <RegRegisterPage ev={ev} registered={registered} onRegistered={setRegistered} onBack={() => onPage('public')} onDashboard={fromDashboard ? onClose : null}/>
          : <RegPublicPage ev={ev} registered={registered} onRegister={() => onPage('register')}/>}
        <footer className="rgp-foot">Hosted on <strong>SpatialChat Registration</strong></footer>
      </div>
    </div>,
    document.body
  );
}

function RegPublicPage({ ev, registered, onRegister }) {
  const { regTheme, regStatus, regFmt, regTz, regPriceLabel, RegIcon, RegAvatar } = RegCore;
  const theme = regTheme(ev.themeId);
  const status = regStatus(ev);
  const going = ev.guests.filter(g => g.status === 'going');
  const spotsLeft = ev.capacity ? Math.max(0, ev.capacity - going.length) : null;
  const closed = status === 'past' || status === 'cancelled' || status === 'draft' || spotsLeft === 0;
  const closedLabel = status === 'past' ? 'This event has ended' : status === 'cancelled' ? 'This event was cancelled'
    : status === 'draft' ? 'Not published yet' : spotsLeft === 0 ? 'Fully booked' : '';

  return (
    <div className="rgp-col rg-rise">
      {registered && (
        <div className="rgp-banner" role="status">
          {RegIcon.check(16)}
          <span>{registered.status === 'pending' ? 'Request sent. The host will confirm your spot by email.' : 'You’re registered. Your join link is on its way by email.'}</span>
        </div>
      )}
      <header className={`rgp-hero hero-${theme.hero} ${ev.cover ? 'has-cover' : ''}`} style={ev.cover ? { backgroundImage: `url("${ev.cover}")` } : undefined}>
        <div className="rgp-hero-inner">
          <div className="rgp-chips">
            <span>{ev.format === 'webinar' ? 'Webinar' : 'Virtual event'}</span>
            <span>{regPriceLabel(ev)}</span>
            {status === 'live' && <span className="live">● Live now</span>}
          </div>
          <div className="rgp-date">{regFmt.full(ev.start)}</div>
          <h1>{ev.name}</h1>
        </div>
      </header>

      <div className="rgp-body">
        <main className="rgp-main">
          {ev.sections.about && (
            <section>
              <h2>About</h2>
              <p className={ev.description ? '' : 'rgp-empty'}>{ev.description || 'The host hasn’t added a description yet.'}</p>
            </section>
          )}
          {ev.sections.agenda && ev.agenda.length > 0 && (
            <section>
              <h2>Agenda</h2>
              <ol className="rgp-agenda">
                {ev.agenda.map(a => <li key={a.id}><time>{a.time}</time><span>{a.title}</span></li>)}
              </ol>
            </section>
          )}
          {ev.sections.hosts && ev.showHost && (
            <section>
              <h2>Hosted by</h2>
              <div className="rgp-host"><RegAvatar person={ev.host} size={40}/><div><strong>{ev.host.name}</strong><span>Organiser</span></div></div>
            </section>
          )}
        </main>

        <aside className="rgp-card">
          <div className="rgp-when">
            <div className="rgp-cal-tile">
              <span>{new Date(ev.start).toLocaleDateString('en-US', { month: 'short' })}</span>
              <strong>{new Date(ev.start).getDate()}</strong>
            </div>
            <div>
              <strong>{regFmt.long(ev.start)}</strong>
              <span>{regFmt.time(ev.start)} – {regFmt.time(ev.end)} · {regTz(ev.tz).short || regTz(ev.tz).label}</span>
            </div>
          </div>
          <div className="rgp-where">{RegIcon.pin(17)}<div><strong>Online</strong><span>Join link sent after you register</span></div></div>
          {spotsLeft != null && <div className="rgp-spots">{spotsLeft} of {ev.capacity} spots left</div>}
          {ev.approval && !closed && <div className="rgp-note">{RegIcon.approval(15)} The host approves each registration.</div>}
          <button type="button" className="rgp-btn" disabled={closed || !!registered} onClick={onRegister}>
            {registered ? (registered.status === 'pending' ? 'Request sent' : 'You’re registered') : closed ? closedLabel : ev.approval ? 'Request to join' : 'Register'}
          </button>
          {going.length > 0 && (
            <div className="rgp-going">
              <span className="rgp-faces">{going.slice(0, 4).map(g => <span key={g.id}>{g.name.charAt(0)}</span>)}</span>
              {going.length} going
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function RegRegisterPage({ ev, registered, onRegistered, onBack, onDashboard }) {
  const { regFmt, regTz, regUpdateEvent, RegIcon, RegAvatar } = RegCore;
  const [name, setName] = useRuState('');
  const [email, setEmail] = useRuState('');
  const [errors, setErrors] = useRuState({});
  const [ics, setIcs] = useRuState(null);
  useRuEffect(() => () => { if (ics) URL.revokeObjectURL(ics); }, [ics]);

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!name.trim()) next.name = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) next.email = 'Enter a valid email address.';
    setErrors(next);
    if (Object.keys(next).length) return;
    const status = ev.approval ? 'pending' : 'going';
    regUpdateEvent(ev.id, (cur) => ({
      guests: [{ id: `g${Date.now()}`, name: name.trim(), email: email.trim().toLowerCase(), status, at: new Date().toISOString() }, ...cur.guests],
    }));
    setIcs(regIcsHref(ev));
    onRegistered({ status });
  };

  return (
    <div className="rgr rg-rise">
      <aside className="rgr-summary">
        <span className="rgr-eyebrow">You’re registering for</span>
        <h1>{ev.name}</h1>
        <div className="rgr-line">{RegIcon.calendar(16)}<span>{regFmt.long(ev.start)}, {regFmt.time(ev.start)}<em>{regTz(ev.tz).label}</em></span></div>
        <div className="rgr-line">{RegIcon.pin(16)}<span>Online</span></div>
        <div className="rgr-host"><span className="rgr-eyebrow">Hosted by</span><div><RegAvatar person={ev.host} size={28}/>{ev.host.name}</div></div>
      </aside>

      {registered ? (
        <section className="rgr-card rgr-done" role="status">
          <span className="rgr-done-icon">{RegIcon.check(34)}</span>
          <h2>{registered.status === 'pending' ? 'Request sent' : 'You’re in'}</h2>
          <p>{registered.status === 'pending'
            ? 'The host reviews each request. You’ll get an email as soon as your spot is confirmed.'
            : `We’ve emailed your join link for ${ev.name}. Reminders arrive before it starts.`}</p>
          <div className="rgr-cal-btns">
            <a className="rg-btn ghost" href={regGoogleCalHref(ev)} target="_blank" rel="noopener noreferrer">Google Calendar</a>
            <a className="rg-btn ghost" href={ics} download={`${ev.id}.ics`}>Apple Calendar</a>
            <a className="rg-btn ghost" href={ics} download={`${ev.id}.ics`}>Outlook</a>
          </div>
          <div className="rgr-links">
            <button type="button" className="rg-link" onClick={onBack}>Back to event page</button>
            {onDashboard && <button type="button" className="rg-link" onClick={onDashboard}>Back to dashboard</button>}
          </div>
        </section>
      ) : (
        <form className="rgr-card" onSubmit={submit} noValidate>
          <h2>Register</h2>
          <label className={`rgr-field ${errors.name ? 'err' : ''}`}>
            <span>Full name *</span>
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Jane Cooper" autoFocus/>
            {errors.name && <em>{errors.name}</em>}
          </label>
          <label className={`rgr-field ${errors.email ? 'err' : ''}`}>
            <span>Email address *</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="jane@company.com"/>
            {errors.email && <em>{errors.email}</em>}
          </label>
          <button type="submit" className="rgp-btn">Complete registration</button>
          <p className="rgr-fine">Your details are used only for this event. Join link and reminders arrive by email.</p>
          <button type="button" className="rg-link rgr-back" onClick={onBack}>{RegIcon.arrowLeft(14)} Event page</button>
        </form>
      )}
    </div>
  );
}

Object.assign(window, { RegAttendee });
