/* global React, Icon, EidSections, EVENTS_DATA, PLATFORM */
// Platform content pages — all real data

const { useState: usePageState, useEffect: usePageEffect, useRef: usePageRef } = React;
const P = () => PLATFORM;

// Reusable working filter dropdown (consistent design across all pages)
function PlatFilter({ label, icon, options, value, onChange }) {
  const [open, setOpen] = usePageState(false);
  const [val, setVal] = usePageState(null);
  const Ic = icon;
  const selected = value !== undefined ? value : val;
  const choose = (option) => {
    if (onChange) onChange(option);
    else setVal(option === val ? null : option);
    setOpen(false);
  };
  return (
    <div className="plat-filter-wrap">
      <button type="button" className={`plat-filter ${selected ? 'active' : ''}`} onClick={() => setOpen(o => !o)}>
        {Ic && <Ic size={13}/>} {selected || label} <Icon.caretDown size={12}/>
      </button>
      {open && <>
        <div className="plat-filter-backdrop" onClick={() => setOpen(false)}/>
        <div className="plat-filter-menu">
          {options.map(o => (
            <button type="button" key={o} className={`plat-filter-opt ${selected === o ? 'sel' : ''}`} onClick={() => choose(o)}>
              {o}{selected === o && <Icon.check size={14}/>}
            </button>
          ))}
        </div>
      </>}
    </div>
  );
}

function DateRangeFilter({ value, onChange, label = 'Date range' }) {
  const [open, setOpen] = usePageState(false);
  const [internal, setInternal] = usePageState({ from: '2026-01-01', to: '2026-12-31' });
  const range = value || internal;
  const update = (next) => { if (onChange) onChange(next); else setInternal(next); };
  const format = (date) => new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const preset = (from, to) => { update({ from, to }); setOpen(false); };
  return (
    <div className="plat-filter-wrap date-range-wrap">
      <button type="button" className="plat-filter active" onClick={() => setOpen(o => !o)}>
        <Icon.calendar size={14}/><span>{format(range.from)} – {format(range.to)}</span><Icon.caretDown size={11}/>
      </button>
      {open && <>
        <div className="plat-filter-backdrop" onClick={() => setOpen(false)}/>
        <div className="date-range-menu">
          <div className="date-range-head"><strong>{label}</strong><span>Select a period</span></div>
          <div className="date-range-presets">
            <button type="button" onClick={() => preset('2026-07-01', '2026-07-31')}>30 days</button>
            <button type="button" onClick={() => preset('2026-04-01', '2026-06-30')}>Quarter</button>
            <button type="button" onClick={() => preset('2026-01-01', '2026-12-31')}>This year</button>
          </div>
          <div className="date-range-fields">
            <label><span>From</span><input type="date" value={range.from} max={range.to} onChange={event => update({ ...range, from: event.target.value })}/></label>
            <label><span>To</span><input type="date" value={range.to} min={range.from} onChange={event => update({ ...range, to: event.target.value })}/></label>
          </div>
          <button type="button" className="date-range-apply" onClick={() => setOpen(false)}>Done</button>
        </div>
      </>}
    </div>
  );
}

function PageHead({ title, sub, action }) {
  return (
    <div className="plat-page-head">
      <div>
        <h1 className="plat-page-title">{title}</h1>
        {sub && <div className="plat-page-sub">{sub}</div>}
      </div>
      {action}
    </div>
  );
}

function FilterPanel({ placeholder = 'Search by name, email or company…', pills = ['Title','Company','Country','Date joined'], search, onSearch, dateRange, onDateRangeChange, optionsByPill = {}, values = {}, onValueChange }) {
  const iconFor = (p) => p === 'Country' ? <Icon.globe size={13}/> : null;
  return (
    <div className="ex-filter-card" style={{ marginBottom: 16 }}>
      <div className="ev-picker-toolbar">
        <div className="ev-picker-search">
          <Icon.search size={14}/>
          <input placeholder={placeholder} value={search} onChange={onSearch ? event => onSearch(event.target.value) : undefined}/>
        </div>
        {pills.map(p => (p === 'Date' || p === 'Date joined' || p === 'Date range') ? (
          <DateRangeFilter key={p} label={p === 'Date joined' ? 'Date joined' : 'Date range'} value={dateRange} onChange={onDateRangeChange}/>
        ) : (
          optionsByPill[p]
            ? <PlatFilter key={p} label={p} options={optionsByPill[p]} value={values[p] || null} onChange={value => onValueChange?.(p, value)}/>
            : <button key={p} className="ev-picker-pill" type="button">{iconFor(p)} {p} <Icon.caretDown size={12}/></button>
        ))}
      </div>
    </div>
  );
}

function initials(name) {
  const parts = name.replace(/[·•].*$/, '').trim().split(/\s+/);
  return (parts[0]?.[0] || '') + (parts[1]?.[0] || '');
}

function AnalyticsEngagementPanel({ ev }) {
  const actions = ev.actions || [];
  const totalActions = actions.reduce((sum, action) => sum + action.count, 0);
  const maxAction = Math.max(...actions.map(action => action.count), 1);
  const connectors = ev.personas?.find(persona => persona.name === 'Connector')?.count || 0;
  const poll = P().engagement?.polls?.[0];
  return (
    <section className="analytics-engagement-report">
      <header>
        <div><h2>Audience engagement</h2><p>Participation signals, contributor concentration, and poll response in one view.</p></div>
        <span>{ev.kpis.interactionRate}% interaction rate</span>
      </header>
      <div className="analytics-engagement-summary">
        <div><span>Tracked actions</span><strong>{totalActions.toLocaleString()}</strong></div>
        <div><span>Active contributors</span><strong>{actions.reduce((max, action) => Math.max(max, action.users || 0), 0)}</strong></div>
        <div><span>Connectors</span><strong>{connectors}</strong></div>
        <div><span>Poll responses</span><strong>{poll?.votes || 0}</strong></div>
      </div>
      <div className="analytics-engagement-body">
        <div className="analytics-engagement-actions">
          <h3>Action mix</h3>
          {actions.map(action => (
            <div key={action.name}>
              <span>{action.name}<small>{action.users} people</small></span>
              <i><em style={{ width: `${(action.count / maxAction) * 100}%` }}/></i>
              <b>{action.count.toLocaleString()}</b>
            </div>
          ))}
        </div>
        {poll && <div className="analytics-engagement-poll">
          <div><h3>Poll performance</h3><span>{poll.votes} responses</span></div>
          <p>{poll.q}</p>
          {poll.options.map(option => (
            <div className="analytics-poll-option" key={option.label}>
              <span>{option.label}</span><b>{option.pct}%</b>
              <i><em style={{ width: `${option.pct}%` }}/></i>
            </div>
          ))}
        </div>}
      </div>
    </section>
  );
}

/* Event analytics tab: the registration side of an event — page views → registrations → attendance,
   when people signed up, which tickets they took and where they came from. Attendance numbers come
   from the same kpis the other tabs use, so the funnel and the Attendance tab always agree. */
function EventAnalyticsPanel({ ev }) {
  const reg = ev.registration;
  if (!reg) {
    return (
      <div className="ea-empty">
        <strong>No registration data for this event</strong>
        <p>Event analytics appear when people register through a SpatialChat Registration page.</p>
      </div>
    );
  }
  const pct = (a, b) => (b ? (a / b) * 100 : 0);
  const fmtPct = (v) => `${v.toFixed(1)}%`;
  const attended = ev.kpis.uniqueAttendees;
  const stayed = Math.round(attended * (ev.kpis.stayed30 / 100));
  const revenue = reg.tickets.reduce((sum, t) => sum + t.price * t.sold, 0);
  const paidSold = reg.tickets.filter(t => t.price > 0).reduce((sum, t) => sum + t.sold, 0);
  const funnel = [
    { label: 'Page views', value: reg.pageViews },
    { label: 'Registered', value: reg.registered },
    { label: 'Attended', value: attended },
    { label: 'Stayed 30+ min', value: stayed },
  ];
  const maxDay = Math.max(...reg.daily.map(d => d.n), 1);
  const peakDay = reg.daily.reduce((best, d) => (d.n > best.n ? d : best), reg.daily[0]);
  const lastWeek = reg.daily.slice(-7).reduce((sum, d) => sum + d.n, 0);
  return (
    <div className="premium-analytics-report ea-panel">
      <section className="premium-key-metrics">
        <div className="premium-section-heading">
          <h2>Event analytics</h2>
          <span>Registration page through to attendance</span>
        </div>
        <div className="premium-metric-row ea-metric-row">
          <article><span>Registrations</span><strong>{reg.registered.toLocaleString()}</strong><small>{lastWeek} in the final week</small></article>
          <article><span>Page conversion</span><strong>{fmtPct(pct(reg.registered, reg.pageViews))}</strong><small>{reg.pageViews.toLocaleString()} page views</small></article>
          <article><span>Show-up rate</span><strong>{fmtPct(pct(attended, reg.registered))}</strong><small>{attended} of {reg.registered} registered attended</small></article>
          <article><span>Ticket revenue</span><strong>${revenue.toLocaleString()}</strong><small>{paidSold ? `${paidSold} paid tickets` : 'Free event'}</small></article>
        </div>
      </section>

      <div className="ea-grid">
        <section className="ea-card">
          <header><h3>Registration funnel</h3><span>Bar length is the share of page views</span></header>
          <ol className="ea-funnel">
            {funnel.map((step, i) => {
              const share = pct(step.value, funnel[0].value);
              const fromPrev = i ? pct(step.value, funnel[i - 1].value) : 100;
              return (
                <li key={step.label}>
                  <div className="ea-funnel-label"><span>{step.label}</span><strong>{step.value.toLocaleString()}</strong></div>
                  <div className="ea-funnel-track"><i style={{ width: `${Math.max(share, 1.5)}%` }}/></div>
                  <div className="ea-funnel-note">{i === 0 ? 'Everyone who opened the event page' : `${fmtPct(fromPrev)} of ${funnel[i - 1].label.toLowerCase()}`}</div>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="ea-card">
          <header><h3>Registrations by day</h3><span>Busiest day: {peakDay.d} · {peakDay.n}</span></header>
          <div className="ea-bars" role="img" aria-label={`Registrations per day, ${reg.daily[0].d} to ${reg.daily[reg.daily.length - 1].d}`}>
            {reg.daily.map(d => (
              <span key={d.d} className="ea-bar" title={`${d.d}: ${d.n}`}>
                <em>{d.n || ''}</em>
                <i style={{ height: `${(d.n / maxDay) * 100}%` }}/>
              </span>
            ))}
          </div>
          <div className="ea-bars-axis"><span>{reg.daily[0].d}</span><span>{reg.daily[reg.daily.length - 1].d}</span></div>
        </section>
      </div>

      <section className="premium-breakdown">
        <header><div><h2>Traffic sources</h2><p>Where registrations came from, and how well each source converted.</p></div></header>
        <div className="premium-breakdown-table">
          <div className="head"><span>Source</span><span>Page views</span><span>Registrations</span><span>Conversion</span></div>
          {reg.sources.map(src => <div key={src.name}><strong>{src.name}</strong><span>{src.views.toLocaleString()}</span><span>{src.regs}</span><span>{fmtPct(pct(src.regs, src.views))}</span></div>)}
          <div className="total"><strong>Total</strong><span>{reg.pageViews.toLocaleString()}</span><span>{reg.registered}</span><span>{fmtPct(pct(reg.registered, reg.pageViews))}</span></div>
        </div>
      </section>

      <section className="premium-breakdown">
        <header><div><h2>Tickets</h2><p>Sold per ticket type.</p></div></header>
        <div className="premium-breakdown-table">
          <div className="head"><span>Ticket</span><span>Price</span><span>Sold</span><span>Revenue</span></div>
          {reg.tickets.map(t => <div key={t.name}><strong>{t.name}</strong><span>{t.price ? `$${t.price}` : 'Free'}</span><span>{t.sold}</span><span>${(t.price * t.sold).toLocaleString()}</span></div>)}
          <div className="total"><strong>Total</strong><span>—</span><span>{reg.registered}</span><span>${revenue.toLocaleString()}</span></div>
        </div>
      </section>
    </div>
  );
}

function PremiumAnalyticsReport({ ev, tab, S }) {
  const series = ev.concurrency || [];
  const totalActions = (ev.actions || []).reduce((sum, action) => sum + action.count, 0);
  const attendanceOnly = tab === 'attendance';
  const metricCards = attendanceOnly ? [
    { id: 'unique', label: 'Unique attendees', value: ev.kpis.uniqueAttendees, note: '+8.4% vs previous event' },
    { id: 'peak', label: 'Peak concurrent', value: ev.kpis.peakConcurrency, note: '+4.7% vs previous event' },
    { id: 'retention', label: 'Stayed 30+ minutes', value: `${ev.kpis.stayed30.toFixed(1)}%`, note: 'High-intent attendance' },
  ] : [
    { id: 'interaction', label: 'Interaction rate', value: `${ev.kpis.interactionRate}%`, note: '+8.4% vs previous event' },
    { id: 'dwell', label: 'Average time present', value: `${ev.kpis.avgDwell.toFixed(1)} min`, note: '+4.7% vs previous event' },
    { id: 'actions', label: 'Tracked actions', value: totalActions.toLocaleString(), note: `${ev.actions.length} interaction types` },
  ];
  const [selectedMetric, setSelectedMetric] = usePageState(metricCards[0].id);
  const sourceValues = series.map(point => Number(point.c ?? point.v ?? point.value ?? 0));
  const currentValues = selectedMetric === 'interaction'
    ? sourceValues.map(value => Number((ev.kpis.interactionRate * (.68 + (value / Math.max(...sourceValues, 1)) * .32)).toFixed(1)))
    : selectedMetric === 'dwell'
      ? sourceValues.map((value, index) => Number((ev.kpis.avgDwell * (.56 + (index / Math.max(sourceValues.length - 1, 1)) * .44)).toFixed(1)))
      : selectedMetric === 'retention'
        ? sourceValues.map((value, index) => Number((ev.kpis.stayed30 - index * (.7 / Math.max(sourceValues.length - 1, 1)) + (value / Math.max(...sourceValues, 1)) * 3).toFixed(1)))
        : sourceValues;
  const previousValues = currentValues.map((value, index) =>
    Math.max(0, Math.round(value * (0.82 + ((index % 5) - 2) * 0.018)))
  );
  const chartMax = Math.max(...currentValues, ...previousValues, 1);
  const chartTop = 36;
  const chartBottom = 244;
  const chartLeft = 58;
  const chartRight = 900;
  const pointFor = (value, index) => ({
    x: chartLeft + (index / Math.max(series.length - 1, 1)) * (chartRight - chartLeft),
    y: chartBottom - (value / chartMax) * (chartBottom - chartTop),
  });
  const currentPoints = currentValues.map(pointFor);
  const previousPoints = previousValues.map(pointFor);
  const points = currentPoints.map(point => `${point.x},${point.y}`).join(' ');
  const previousPointString = previousPoints.map(point => `${point.x},${point.y}`).join(' ');
  const peakValue = Math.max(...currentValues, 0);
  const peakIndex = Math.max(currentValues.indexOf(peakValue), 0);
  const peakPoint = currentPoints[peakIndex] || { x: chartLeft, y: chartBottom };
  const yTicks = [1, .75, .5, .25, 0].map((ratio, index) => ({
    y: chartTop + index * ((chartBottom - chartTop) / 4),
    value: Math.round(chartMax * ratio),
  }));
  const xLabelIndexes = [...new Set([0, Math.floor((series.length - 1) / 2), Math.max(series.length - 1, 0)])];
  const selectedCard = metricCards.find(metric => metric.id === selectedMetric) || metricCards[0];
  const chartTitle = selectedMetric === 'interaction' ? 'Interaction rate' : selectedMetric === 'dwell' ? 'Average time present' : selectedMetric === 'retention' ? '30-minute retention' : selectedMetric === 'actions' ? 'Actions by signal' : 'Live audience';
  const chartValue = selectedMetric === 'actions' ? totalActions.toLocaleString() : selectedCard.value;
  const graphIsPercent = selectedMetric === 'interaction' || selectedMetric === 'retention';

  if (tab === 'engagement') return <AnalyticsEngagementPanel ev={ev}/>;
  if (tab === 'rooms') return <div className="premium-analytics-section"><S.RoomsSection ev={ev}/></div>;
  if (tab === 'event') return <EventAnalyticsPanel ev={ev}/>;

  return (
    <div className="premium-analytics-report">
      <section className="premium-key-metrics">
        <div className="premium-section-heading">
          <h2>{attendanceOnly ? 'Attendance metrics' : 'Key metrics'}</h2>
          <span>Compared with previous event</span>
        </div>
        <div className="premium-metric-row">
          {metricCards.map(metric => <button type="button" key={metric.id} className={selectedMetric === metric.id ? 'selected' : ''} onClick={()=>setSelectedMetric(metric.id)} aria-pressed={selectedMetric === metric.id}><span>{metric.label}</span><strong>{metric.value}</strong><small>{metric.note}</small></button>)}
        </div>
      </section>

      <div className="premium-analytics-layout">
        <main className="premium-chart-panel">
          <div className="premium-chart-head">
            <div><span>{chartTitle}</span><strong>{chartValue} <small>{selectedMetric === 'actions' ? 'total' : selectedMetric === 'unique' || selectedMetric === 'peak' ? 'peak' : 'current event'}</small></strong></div>
            <div className="premium-chart-legend"><span><i/> Current event</span><span><i/> Previous event</span></div>
          </div>
          <svg className="premium-line-chart" viewBox="0 0 930 290" preserveAspectRatio="none" role="img" aria-label="Event performance over time">
            <defs>
              <linearGradient id={`audience-area-${ev.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#635BFF" stopOpacity=".18"/>
                <stop offset="100%" stopColor="#635BFF" stopOpacity="0"/>
              </linearGradient>
            </defs>
            {yTicks.map(tick => <g key={tick.y}>
              <line x1={chartLeft} x2={chartRight} y1={tick.y} y2={tick.y}/>
              <text className="axis-label" x="4" y={tick.y + 4}>{tick.value}{graphIsPercent ? '%' : ''}</text>
            </g>)}
            {selectedMetric === 'actions' ? (ev.actions || []).map((action,index)=>{
              const slot=(chartRight-chartLeft)/ev.actions.length; const width=Math.min(72,slot*.62); const x=chartLeft+index*slot+(slot-width)/2; const totalHeight=(action.count/Math.max(...ev.actions.map(item=>item.count),1))*(chartBottom-chartTop); const peopleHeight=Math.min(totalHeight,(action.users/Math.max(action.count,1))*totalHeight);
              return <g className="metric-bar" key={action.name}><rect className="volume" x={x} y={chartBottom-totalHeight} width={width} height={totalHeight} rx="5"/><rect className="people" x={x} y={chartBottom-peopleHeight} width={width} height={peopleHeight} rx="5"/><text x={x+width/2} y="274" textAnchor="middle">{action.name}</text></g>;
            }) : <>
              {currentPoints.length > 1 && <polygon className="current-area" fill={`url(#audience-area-${ev.id})`} points={`${chartLeft},${chartBottom} ${points} ${chartRight},${chartBottom}`}/>}
              <polyline className="previous" points={previousPointString}/>
              <polyline className="current" points={points}/>
              <line className="peak-guide" x1={peakPoint.x} x2={peakPoint.x} y1={peakPoint.y} y2={chartBottom}/>
              {currentPoints.map((point, index) => <circle className={index === peakIndex ? 'peak-dot' : ''} key={index} cx={point.x} cy={point.y} r={index === peakIndex ? 4.5 : 2.5}/>)}
              <g className="peak-label" transform={`translate(${Math.min(peakPoint.x + 10, 820)} ${Math.max(peakPoint.y - 38, 8)})`}><rect width="100" height="31" rx="6"/><text x="10" y="13">{series[peakIndex]?.t || 'Peak'}</text><text className="peak-value" x="10" y="25">{peakValue}{graphIsPercent?'%':''}</text></g>
              {xLabelIndexes.map((index, labelIndex) => { const point=currentPoints[index]||{x:chartLeft}; const anchor=labelIndex===0?'start':labelIndex===xLabelIndexes.length-1?'end':'middle'; return <text key={index} x={point.x} y="274" textAnchor={anchor}>{series[index]?.t||''}</text>; })}
            </>}
          </svg>
          <footer><span>5-minute intervals</span><span>Updated from the verified event export</span></footer>
        </main>
        <aside className="premium-insight-rail">
          <section><h3>Understand this event</h3><button type="button"><Icon.chat size={15}/> Summarize performance</button><a>Ask SpatialChat AI</a></section>
          <section><h3>What changed</h3><strong>Engagement held after the keynote</strong><p>Participants continued moving between rooms while concurrent attendance remained stable.</p></section>
          <section><h3>Recommended next step</h3><p>Reuse the highest-retention session as an on-demand campaign and invite the top contributor segment.</p></section>
        </aside>
      </div>

      {!attendanceOnly && <section className="premium-breakdown">
        <header><div><h2>Engagement breakdown</h2><p>Every tracked interaction, ranked by contribution volume.</p></div><button type="button"><Icon.expand size={14}/></button></header>
        <div className="premium-breakdown-table">
          <div className="head"><span>Signal</span><span>Actions</span><span>People</span><span>Share</span></div>
          {(ev.actions || []).map(action => <div key={action.name}><strong>{action.name}</strong><span>{action.count.toLocaleString()}</span><span>{action.users}</span><span>{((action.count / totalActions) * 100).toFixed(1)}%</span></div>)}
          <div className="total"><strong>Total</strong><span>{totalActions.toLocaleString()}</span><span>—</span><span>100%</span></div>
        </div>
      </section>}
    </div>
  );
}

/* ---------------- Analytics (Event Intelligence) ---------------- */
function AnalyticsView({ onEnterRoom, initialEvent }) {
  const [eventId, setEventId] = usePageState(initialEvent || 'cecils');
  const [durationMode, setDurationMode] = usePageState('full');
  const [compareOn, setCompareOn] = usePageState(false);
  const [edit, setEdit] = usePageState(false);
  const [reportTab, setReportTab] = usePageState('overview');
  const [visible, setVisible] = usePageState(['kpis','attendance','engagement','rooms','recs']);
  const [gallery, setGallery] = usePageState(false);
  const ev = eventId ? EVENTS_DATA[eventId] : null;
  const S = EidSections;
  const events = Object.values(EVENTS_DATA);
  const scopedConcurrency = durationMode === 'first60' ? ev?.concurrency?.slice(0, 12) : durationMode === 'last30' ? ev?.concurrency?.slice(-6) : ev?.concurrency;
  const reportEv = ev ? { ...ev, concurrency: scopedConcurrency || ev.concurrency } : ev;

  if (!ev) {
    return (
      <>
        <PageHead title="Event Intelligence" sub="Per-event analytics reconstructed from SpatialChat room sessions"
          action={<button className="plat-cta ghost"><Icon.upload size={15}/> Export all</button>}/>
        <div className="plat-events-grid">
          {events.map(e => (
            <div key={e.id} className="plat-event-tile" onClick={() => setEventId(e.id)}>
              <div className={`plat-event-banner ${e.accent === '#16A34A' ? 'green' : 'indigo'}`}>
                <span className="plat-event-status">Analyzed</span>
                <span className="plat-event-name">{e.name}</span>
              </div>
              <div className="plat-event-body">
                <div className="plat-event-meta"><Icon.calendar size={14}/> {e.date} · {e.host}</div>
                <div className="plat-event-kpis">
                  <div><div className="plat-event-kpi-v">{e.kpis.uniqueAttendees}</div><div className="plat-event-kpi-l">Attendees</div></div>
                  <div><div className="plat-event-kpi-v">{e.kpis.peakConcurrency}</div><div className="plat-event-kpi-l">Peak</div></div>
                  <div><div className="plat-event-kpi-v">{e.kpis.avgDwell}m</div><div className="plat-event-kpi-l">Avg dwell</div></div>
                  <div><div className="plat-event-kpi-v">{e.kpis.explorationRate}%</div><div className="plat-event-kpi-l">Explored</div></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  const ALL_WIDGETS = [
    { id: 'kpis', name: 'KPI strip', desc: 'Headline metrics row', icon: Icon.chart },
    { id: 'pulse', name: 'At a glance', desc: 'Friendly headline read', icon: Icon.star },
    { id: 'attendance', name: 'Attendance quality', desc: 'Dwell + concurrency', icon: Icon.users },
    { id: 'engagement', name: 'Audience engagement', desc: 'Actions, contributors, and polls', icon: Icon.chat },
    { id: 'rooms', name: 'Room effectiveness', desc: 'Dwell network', icon: Icon.grid },
    { id: 'journey', name: 'Movement & journey', desc: 'Room flow paths', icon: Icon.share },
    { id: 'segments', name: 'Attendee segmentation', desc: 'Persona donut', icon: Icon.users },
    { id: 'roster', name: 'Top attendees', desc: 'Ranked roster', icon: Icon.users },
    { id: 'interaction', name: 'Interaction analysis', desc: 'Action mix + badges', icon: Icon.chat },
    { id: 'recs', name: 'Recommendations', desc: 'Suggested next steps', icon: Icon.megaphone },
    { id: 'crm', name: 'CRM sync', desc: 'Records pushed to HubSpot/Salesforce/Zapier', icon: Icon.share },
    { id: 'webhooks', name: 'Webhook activity', desc: 'Outgoing webhook deliveries', icon: Icon.code },
    { id: 'replay', name: 'Replay hub', desc: 'On-demand views & watch time', icon: Icon.video },
    { id: 'attribution', name: 'Source attribution', desc: 'UTM + referrer rollup', icon: Icon.globe },
    { id: 'accounts', name: 'Account-based (ABM)', desc: 'Top companies & deals', icon: Icon.users },
  ];
  const removeW = (id) => setVisible(v => v.filter(x => x !== id));
  const addW = (id) => { setVisible(v => v.includes(id) ? v : [...v, id]); setGallery(false); };
  const WIDGET = (id) => {
    const EX = window.EventExtras || {};
    switch (id) {
      case 'kpis': return <S.KpiStrip k={reportEv.kpis}/>;
      case 'pulse': return <EngagementPulse ev={reportEv}/>;
      case 'attendance': return <S.AttendanceSection ev={reportEv}/>;
      case 'engagement': return <AnalyticsEngagementPanel ev={reportEv}/>;
      case 'rooms': return <S.RoomsSection ev={reportEv}/>;
      case 'journey': return <S.JourneySection ev={reportEv}/>;
      case 'segments': return <S.SegmentationSection ev={reportEv}/>;
      case 'roster': return <S.RosterSection ev={reportEv}/>;
      case 'interaction': return <S.InteractionSection ev={reportEv}/>;
      case 'recs': return <S.RecommendationsSection ev={reportEv}/>;
      case 'crm': return EX.CRMSyncWidget ? <EX.CRMSyncWidget ev={ev}/> : null;
      case 'webhooks': return EX.WebhookFeedWidget ? <EX.WebhookFeedWidget ev={ev}/> : null;
      case 'replay': return EX.ReplayHubWidget ? <EX.ReplayHubWidget ev={ev}/> : null;
      case 'attribution': return EX.AttributionWidget ? <EX.AttributionWidget ev={ev}/> : null;
      case 'accounts': return EX.AccountsWidget ? <EX.AccountsWidget ev={ev}/> : null;
      default: return null;
    }
  };

  return (
    <>
      <div className="analytics-detail-head">
        <div>
          <div className="analytics-detail-kicker">Event analytics</div>
          <h1>{ev.name}</h1>
          <p>{ev.host} · {ev.space}</p>
        </div>
        <div className="analytics-detail-actions">
          {edit && <button className="plat-cta" onClick={() => setGallery(true)}><Icon.plus size={14}/> Add widget</button>}
          <button className={`plat-cta ${edit ? '' : 'ghost'}`} onClick={() => setEdit(e => !e)}>
            <Icon.pencil size={14}/> {edit ? 'Done editing' : 'Edit dashboard'}
          </button>
          {!edit && <>
            <button className="plat-cta ghost"><Icon.doc size={14}/> Download PDF</button>
            <button className="plat-cta ghost"><Icon.upload size={14}/> Raw data (CSV)</button>
          </>}
        </div>
      </div>

      <div className="premium-analytics-controls">
        <div className="premium-analytics-tabs">
          {[['overview','Overview'],['attendance','Attendance'],['engagement','Engagement'],['rooms','Rooms'],['event','Event analytics']].map(([id,label]) => <button type="button" key={id} className={reportTab === id ? 'active' : ''} onClick={() => setReportTab(id)}>{label}</button>)}
        </div>
        <div className="stripe-analytics-toolbar analytics-filterbar">
          <label className="stripe-filter"><b>Event</b><select aria-label="Analytics event" value={eventId} onChange={event => setEventId(event.target.value)}>{events.map(event => <option key={event.id} value={event.id}>{event.space}</option>)}</select><Icon.caretDown size={12}/></label>
          <div className="stripe-filter static"><b>Date</b><span>{ev.date}</span></div>
          <label className="stripe-filter"><select aria-label="Analytics duration" value={durationMode} onChange={event => setDurationMode(event.target.value)}><option value="full">Full event</option><option value="first60">First 60 minutes</option><option value="last30">Last 30 minutes</option></select><Icon.caretDown size={12}/></label>
          <button type="button" className={`stripe-compare ${compareOn ? 'active' : ''}`} aria-pressed={compareOn} onClick={() => setCompareOn(value => !value)}>{compareOn ? <Icon.check size={12}/> : <Icon.plus size={12}/>} {compareOn ? 'Comparing' : 'Compare'}</button>
        </div>
      </div>

      {!edit && <PremiumAnalyticsReport ev={reportEv} tab={reportTab} S={S}/>}

      {edit && <div className="analytics-detail-widgets">{visible.map(id => {
        const w = ALL_WIDGETS.find(x => x.id === id);
        return (
          <div key={id} className={`an-widget ${edit ? 'editing' : ''}`}>
            {edit && (
              <div className="an-widget-bar">
                <span className="an-widget-bar-name"><w.icon size={12}/> {w.name}</span>
                <button className="an-widget-remove" onClick={() => removeW(id)}><Icon.close size={14}/> Remove</button>
              </div>
            )}
            {WIDGET(id)}
          </div>
        );
      })}</div>}

      {edit && (
        <button className="an-add-tile" onClick={() => setGallery(true)}>
          <Icon.plus size={18}/> Add a widget
        </button>
      )}

      {gallery && (
        <div className="plat-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setGallery(false); }}>
          <div className="plat-modal mid">
            <div className="plat-modal-head">
              <div>
                <div className="plat-modal-title">Add a widget</div>
                <div className="plat-modal-sub">Pick from the widget library to add to your dashboard</div>
              </div>
              <button className="plat-modal-close" onClick={() => setGallery(false)}><Icon.close size={18}/></button>
            </div>
            <div className="plat-modal-body">
              <div className="an-gallery">
                {ALL_WIDGETS.map(w => {
                  const added = visible.includes(w.id);
                  return (
                    <button key={w.id} className={`an-gallery-card ${added ? 'added' : ''}`}
                      onClick={() => !added && addW(w.id)} disabled={added}>
                      <span className="an-gallery-ico"><w.icon size={18}/></span>
                      <div className="an-gallery-info">
                        <div className="an-gallery-name">{w.name}</div>
                        <div className="an-gallery-desc">{w.desc}</div>
                      </div>
                      <span className="an-gallery-add">{added ? '✓ Added' : '+ Add'}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------------- Events ---------------- */
function EventsPage({ onOpenAnalytics, onCreateEvent, onEditEvent, onEnterRoom, onToast }) {
  const [menuId, setMenuId] = usePageState(null);
  const [query, setQuery] = usePageState('');
  const [status, setStatus] = usePageState(null);
  const [host, setHost] = usePageState(null);
  const [dateRange, setDateRange] = usePageState({ from: '2026-01-01', to: '2026-12-31' });
  const hosts = [...new Set(P().events.map(event => event.host))];
  const visibleEvents = P().events.filter(event => {
    const eventDate = new Date(event.date).getTime();
    const inRange = eventDate >= new Date(`${dateRange.from}T00:00:00`).getTime() && eventDate <= new Date(`${dateRange.to}T23:59:59`).getTime();
    const matches = !query || `${event.name} ${event.host} ${event.space}`.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = !status || status === 'All statuses' || event.status === status;
    const matchesHost = !host || host === 'All hosts' || event.host === host;
    return inRange && matches && matchesStatus && matchesHost;
  });
  return (
    <>
      <PageHead title="Events" sub="Every event hosted in your SpatialChat spaces"
        action={<button className="plat-cta" onClick={onCreateEvent}><Icon.plus size={16}/> Create Event</button>}/>
      <FilterPanel
        placeholder="Search events…"
        pills={['Status','Host','Date']}
        search={query}
        onSearch={setQuery}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        optionsByPill={{ Status: ['All statuses','Upcoming','Live','Ended'], Host: ['All hosts', ...hosts] }}
        values={{ Status: status, Host: host }}
        onValueChange={(pill, value) => pill === 'Status' ? setStatus(value) : setHost(value)}
      />
      <div className="plat-events-grid events-page-grid">
        {visibleEvents.map(e => {
          const isUpcoming = e.status === 'Upcoming' || e.status === 'Live';
          return (
          <div key={e.id} className="plat-event-tile" onClick={() => {
            if (e.status === 'Ended') onOpenAnalytics?.(e.id);
            else onEditEvent?.(e);
          }}>
            <div
              className={`plat-event-banner ${e.accent === '#16A34A' ? 'green' : 'indigo'}`}
              style={e.cover ? { backgroundImage: `url('${e.cover}')` } : undefined}
            >
              <div className="plat-event-banner-shade"/>
              <span className="plat-event-status">{e.status}</span>
              <span className="plat-event-name">{e.name}</span>
            </div>
            <div className="plat-event-body">
              <div className="plat-event-meta"><Icon.calendar size={14}/> {e.date} · {e.host} · {e.space}</div>
              <div className="plat-event-kpis">
                {isUpcoming ? (
                  <>
                    <div><div className="plat-event-kpi-v">{e.registered}</div><div className="plat-event-kpi-l">Registered</div></div>
                    <div><div className="plat-event-kpi-v">{e.rooms}</div><div className="plat-event-kpi-l">Rooms</div></div>
                    <div><div className="plat-event-kpi-v">—</div><div className="plat-event-kpi-l">Peak</div></div>
                    <div><div className="plat-event-kpi-v">{e.tickets}</div><div className="plat-event-kpi-l">Tickets</div></div>
                  </>
                ) : (
                  <>
                    <div><div className="plat-event-kpi-v">{e.attendees}</div><div className="plat-event-kpi-l">Attendees</div></div>
                    <div><div className="plat-event-kpi-v">{e.peak}</div><div className="plat-event-kpi-l">Peak</div></div>
                    <div><div className="plat-event-kpi-v">{e.dwell}m</div><div className="plat-event-kpi-l">Avg dwell</div></div>
                    <div><div className="plat-event-kpi-v">{e.rooms}</div><div className="plat-event-kpi-l">Rooms</div></div>
                  </>
                )}
              </div>
              <div className={`plat-event-actions ${isUpcoming ? '' : 'ended'}`} onClick={ev => ev.stopPropagation()}>
                {isUpcoming ? (
                  <>
                  <button type="button" className="home-up-btn primary" onClick={() => onEditEvent?.(e)}>
                    <Icon.pencil size={13}/> Edit event
                  </button>
                  <button type="button" className="home-up-btn" onClick={() => onEnterRoom?.()}>
                    <Icon.door size={13}/> Enter
                  </button>
                  <div className="home-up-more">
                    <button type="button" className={`home-up-btn icon ${menuId === e.id ? 'on' : ''}`}
                      onClick={() => setMenuId(menuId === e.id ? null : e.id)}>
                      <Icon.more size={14}/>
                    </button>
                    {menuId === e.id && (
                      <div className="home-up-menu">
                        <button type="button" className="home-up-menu-item" onClick={() => { onEditEvent?.(e, 'agenda'); setMenuId(null); }}><Icon.calendar size={14}/> Agenda & rooms</button>
                        <button type="button" className="home-up-menu-item" onClick={() => { onEditEvent?.(e, 'tickets'); setMenuId(null); }}><Icon.receipt size={14}/> Tickets</button>
                        <button type="button" className="home-up-menu-item" onClick={() => { onEditEvent?.(e, 'emails'); setMenuId(null); }}><Icon.chat size={14}/> Emails</button>
                        <button type="button" className="home-up-menu-item" onClick={() => { onToast?.('Share link copied'); setMenuId(null); }}><Icon.share size={14}/> Copy share link</button>
                        <button type="button" className="home-up-menu-item danger" onClick={() => { onToast?.('Event cancelled'); setMenuId(null); }}><Icon.close size={14}/> Cancel event</button>
                      </div>
                    )}
                  </div>
                  </>
                ) : (
                  <button type="button" className="home-up-btn" onClick={() => onOpenAnalytics?.(e.id)}>
                    View analytics <Icon.caretRight size={13}/>
                  </button>
                )}
              </div>
            </div>
          </div>
          );
        })}
      </div>
    </>
  );
}

/* ---------------- People ---------------- */
const TITLES = ['Marketing Manager', 'Growth Marketing', 'Product Manager', 'CEO', 'Founder', 'Software Engineer', 'CFO', 'Finance Manager'];
const DEPTS = ['Product', 'Engineering', 'Marketing', 'Design', 'Sales', 'Operations', 'Leadership'];
const COUNTRIES = ['United States', 'United Kingdom', 'Germany', 'Canada', 'India', 'Australia', 'Singapore'];
const JOINED = ['Jun 12, 2026', 'Jun 08, 2026', 'May 30, 2026', 'May 24, 2026', 'May 18, 2026', 'May 11, 2026', 'Apr 28, 2026'];
const COMPANIES = ['Apple', 'Google', 'Microsoft', 'Stripe', 'Notion', 'Figma', 'Linear'];
const SOURCES = [
  { label: 'Salesforce', logo: './assets/brands/salesforce.svg' },
  { label: 'HubSpot', logo: 'https://cdn.simpleicons.org/hubspot/FF7A59' },
  { label: 'Registration', icon: 'calendar' },
  { label: 'Imported', icon: 'upload' },
];
function PeoplePage() {
  const [q, setQ] = usePageState('');
  const [scope, setScope] = usePageState('all');
  const [sel, setSel] = usePageState({});
  const [toast, setToast] = usePageState(null);
  const ping = (m) => { setToast(m); clearTimeout(window.__ppT); window.__ppT = setTimeout(() => setToast(null), 1800); };
  const all = P().people.map((p, i) => ({
    ...p,
    title: TITLES[i % TITLES.length],
    dept: DEPTS[i % DEPTS.length],
    country: COUNTRIES[i % COUNTRIES.length],
    joined: JOINED[i % JOINED.length],
    company: COMPANIES[i % COMPANIES.length],
    source: SOURCES[i % SOURCES.length],
  }));
  const people = all.filter(p => p.name.toLowerCase().includes(q.toLowerCase()) || p.email.toLowerCase().includes(q.toLowerCase()) || p.company.toLowerCase().includes(q.toLowerCase()));
  const allChecked = people.length > 0 && people.every(p => sel[p.email]);
  const toggleAll = () => { const n = {}; if (!allChecked) people.forEach(p => n[p.email] = true); setSel(n); };
  const selCount = Object.values(sel).filter(Boolean).length;
  const crmCount = all.filter(p => p.source.label === 'Salesforce' || p.source.label === 'HubSpot').length;
  return (
    <>
      <PageHead title="People" sub={`${all.length} contacts in ${P().org.name}`}
        action={<div style={{ display: 'flex', gap: 8 }}>
          <button className="plat-cta ghost" onClick={() => ping('Upload a CSV of contacts')}><Icon.upload size={15}/> Upload CSV</button>
          <button className="plat-cta ghost" onClick={() => ping('Syncing with Salesforce…')}><Icon.code size={15}/> Sync with CRM</button>
          <button className="plat-cta" onClick={() => ping('Invite flow — add people by email or CSV')}><Icon.invite size={16}/> Invite</button>
        </div>}/>

      <div className="home-attention" style={{ marginBottom: 16 }}>
        <div className="home-attn" style={{ cursor: 'default' }}>
          <span className="home-attn-ico"><Icon.users size={16}/></span>
          <span>
            <div className="home-attn-label">Contacts</div>
            <div className="home-attn-val">{all.length}</div>
            <div className="home-attn-hint">Across all events</div>
          </span>
        </div>
        <div className="home-attn" style={{ cursor: 'default' }}>
          <span className="home-attn-ico"><Icon.code size={16}/></span>
          <span>
            <div className="home-attn-label">From CRM</div>
            <div className="home-attn-val">{crmCount}</div>
            <div className="home-attn-hint">Salesforce & HubSpot</div>
          </span>
        </div>
        <div className="home-attn" style={{ cursor: 'default' }}>
          <span className="home-attn-ico"><Icon.calendar size={16}/></span>
          <span>
            <div className="home-attn-label">Events covered</div>
            <div className="home-attn-val">{P().home.totalEvents}</div>
            <div className="home-attn-hint">With attendee data</div>
          </span>
        </div>
      </div>

      <div className="people-scope">
        <button className={`people-scope-btn ${scope === 'all' ? 'active' : ''}`} onClick={() => setScope('all')}>All events</button>
        <button className={`people-scope-btn ${scope === 'event' ? 'active' : ''}`} onClick={() => setScope('event')}>Event-specific</button>
      </div>
      <div className="plat-toolbar">
        <div className="plat-search">
          <span className="plat-search-ico"><Icon.search size={16}/></span>
          <input placeholder="Search by name, email or company…" value={q} onChange={e => setQ(e.target.value)}/>
        </div>
        {scope === 'event' && <PlatFilter label="Event" options={['Thinkies World Congress', "Cecil's Virtual Lounge"]}/>}
        <PlatFilter label="Title" options={TITLES}/>
        <PlatFilter label="Company" options={COMPANIES}/>
        <PlatFilter label="Country" icon={Icon.globe} options={COUNTRIES}/>
        <DateRangeFilter label="Date joined"/>
      </div>
      {selCount > 0 && (
        <div className="people-bulk">
          <span>{selCount} selected</span>
          <button className="plat-cta ghost" onClick={() => ping(`Inviting ${selCount} people…`)}><Icon.invite size={14}/> Invite selected</button>
          <button className="plat-cta ghost" onClick={() => ping('Exported to CSV')}><Icon.upload size={14}/> Export</button>
        </div>
      )}
      <div className="plat-table people-table-card">
        <div className="plat-thead" style={{ gridTemplateColumns: '28px 1.7fr 1.2fr 1fr 1.1fr 1fr 1.1fr' }}>
          <span><button className={`people-check ${allChecked ? 'on' : ''}`} onClick={toggleAll}>{allChecked && <Icon.check size={12}/>}</button></span>
          <span>Attendee</span><span>Title</span><span>Company</span><span>Country</span><span>Date joined</span><span>Source</span>
        </div>
        {people.map((p, i) => (
          <div key={i} className="plat-trow" style={{ gridTemplateColumns: '28px 1.7fr 1.2fr 1fr 1.1fr 1fr 1.1fr' }}>
            <span><button className={`people-check ${sel[p.email] ? 'on' : ''}`} onClick={() => setSel(s => ({ ...s, [p.email]: !s[p.email] }))}>{sel[p.email] && <Icon.check size={12}/>}</button></span>
            <span className="plat-cell-name">
              <span className="plat-avatar">{initials(p.name)}</span>
              <span style={{ minWidth: 0 }}>
                <b style={{ display: 'block' }}>{p.name}</b>
                <span style={{ fontSize: 11.5, color: 'var(--text-tertiary)' }}>{p.email}</span>
              </span>
            </span>
            <span style={{ color: 'var(--text-secondary)' }}>{p.title}</span>
            <span style={{ color: 'var(--text-secondary)' }}>{p.company}</span>
            <span style={{ color: 'var(--text-secondary)' }}>{p.country}</span>
            <span style={{ color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>{p.joined}</span>
            <span className="people-source">
              {p.source.logo
                ? <img src={p.source.logo} alt="" className="people-source-logo"/>
                : <span className="people-source-icon">{p.source.icon === 'calendar' ? <Icon.calendar size={14}/> : <Icon.upload size={14}/>}</span>}
              {p.source.label}
            </span>
          </div>
        ))}
      </div>
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

/* ---------------- Registration ---------------- */
function RegistrationPage() {
  const [tier, setTier] = usePageState('guest');
  const tickets = [
    { id: 'guest', name: 'Guest Access', desc: 'Free — join any open room', price: 'Free' },
    { id: 'member', name: 'Member', desc: 'Reserved seat + member rooms', price: 'Free' },
    { id: 'vip', name: 'Front Row', desc: 'Stage access + speaker networking', price: '$0' },
  ];
  return (
    <>
      <PageHead title="Registration" sub="Registration page for Thinkies World Congress"
        action={<div style={{ display: 'flex', gap: 8 }}>
          <button className="plat-cta ghost"><Icon.expand size={15}/> Preview</button>
          <button className="plat-cta"><Icon.share size={15}/> Publish</button>
        </div>}/>
      <FilterPanel placeholder="Search registrants…" pills={['Ticket','Company','Country','Date joined']}/>
      <div className="plat-reg">
        <div className="plat-reg-preview">
          <div className="plat-reg-hero">
            <span className="plat-reg-hero-tag">Twilight City presents</span>
            <div className="plat-reg-hero-title">Thinkies World Congress</div>
            <div className="plat-reg-hero-meta">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Icon.calendar size={14}/> May 20, 2026</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Icon.clock size={14}/> 8:00–11:00 PT</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Icon.user size={14}/> 83 registered</span>
            </div>
          </div>
          <div className="plat-reg-form">
            <h3>Reserve your spot</h3>
            <p>Join a multi-room SpatialChat congress — keynote, idea gardens and table rooms.</p>
            <div className="plat-field"><label>Full name</label><div className="plat-field-input disabled">Your name</div></div>
            <div className="plat-field"><label>Email address</label><div className="plat-field-input disabled">you@email.com</div></div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 9 }}>Choose your ticket</label>
            <div className="plat-tickets">
              {tickets.map(t => (
                <div key={t.id} className={`plat-ticket ${tier === t.id ? 'sel' : ''}`} onClick={() => setTier(t.id)}>
                  <span className="plat-ticket-radio"/>
                  <span className="plat-ticket-info">
                    <span className="plat-ticket-name">{t.name}</span>
                    <span className="plat-ticket-desc">{t.desc}</span>
                  </span>
                  <span className="plat-ticket-price">{t.price}</span>
                </div>
              ))}
            </div>
            <button className="plat-reg-submit">Complete registration</button>
          </div>
        </div>
        <div className="plat-reg-side">
          <div className="plat-reg-stat-card">
            <div className="plat-reg-stat-label">Registered</div>
            <div className="plat-reg-stat-val">95</div>
          </div>
          <div className="plat-card" style={{ padding: '20px 22px' }}>
            <div className="plat-card-title" style={{ fontSize: 14 }}>Conversion funnel</div>
            <Funnel rows={[
              { label: 'Page views', v: 100, n: '312' },
              { label: 'Started', v: 61, n: '190' },
              { label: 'Registered', v: 30, n: '95' },
              { label: 'Attended', v: 27, n: '83' },
            ]}/>
          </div>
          <div className="plat-reg-stat-card">
            <div className="plat-reg-stat-label">Show-up rate</div>
            <div className="plat-reg-stat-val">87%</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)', marginTop: 2 }}>83 of 95 registrants joined</div>
          </div>
        </div>
      </div>
    </>
  );
}

function Funnel({ rows }) {
  return (
    <div>
      {rows.map((r, i) => (
        <div key={i} className="plat-funnel-row">
          <span className="plat-funnel-label">{r.label}</span>
          <span className="plat-funnel-track">
            <span className="plat-funnel-fill" style={{ width: `${r.v}%` }}><span>{r.n}</span></span>
          </span>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Engagement ---------------- */
const ENG_ICONS = { chat: Icon.chat, mic: Icon.mic, cam: Icon.cam, share: Icon.share, megaphone: Icon.megaphone };
function EngagementPage() {
  const [eventId, setEventId] = usePageState('cecils');
  const [signal, setSignal] = usePageState('all');
  const [compareOn, setCompareOn] = usePageState(false);
  const ev = EVENTS_DATA[eventId] || EVENTS_DATA.cecils;
  const actions = signal === 'all' ? ev.actions : ev.actions.filter(action => action.icon === signal);
  const totalActions = ev.actions.reduce((sum, action) => sum + action.count, 0);
  const maxAct = Math.max(...ev.actions.map(action => action.count), 1);
  const connectorCount = ev.personas.find(persona => persona.name === 'Connector')?.count || 0;
  const chatCount = ev.actions.find(action => action.icon === 'chat')?.count || 0;
  const voiceCount = ev.actions.filter(action => action.icon === 'mic' || action.icon === 'megaphone').reduce((sum, action) => sum + action.count, 0);
  const poll = P().engagement.polls[0];
  return (
    <>
      <div className="analytics-detail-head engagement-head">
        <div><div className="analytics-detail-kicker">Audience activity</div><h1>Engagement</h1><p>Understand how attendees participated, who activated the room, and what resonated.</p></div>
        <button className="plat-cta ghost"><Icon.upload size={14}/> Export CSV</button>
      </div>
      <div className="stripe-analytics-toolbar analytics-filterbar">
        <label className="stripe-filter"><b>Event</b><select aria-label="Engagement event" value={eventId} onChange={event => setEventId(event.target.value)}><option value="cecils">Cecil’s Virtual Lounge</option><option value="thinkies">Thinkies World Congress</option></select><Icon.caretDown size={12}/></label>
        <div className="stripe-filter static"><b>Date</b><span>{ev.date}</span></div>
        <label className="stripe-filter"><b>Signal</b><select aria-label="Engagement signal" value={signal} onChange={event => setSignal(event.target.value)}><option value="all">All activity</option><option value="chat">Chat</option><option value="mic">Mic</option><option value="cam">Camera</option><option value="share">Shares</option></select><Icon.caretDown size={12}/></label>
        <button type="button" className={`stripe-compare ${compareOn ? 'active' : ''}`} onClick={() => setCompareOn(value => !value)}>{compareOn ? <Icon.check size={12}/> : <Icon.plus size={12}/>} {compareOn ? 'Comparing' : 'Compare'}</button>
      </div>
      <div className="engagement-kpis">
        {[['Interaction rate', `${ev.kpis.interactionRate}%`, 'Attendees with visible actions'],['Tracked actions', totalActions, `${ev.actions.length} signal types`],['Connectors', connectorCount, 'Active facilitators'],['Chat messages', chatCount, 'Conversation contributions'],['Voice actions', voiceCount, 'Mic and megaphone activity']].map(([label,value,sub]) => <div className="engagement-kpi" key={label}><span>{label}</span><b>{value}</b><small>{sub}</small></div>)}
      </div>
      <div className="engagement-grid">
        <article className="engagement-card">
          <div className="engagement-card-head"><div><b>Action mix</b><span>Volume by interaction type</span></div><strong>{totalActions}</strong></div>
          <div className="engagement-action-list">{actions.map((a, i) => {
            const Ic = ENG_ICONS[a.icon] || Icon.broadcast;
            return <div key={i}><span className="engagement-action-icon"><Ic size={15}/></span><span><b>{a.name}</b><i><em style={{width:`${(a.count/maxAct)*100}%`}}/></i></span><strong>{a.count}</strong><small>{a.users} people</small></div>;
          })}</div>
          <footer>Individual actions from the event export</footer>
        </article>
        <article className="engagement-card">
          <div className="engagement-card-head"><div><b>Participation concentration</b><span>Who created visible engagement</span></div><strong>{connectorCount}</strong></div>
          <div className="engagement-concentration"><div className="engagement-ring"><b>{ev.kpis.interactionRate}%</b><span>active</span></div><div><h3>Engagement was facilitator-led</h3><p>{connectorCount} Connectors generated the visible interaction layer while most attendees participated through presence, dwell, and movement.</p><div className="engagement-concentration-row"><span>Connectors</span><b>{connectorCount}</b></div><div className="engagement-concentration-row"><span>Explorers</span><b>{ev.personas.find(p => p.name === 'Explorer')?.count || 0}</b></div><div className="engagement-concentration-row"><span>Observers</span><b>{ev.personas.find(p => p.name === 'Observer')?.count || 0}</b></div></div></div>
          <footer>Behavior-based participation segments</footer>
        </article>
        <article className="engagement-card engagement-wide">
          <div className="engagement-card-head"><div><b>Poll performance</b><span>Response distribution and participation</span></div><strong>{poll.votes} votes</strong></div>
          <div className="engagement-poll"><h3>{poll.q}</h3>{poll.options.map(option => <div key={option.label}><span>{option.label}</span><b>{option.pct}%</b><i><em style={{width:`${option.pct}%`}}/></i></div>)}</div>
          <footer>Closed poll · Thinkies World Congress</footer>
        </article>
      </div>
    </>
  );
}

/* ---------------- Recordings ---------------- */
function RecordingsPage() {
  const [toast, setToast] = usePageState(null);
  const [modal, setModal] = usePageState(null);
  const [activeRec, setActiveRec] = usePageState(null);
  const [section, setSection] = usePageState('recordings');
  const ping = (m) => { setToast(m); clearTimeout(window.__recT); window.__recT = setTimeout(() => setToast(null), 1700); };
  const Clip = window.ClipModal, Share = window.ShareModal, Summary = window.SummaryModal;
  const openClip = (r) => { setActiveRec(r); setModal('clip'); };
  const openSummary = (r) => { setActiveRec(r); setModal('summary'); };
  const recs = [
    { name: 'Accenture Leadership Summit — Reinventing Work', coverTitle: 'REINVENTING WORK FOR THE AI ERA', speaker: 'Ethan Carter', dur: '48:12', date: 'May 20', views: '3,204', q: '4K', thumb: './assets/recording-accenture-virtual-v4.png', brand: 'Accenture', brandLogo: './assets/brands/accenture.svg', published: true },
    { name: 'Stanford Innovation Forum — Designing for Presence', coverTitle: 'DESIGNING THE FUTURE OF PRESENCE', speaker: 'Pritina Irvin', dur: '1:12:40', date: 'May 20', views: '1,486', q: '1080p', thumb: './assets/recording-stanford-virtual-v4.png', brand: 'Stanford', brandLogo: './assets/brands/stanford.svg', published: true },
    { name: 'Sony Future of Media Keynote', coverTitle: 'THE NEXT ERA OF IMMERSIVE MEDIA', speaker: 'Marco Reyes', dur: '34:08', date: 'Apr 17', views: '892', q: '1080p', thumb: './assets/recording-sony-virtual-v4.png', brand: 'Sony', brandLogo: './assets/brands/sony.svg', published: true },
    { name: 'HP Product Design Workshop', coverTitle: 'DESIGNING PRODUCTS PEOPLE LOVE', speaker: 'Sarah Kim', dur: '52:31', date: 'Apr 17', views: '1,140', q: '1080p', thumb: './assets/recording-hp-virtual-v4.png', brand: 'HP', brandLogo: './assets/brands/hp.svg', published: true },
  ];
  const clips = [
    { name: 'The reinvention opportunity in 42 seconds', coverTitle: 'THE REINVENTION OPPORTUNITY', speaker: 'Ethan Carter', dur: '0:42', date: 'May 20', views: '8,410', q: '1080p', thumb: './assets/recording-accenture-virtual-v4.png', brand: 'Accenture', brandLogo: './assets/brands/accenture.svg', published: true },
    { name: 'Three ideas shaping the next research decade', coverTitle: '3 IDEAS SHAPING THE NEXT DECADE', speaker: 'Emma Carter', dur: '0:28', date: 'May 20', views: '5,120', q: '1080p', thumb: './assets/recording-stanford-virtual-v4.png', brand: 'Stanford', brandLogo: './assets/brands/stanford.svg', published: true },
    { name: 'Designing technology around real human behavior', coverTitle: 'DESIGNED AROUND REAL PEOPLE', speaker: 'Marco Reyes', dur: '0:55', date: 'Apr 17', views: '2,030', q: '1080p', thumb: './assets/recording-sony-virtual-v4.png', brand: 'Sony', brandLogo: './assets/brands/sony.svg', published: true },
  ];
  const coverMetrics = {
    Accenture: [{ value: '800', label: 'Attendees' }, { value: '36m', label: 'Avg. watch' }, { value: '88', label: 'New leads' }],
    Stanford: [{ value: '642', label: 'Attendees' }, { value: '42m', label: 'Avg. watch' }, { value: '74', label: 'New leads' }],
    Sony: [{ value: '1.2K', label: 'Attendees' }, { value: '31m', label: 'Avg. watch' }, { value: '126', label: 'New leads' }],
    HP: [{ value: '916', label: 'Attendees' }, { value: '39m', label: 'Avg. watch' }, { value: '103', label: 'New leads' }],
  };
  const list = section === 'recordings' ? recs : clips;
  return (
    <>
      <PageHead title="Recordings" sub="Recorded sessions — edit, set quality, create clips and share"/>
      <div className="people-scope">
        <button className={`people-scope-btn ${section === 'recordings' ? 'active' : ''}`} onClick={() => setSection('recordings')}>Recordings <span style={{ opacity: 0.6 }}>{recs.length}</span></button>
        <button className={`people-scope-btn ${section === 'clips' ? 'active' : ''}`} onClick={() => setSection('clips')}>Clips <span style={{ opacity: 0.6 }}>{clips.length}</span></button>
      </div>
      <div className="plat-toolbar">
        <div className="plat-search">
          <span className="plat-search-ico"><Icon.search size={16}/></span>
          <input placeholder={`Search ${section}…`}/>
        </div>
        <PlatFilter label="All events" options={['Thinkies World Congress', "Cecil's Virtual Lounge", 'All events']}/>
        <PlatFilter label="Quality" options={['4K', '1080p', '720p']}/>
        <DateRangeFilter/>
        <PlatFilter label="Status" options={['Completed', 'Failed']}/>
      </div>
      <div className="rec-grid">
        {list.map((r, i) => (
          <div key={i} className="rec-card">
            <div className="rec-thumb" style={{ backgroundImage: `url('${r.thumb}')`, backgroundPosition: r.focus || 'center' }}>
              <span className={`rec-brand rec-brand-${r.brand.toLowerCase()}`}><img src={r.brand === 'Stanford' ? './assets/brands/stanford-white.svg' : r.brandLogo.replace('.svg', '-white.svg')} alt={`${r.brand} logo`}/>{r.brand === 'HP' && <b>HP</b>}</span>
              <strong className="rec-cover-title">{r.coverTitle}</strong>
              <div className="rec-cover-metrics">{coverMetrics[r.brand].map(metric => <span key={metric.label}><b>{metric.value}</b><small>{metric.label}</small></span>)}</div>
              <span className="rec-play"><Icon.video size={20}/></span>
              <span className="rec-q">{r.q}</span>
              <span className="rec-dur">{section === 'clips' && <span className="rec-clip-badge">CLIP</span>}{r.dur}</span>
              {r.published && <span className="rec-live-tag">Completed</span>}
              {!r.published && <span className="rec-live-tag" style={{ background: 'var(--brand-red)' }}>Failed</span>}
            </div>
            <div className="rec-body">
              <div className="rec-name">{r.name}</div>
              <div className="rec-meta">{r.speaker} · {r.date} · {r.views} views</div>
              <div className="rec-actions">
                <button className="rec-btn" onClick={() => openClip(r)}><Icon.pencil size={13}/> Edit</button>
                {section === 'recordings' && <button className="rec-btn" onClick={() => openClip(r)}><Icon.video size={13}/> Clip</button>}
                {section === 'recordings' && <button className="rec-btn" onClick={() => openSummary(r)}><Icon.doc size={13}/> Summary</button>}
                <button className="rec-btn" onClick={() => setModal('share')}><Icon.share size={13}/> Share</button>
                <button className="rec-btn primary" onClick={() => ping(r.published ? 'Opening…' : 'Published')}>{r.published ? 'View' : 'Publish'}</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {toast && <div className="toast">{toast}</div>}
      {modal === 'clip' && Clip && <Clip speaker={{ photo: (activeRec && activeRec.thumb) }} onClose={() => setModal(null)} onShare={() => setModal('share')} showToast={ping}/>}
      {modal === 'share' && Share && <Share onClose={() => setModal(null)} showToast={ping}/>}
      {modal === 'summary' && Summary && <Summary onClose={() => setModal(null)} showToast={ping}/>}
    </>
  );
}

/* ---------------- Revenue (per-attendee with company) ---------------- */
function RevenuePage() {
  const tx = [
    { who: 'Sarah Johnson', company: 'Apple', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&q=80', ticket: 'Diamond', events: 2, amt: 299 },
    { who: 'Michael Chen', company: 'Microsoft', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&q=80', ticket: 'Diamond', events: 2, amt: 299 },
    { who: 'Emily Rodriguez', company: 'Google', photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&q=80', ticket: 'Gold', events: 1, amt: 149 },
    { who: 'David Park', company: 'Stripe', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&q=80', ticket: 'Gold', events: 2, amt: 149 },
    { who: 'Aisha Patel', company: 'Notion', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&q=80', ticket: 'Gold', events: 1, amt: 149 },
    { who: 'Tom Becker', company: 'Figma', photo: 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=80&q=80', ticket: 'Day Pass', events: 1, amt: 79 },
    { who: 'Lena Hoff', company: 'Linear', photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80&q=80', ticket: 'Day Pass', events: 3, amt: 79 },
  ];
  const byCompany = [
    { name: 'Apple', amt: 897, seats: 3 },
    { name: 'Google', amt: 746, seats: 5 },
    { name: 'Microsoft', amt: 598, seats: 2 },
    { name: 'Stripe', amt: 447, seats: 3 },
    { name: 'Notion', amt: 298, seats: 2 },
  ];
  const maxCo = byCompany[0].amt;
  return (
    <>
      <PageHead title="Revenue" sub="Ticket revenue by attendee and company"
        action={<button className="plat-cta"><Icon.upload size={16}/> Export</button>}/>

      <div className="home-attention" style={{ marginBottom: 16 }}>
        <div className="home-attn" style={{ cursor: 'default' }}>
          <span className="home-attn-ico ok"><Icon.receipt size={16}/></span>
          <span>
            <div className="home-attn-label">Ticket revenue</div>
            <div className="home-attn-val">$31,450</div>
            <div className="home-attn-hint">+8% vs last event</div>
          </span>
        </div>
        <div className="home-attn" style={{ cursor: 'default' }}>
          <span className="home-attn-ico"><Icon.user size={16}/></span>
          <span>
            <div className="home-attn-label">Paying attendees</div>
            <div className="home-attn-val">83</div>
            <div className="home-attn-hint">of 107 registered</div>
          </span>
        </div>
        <div className="home-attn" style={{ cursor: 'default' }}>
          <span className="home-attn-ico"><Icon.globe size={16}/></span>
          <span>
            <div className="home-attn-label">Top company</div>
            <div className="home-attn-val">Apple</div>
            <div className="home-attn-hint">$897 from 3 seats</div>
          </span>
        </div>
      </div>

      <div className="plat-toolbar">
        <div className="plat-search">
          <span className="plat-search-ico"><Icon.search size={16}/></span>
          <input placeholder="Search attendee or company…"/>
        </div>
        <PlatFilter label="All events" options={['Thinkies World Congress', "Cecil's Virtual Lounge", 'All events']}/>
        <DateRangeFilter/>
        <PlatFilter label="Company" options={['Apple', 'Google', 'Microsoft', 'Stripe', 'Notion']}/>
        <PlatFilter label="Ticket" options={['Diamond', 'Gold', 'Day Pass']}/>
      </div>

      <div className="plat-card" style={{ marginBottom: 16 }}>
        <div className="plat-card-title">Revenue by company</div>
        <div className="plat-card-sub" style={{ marginBottom: 6 }}>Organizations with the most ticket spend</div>
        {byCompany.map(c => (
          <div key={c.name} className="plat-perf-row">
            <span className="plat-perf-name">{c.name} <span style={{ color: 'var(--text-tertiary)', fontWeight: 500 }}>· {c.seats} seats</span></span>
            <span className="plat-perf-track"><span className="plat-perf-fill" style={{ width: `${(c.amt/maxCo)*100}%`, background: 'var(--plat-ink)' }}/></span>
            <span className="plat-perf-pct">${c.amt}</span>
          </div>
        ))}
      </div>

      <h2 className="plat-sec-title">Revenue by attendee</h2>
      <div className="plat-table">
        <div className="plat-thead" style={{ gridTemplateColumns: '2fr 1.4fr 1fr 0.8fr 1fr' }}>
          <span>Attendee</span><span>Company</span><span>Ticket</span><span style={{ textAlign: 'center' }}>Events</span><span style={{ textAlign: 'right' }}>Revenue</span>
        </div>
        {tx.map((t, i) => (
          <div key={i} className="plat-trow" style={{ gridTemplateColumns: '2fr 1.4fr 1fr 0.8fr 1fr' }}>
            <span className="plat-cell-name">
              <span className="plat-avatar" style={{ backgroundImage: `url('${t.photo}')`, backgroundSize: 'cover' }}/>
              <b>{t.who}</b>
            </span>
            <span style={{ color: 'var(--text-secondary)' }}>{t.company}</span>
            <span><span className="plat-tag explorer">{t.ticket}</span></span>
            <span style={{ textAlign: 'center', fontVariantNumeric: 'tabular-nums', color: 'var(--text-secondary)' }}>{t.events} {t.events === 1 ? 'event' : 'events'}</span>
            <span style={{ textAlign: 'right', fontWeight: 600, color: '#16A34A', fontVariantNumeric: 'tabular-nums' }}>+${t.amt}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function MiniKpi({ ico, tint, label, value, sub }) {
  const Ic = ico;
  return (
    <div className="plat-kpi">
      <div className="plat-kpi-top">
        <span className="plat-kpi-label">{label}</span>
        <span className="plat-kpi-ico" style={{ background: `${tint}1A`, color: tint }}><Ic size={16}/></span>
      </div>
      <div className="plat-kpi-value">{value}</div>
      <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)' }}>{sub}</div>
    </div>
  );
}

/* ---------------- Community ---------------- */
function CommunityPage() {
  const metrics = [
    { ico: Icon.users, v: '1,284', l: 'Members', hint: 'In workspace' },
    { ico: Icon.chat, v: '3,902', l: 'Posts', hint: 'All time' },
    { ico: Icon.calendar, v: '42', l: 'Events hosted', hint: 'From community' },
  ];
  return (
    <>
      <PageHead title="Community" sub="Always-on home between events"
        action={<button className="plat-cta"><Icon.door size={15}/> Enter community</button>}/>

      <div className="home-tip">
        <div className="home-tip-text">
          <div className="home-tip-title">Members stay connected between events</div>
          <div className="home-tip-sub">Groups, conversations, and networking live here — open the community to join live.</div>
        </div>
        <button type="button" className="home-tip-btn"><Icon.door size={13}/> Open</button>
      </div>

      <div className="home-attention" style={{ marginBottom: 20 }}>
        {metrics.map(m => (
          <div key={m.l} className="home-attn" style={{ cursor: 'default' }}>
            <span className="home-attn-ico"><m.ico size={16}/></span>
            <span>
              <div className="home-attn-label">{m.l}</div>
              <div className="home-attn-val">{m.v}</div>
              <div className="home-attn-hint">{m.hint}</div>
            </span>
          </div>
        ))}
      </div>

      <div className="home-section-label">
        <h2>Active groups</h2>
      </div>
      <div className="home-upcoming">
        {P().community.map((c, i) => (
          <button key={i} type="button" className="home-up-card">
            <div className={`home-up-bar ${i % 2 ? 'green' : 'slate'}`}/>
            <div className="home-up-body">
              <div className="home-up-top">
                <span className="plat-tag ended">{c.rooms} rooms</span>
                <span className="home-up-date">Active {c.active}</span>
              </div>
              <div className="home-up-name">{c.name}</div>
              <div className="home-up-meta">{c.members} members</div>
            </div>
          </button>
        ))}
      </div>
    </>
  );
}

/* ---------------- SpatialChat AI ---------------- */
function AIAgentPage({ onToast }) {
  const [msgs, setMsgs] = usePageState([
    { role: 'agent', text: "Hi Ethan — I'm SpatialChat AI. Tell me what you want to run and I'll set up rooms, registration, agenda, and emails." },
  ]);
  const [draft, setDraft] = usePageState('');
  const prompts = [
    { t: 'Plan a product summit', d: '200 people, keynote + 3 breakouts' },
    { t: 'Draft a registration page', d: 'Free webinar with approval' },
    { t: 'Summarize last event', d: 'Engagement, rooms, top attendees' },
    { t: 'Write reminder emails', d: '2-email sequence before go-live' },
  ];
  const send = (text) => {
    const t = (text || draft).trim(); if (!t) return;
    setMsgs(m => [...m, { role: 'user', text: t }, { role: 'agent', text: 'On it — drafting rooms, registration, and a reminder email. I\u2019ll drop them in your dashboard for review.' }]);
    setDraft('');
  };
  return (
    <div className="ai-workspace">
      <aside className="ai-history">
        <div className="ai-history-label">Recent</div>
        {prompts.map(p => (
          <button key={p.t} className="ai-history-item" onClick={() => send(p.t + ' — ' + p.d)}>
            <Icon.chat size={13}/><span>{p.t}</span>
          </button>
        ))}
        <div className="ai-history-capabilities">
          <div className="ai-history-label">Capabilities</div>
          {['Create events end-to-end', 'Generate registration pages', 'Summarize analytics', 'Write attendee emails'].map(t => <span key={t}>{t}</span>)}
        </div>
      </aside>

      <main className="ai-focus">
        {msgs.length <= 1 ? (
          <div className="ai-focus-empty">
            <span className="ai-focus-logo"><b>SpatialChat AI</b></span>
            <h1>What should we build, Ethan?</h1>
            <p>Plan events, generate registration pages, summarize analytics, and write attendee emails.</p>
          </div>
        ) : (
          <div className="ai-focus-thread">
            {msgs.map((m, i) => (
              <div key={i} className={`ai-focus-msg ${m.role}`}>
                {m.role === 'agent' && <span><Icon.chat size={14}/></span>}
                <p>{m.text}</p>
              </div>
            ))}
          </div>
        )}
        <div className="ai-focus-composer">
          <button className="ai-focus-add"><Icon.plus size={17}/></button>
          <input placeholder="Ask SpatialChat AI" value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}/>
          <span className="ai-focus-mode">Instant <Icon.caretDown size={11}/></span>
          <button className="ai-focus-send" onClick={() => send()}><Icon.send size={15}/></button>
        </div>
        <div className="ai-focus-prompts">
          {prompts.slice(0, 3).map(p => <button key={p.t} onClick={() => send(p.t + ' — ' + p.d)}>{p.t}</button>)}
        </div>
      </main>
    </div>
  );
}

/* ---------------- Billing ---------------- */
function BillingPage({ onChangePlan }) {
  const b = P().billing;
  const plans = P().plans?.subscription || [];
  return (
    <>
      <PageHead title="Billing" sub="Plan, usage, and invoices for Twilight City"
        action={<button className="plat-cta" onClick={onChangePlan}>Change plan</button>}/>

      <div className="bill-layout">
        <div className="bill-current">
          <div className="bill-current-top">
            <div>
              <div className="bill-kicker">Current plan</div>
              <div className="bill-current-name">{b.plan}</div>
              <div className="bill-current-meta">{b.tier} · Billed {b.cycle}</div>
            </div>
            <div className="bill-current-price">
              <span className="bill-amt">${b.monthly}</span>
              <span className="bill-per">/ mo</span>
            </div>
          </div>
          <div className="bill-usage">
            <div className="bill-usage-row">
              <span>Active users</span>
              <span>{b.activeUsers} / 100</span>
            </div>
            <div className="bill-usage-track">
              <span className="bill-usage-fill" style={{ width: `${Math.min(100, (b.activeUsers / 100) * 100)}%` }}/>
            </div>
            <div className="bill-usage-hint">Next invoice {b.nextCycle}</div>
          </div>
          <div className="bill-pay">
            <div className="bill-pay-card">
              <span className="bill-pay-brand">Visa</span>
              <span>···· 4242</span>
            </div>
            <button type="button" className="bill-link" onClick={onChangePlan}>Update payment</button>
          </div>
        </div>

        <div className="bill-plans">
          <div className="bill-kicker">Compare plans</div>
          <div className="bill-plan-grid">
            {plans.map(p => (
              <div key={p.id} className={`bill-plan-card ${p.id === 'business' ? 'current' : ''}`}>
                <div className="bill-plan-card-name">{p.name}</div>
                <div className="bill-plan-card-tag">{p.tagline}</div>
                <ul className="bill-plan-feats">
                  {p.features.slice(0, 3).map(f => <li key={f}>{f}</li>)}
                </ul>
                <button
                  type="button"
                  className={`bill-plan-cta ${p.id === 'business' ? 'on' : ''}`}
                  onClick={onChangePlan}
                >
                  {p.id === 'business' ? 'Current plan' : p.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="plat-card bill-break">
        <div className="plat-card-title" style={{ marginBottom: 8 }}>This cycle</div>
        {b.items.map((it, i) => (
          <div key={i} className="plat-bill-row"><span>{it.name}</span><span style={{ fontVariantNumeric: 'tabular-nums' }}>${it.cost}.00</span></div>
        ))}
        <div className="plat-bill-row total"><span>Total</span><span style={{ fontVariantNumeric: 'tabular-nums' }}>${b.monthly}.00</span></div>
      </div>

      <div className="home-section-label"><h2>Invoices</h2></div>
      <div className="plat-table people-table-card">
        <div className="plat-thead" style={{ gridTemplateColumns: '1.4fr 1fr 1fr 1fr 0.8fr' }}>
          <span>Invoice</span><span>Date</span><span>Amount</span><span>Status</span><span/>
        </div>
        {b.invoices.map((inv, i) => (
          <div key={i} className="plat-trow" style={{ gridTemplateColumns: '1.4fr 1fr 1fr 1fr 0.8fr' }}>
            <span style={{ fontWeight: 600 }}>{inv.id}</span>
            <span style={{ color: 'var(--text-secondary)' }}>{inv.date}</span>
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>${inv.amount}.00</span>
            <span><span className="plat-tag paid">{inv.status}</span></span>
            <button type="button" className="bill-link">Download</button>
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------------- Settings ---------------- */
const SETTINGS_NAV = ['Basic Info', 'Team', 'Community Experience', 'Homepage', 'Onboarding', 'Appearance', 'User Safety', 'Profile', 'Verification', 'Notification Centre'];
const TEAM_MEMBERS = [
  { name: 'Tina Geizen', email: 'tina@spatial.chat', role: 'Administrator', login: '3 hours ago', tint: '#D4D4D8', status: 'active' },
  { name: 'Shanmukha V', email: 'shanmukha.v@spatial.chat', role: 'Administrator', login: '6 hours ago', tint: '#FFE08A', status: 'active' },
  { name: 'Riddhik Kochhar', email: 'riddhik.k@spatial.chat', role: 'Super Administrator', login: '4 days ago', tint: '#A1A1AA', you: true, status: 'active' },
  { name: 'Oleg Danylenko', email: 'oleg@teemyco.com', role: 'Super Administrator', extra: '1 others', login: '4 days ago', tint: '#D4D4D8', owner: true, status: 'active' },
  { name: 'Andre Borrelly', email: 'ab@spatial.chat', role: 'Super Administrator', extra: '1 others', login: '2 weeks ago', tint: '#9DE8B8', status: 'active' },
  { name: 'James Park', email: 'james.p@spatial.chat', role: 'Administrator', login: '3 weeks ago', tint: '#9DD8F5', status: 'active' },
  { name: 'Saurav Kumar', email: 'saurav.k@spatial.chat', role: 'Administrator', login: '3 weeks ago', tint: '#D4D4D8', status: 'active' },
  { name: 'Anastasia Davis', email: 'anastasia@spatial.chat', role: 'Administrator', login: '4 weeks ago', tint: '#E4E4E7', status: 'inactive' },
];
function SettingsPage() {
  const [nav, setNav] = usePageState('Team');
  const [s, setS] = usePageState({ directory: true, emails: true, replays: false, branding: true });
  const [memberFilter, setMemberFilter] = usePageState('all');
  const [sortBy, setSortBy] = usePageState('Roles');
  const [sel, setSel] = usePageState({});
  const [toast, setToast] = usePageState(null);
  const ping = (m) => { setToast(m); clearTimeout(window.__setT); window.__setT = setTimeout(() => setToast(null), 1700); };

  const counts = { all: TEAM_MEMBERS.length, active: TEAM_MEMBERS.filter(m => m.status === 'active').length, pending: 0, inactive: TEAM_MEMBERS.filter(m => m.status === 'inactive').length };
  const filtered = TEAM_MEMBERS.filter(m => memberFilter === 'all' || m.status === memberFilter);
  const allChecked = filtered.length > 0 && filtered.every(m => sel[m.email]);
  const toggleAll = () => { const n = {}; if (!allChecked) filtered.forEach(m => n[m.email] = true); setSel(n); };

  return (
    <>
      <PageHead title="Settings" sub="Workspace preferences and team management"/>
      <div className="set-layout">
        <aside className="set-nav">
          <div className="set-nav-title">Settings</div>
          {SETTINGS_NAV.map(n => (
            <button key={n} className={`set-nav-item ${nav === n ? 'active' : ''}`} onClick={() => setNav(n)}>{n}</button>
          ))}
        </aside>
        <div className="set-content">
          {nav === 'Team' ? (
            <>
              <div className="set-h">Team Management</div>
              <div className="set-sub">Manage your team members, roles, and permissions.</div>
              <div className="tm-pills">
                {[['all', 'All members'],['active', 'Active members'],['pending', 'Pending invites'],['inactive', 'Inactive members']].map(([k, l]) => (
                  <button key={k} className={`tm-pill ${memberFilter === k ? 'active' : ''}`} onClick={() => setMemberFilter(k)}>{l} <span>{counts[k]}</span></button>
                ))}
              </div>
              <div className="tm-actions">
                <button className="plat-cta ghost" onClick={() => ping('Exported team to CSV')}><Icon.upload size={15}/> Export</button>
                <button className="plat-cta" onClick={() => ping('Add a team member')}><Icon.plus size={16}/> Add member</button>
              </div>
              <div className="tm-sorts">
                {['Roles', 'Status', 'Name', 'Email'].map(t => (
                  <button key={t} className={`tm-sort ${sortBy === t ? 'active' : ''}`} onClick={() => setSortBy(t)}>{t}</button>
                ))}
              </div>
              <div className="plat-table">
                <div className="plat-thead" style={{ gridTemplateColumns: '28px 1.7fr 1.6fr 1.2fr 0.9fr 1fr 40px' }}>
                  <span><button className={`people-check ${allChecked ? 'on' : ''}`} onClick={toggleAll}>{allChecked && <Icon.check size={12}/>}</button></span>
                  <span>Name</span><span>Email</span><span>Roles</span><span>Auth</span><span>Last login</span><span/>
                </div>
                {filtered.map((m, i) => (
                  <div key={i} className="plat-trow" style={{ gridTemplateColumns: '28px 1.7fr 1.6fr 1.2fr 0.9fr 1fr 40px' }}>
                    <span><button className={`people-check ${sel[m.email] ? 'on' : ''}`} onClick={() => setSel(x => ({ ...x, [m.email]: !x[m.email] }))}>{sel[m.email] && <Icon.check size={12}/>}</button></span>
                    <span className="plat-cell-name">
                      <span className="plat-avatar" style={{ background: m.tint, color: 'var(--plat-ink)' }}>{initials(m.name)}</span>
                      <span style={{ minWidth: 0 }}>
                        <b style={{ display: 'block' }}>{m.name}</b>
                        {m.you && <span style={{ fontSize: 11.5, color: 'var(--text-tertiary)' }}>You</span>}
                        {m.owner && <span style={{ fontSize: 11.5, color: 'var(--text-tertiary)' }}>Owner</span>}
                      </span>
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }}>{m.email}</span>
                    <span style={{ fontWeight: 600, color: 'var(--text)' }}>{m.role}{m.extra && <span style={{ display: 'block', fontSize: 11.5, fontWeight: 400, color: 'var(--text-tertiary)' }}>+ {m.extra}</span>}</span>
                    <span style={{ color: '#16A34A', fontSize: 12.5, fontWeight: 600 }}>Two-step</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{m.login}</span>
                    <button className="icon-btn" onClick={() => ping(`Manage ${m.name}`)}><Icon.more size={16}/></button>
                  </div>
                ))}
              </div>
            </>
          ) : nav === 'Basic Info' ? (
            <>
              <div className="set-h">Basic Info</div>
              <div className="set-sub">Workspace preferences and policies.</div>
              <div className="plat-field" style={{ marginBottom: 20, maxWidth: 520 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>Organization name</label>
                <input className="plat-field-input" defaultValue="Twilight City"/>
              </div>
              <div className="plat-card" style={{ padding: '4px 22px', maxWidth: 640 }}>
                {[['directory','Public event directory','Let anyone discover your published events'],
                  ['emails','Registration emails','Send confirmation emails to new registrants'],
                  ['replays','Auto-publish replays','Make recordings public as soon as an event ends'],
                  ['branding','Custom branding','Show your logo and colors on registration pages']].map(([k,t,d], i) => (
                  <div key={k} className="setting-row" style={{ borderTop: i ? '1px solid color-mix(in srgb, var(--border) 60%, transparent)' : 'none' }}>
                    <div className="setting-info"><div className="setting-title">{t}</div><div className="setting-desc">{d}</div></div>
                    <button className={`toggle ${s[k] ? 'on' : ''}`} onClick={() => setS(p => ({ ...p, [k]: !p[k] }))}/>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="plat-empty" style={{ marginTop: 0 }}>
              <div className="plat-empty-ico"><Icon.settings size={26}/></div>
              <div className="plat-empty-title">{nav}</div>
              <div className="plat-empty-text">This section is part of your workspace settings.</div>
            </div>
          )}
        </div>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

/* ---------------- Networking (Speed Networking) ---------------- */
function NetworkingPage() {
  const members = [
    { name: 'Sarah Johnson', company: 'Apple', role: 'Product Manager', loc: 'San Francisco, CA', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80', bio: 'Leading product strategy for developer tools at Apple.' },
    { name: 'Michael Chen', company: 'Microsoft', role: 'CEO', loc: 'New York, NY', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80', bio: 'Building the next generation of collaboration software.' },
    { name: 'Emily Rodriguez', company: 'Google', role: 'Engineering Lead', loc: 'Austin, TX', photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=80', bio: 'Engineering lead building next-gen search.' },
    { name: 'David Park', company: 'Stripe', role: 'Design Director', loc: 'Seattle, WA', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80', bio: 'Design director shaping payments UX for millions.' },
    { name: 'Aisha Patel', company: 'Notion', role: 'Head of Marketing', loc: 'Boston, MA', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80', bio: 'Building community-led growth at Notion.' },
    { name: 'Tom Becker', company: 'Figma', role: 'Staff Engineer', loc: 'Remote', photo: 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=200&q=80', bio: 'Staff engineer on the multiplayer team.' },
    { name: 'Lena Hoff', company: 'Linear', role: 'Founder', loc: 'Berlin, DE', photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80', bio: 'Founder focused on developer productivity.' },
  ];
  const [active, setActive] = usePageState(members[0]);
  return (
    <>
      <PageHead title="Networking" sub="Member directory — live matching runs in Community"
        action={<button className="plat-cta"><Icon.door size={15}/> Visit community</button>}/>

      <div className="home-tip">
        <div className="home-tip-text">
          <div className="home-tip-title">Preview of community networking</div>
          <div className="home-tip-sub">Shuffle, connect, and message members live inside your community space.</div>
        </div>
        <button type="button" className="home-tip-btn">Open community</button>
      </div>

      <div className="net-dir">
        <div className="net-dir-list">
          <div className="home-section-label" style={{ marginBottom: 10 }}>
            <h2>Online now</h2>
            <span className="home-up-date">{members.length} members</span>
          </div>
          {members.map(m => (
            <button key={m.name} type="button" className={`net-dir-row ${active.name === m.name ? 'sel' : ''}`} onClick={() => setActive(m)}>
              <span className="net-dir-av" style={{ backgroundImage: `url('${m.photo}')` }}/>
              <span className="net-dir-meta">
                <span className="net-dir-name">{m.name}</span>
                <span className="net-dir-sub">{m.role} · {m.company}</span>
              </span>
              <span className="net-dir-loc">{m.loc}</span>
            </button>
          ))}
        </div>
        <div className="net-dir-detail">
          <div className="net-dir-detail-av" style={{ backgroundImage: `url('${active.photo}')` }}/>
          <div className="net-dir-detail-name">{active.name}</div>
          <div className="net-dir-detail-role">{active.role} at {active.company}</div>
          <div className="net-dir-detail-bio">{active.bio}</div>
          <button className="plat-cta" style={{ marginTop: 18 }}><Icon.door size={14}/> Visit community to connect</button>
        </div>
      </div>
    </>
  );
}

function SpacesPage({ onEnter }) {
  const spaces = P().spaces;
  const [scope, setScope] = usePageState('last');
  const recent = [
    ...spaces,
    { id: 'james-demo', name: 'James Demo', team: 'Personal', visited: 'Visited 27 days ago', initials: 'JD', accent: '#7C3AED' },
    { id: 'hp-connect', name: 'HP Top Gun Connect', team: 'HP', visited: 'Visited 2 months ago', initials: 'HT', accent: '#0096D6' },
    { id: 'product-demo', name: 'Product Demo', team: 'Demo', visited: 'Visited 3 months ago', initials: 'PD', accent: '#0EA5E9' },
  ].slice(0, 6);

  return (
    <div className="spaces-reference-shell">
      <aside className="spaces-reference-nav">
        <button className={`spaces-reference-link ${scope === 'last' ? 'active' : ''}`} onClick={() => setScope('last')}>
          <Icon.clock size={15}/> Last visited
        </button>
        <button className={`spaces-reference-link ${scope === 'demo' ? 'active' : ''}`} onClick={() => setScope('demo')}>
          <Icon.star size={15}/> Live Demo
        </button>
        <div className="spaces-reference-label">Your teams</div>
        <button className="spaces-reference-link team"><span className="spaces-reference-team-mark pink">M</span> My Team</button>
        <button className="spaces-reference-link team">
          <span className="spaces-reference-team-mark brand"><img src="assets/brands/spatialchat-mark.png" alt=""/></span>
          SpatialChat HQ
        </button>
        <button className="spaces-reference-link new"><Icon.plus size={14}/> New team</button>
      </aside>

      <main className="spaces-reference-main">
        <div className="spaces-reference-head">
          <div>
            <h1>{scope === 'demo' ? 'Live Demo' : 'Last visited'}</h1>
            <p>{scope === 'demo' ? 'Open a demo space and explore the experience.' : 'Jump back into your recent spaces.'}</p>
          </div>
          <button type="button" className="plat-cta"><Icon.plus size={15}/> New space</button>
        </div>
        <div className="spaces-reference-list">
          {(scope === 'demo' ? recent.filter(s => s.id === 'demo' || s.live > 0) : recent).map((s, i) => (
            <button key={`${s.id}-${i}`} type="button" className="spaces-reference-row" onClick={() => onEnter(s)}>
              <span
                className="spaces-reference-avatar"
                style={{
                  background: s.accent || 'var(--plat-ico-bg)',
                  color: s.accent ? '#fff' : 'var(--plat-ink)',
                }}
              >{s.initials || s.name.slice(0, 2)}</span>
              <span className="spaces-reference-info">
                <span className="spaces-reference-name">{s.name}</span>
                <span className="spaces-reference-meta">{s.team ? `In ${String(s.team).replace(/^In\s+/i, '')} · ` : ''}{s.visited || 'Visited recently'}</span>
              </span>
              <span className="spaces-reference-more"><Icon.more size={17}/></span>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}

/* ---------------- SpatialChat Studio ---------------- */
function studioBannerTone(s) { return (s === 'Drip' || s === 'Upcoming') ? 'green' : 'indigo'; }
function studioLessonIco(type) { return type === 'video' ? Icon.video : type === 'live' ? Icon.broadcast : Icon.doc; }

function StudioShareBtn({ onPing, label = 'Share' }) {
  return (
    <button type="button" className="studio-share-btn" onClick={() => onPing?.('Shared to Instagram')}>
      <Icon.instagram size={13}/> {label}
    </button>
  );
}

function StudioCourseTile({ c, onOpen, onPing }) {
  return (
    <div className="plat-event-tile studio-course-tile" onClick={() => onOpen(c.id)}>
      <div
        className={`plat-event-banner ${studioBannerTone(c.status)}`}
        style={c.cover ? { backgroundImage: `url('${c.cover}')` } : undefined}
      >
        <div className="plat-event-banner-shade"/>
        <span className="plat-event-status">{c.status}</span>
        <span className="plat-event-name">{c.title}</span>
      </div>
      <div className="plat-event-body">
        <div className="plat-event-meta"><Icon.clock size={14}/> Updated {c.updated} · {c.access}</div>
        <div className="plat-event-kpis">
          <div><div className="plat-event-kpi-v">{c.lessons}</div><div className="plat-event-kpi-l">Lessons</div></div>
          <div><div className="plat-event-kpi-v">{c.enrolled}</div><div className="plat-event-kpi-l">Enrolled</div></div>
          <div><div className="plat-event-kpi-v">{c.price}</div><div className="plat-event-kpi-l">Price</div></div>
          <div><div className="plat-event-kpi-v">{c.access}</div><div className="plat-event-kpi-l">Access</div></div>
        </div>
        <div className="studio-tile-actions" onClick={ev => ev.stopPropagation()}>
          <StudioShareBtn onPing={onPing} label="Instagram"/>
          <button type="button" className="rec-btn" onClick={() => onOpen(c.id)}>Open</button>
        </div>
      </div>
    </div>
  );
}

function StudioVideoCard({ r, actions, onPing }) {
  return (
    <div className="rec-card studio-video-card">
      <div className="rec-thumb" style={{ backgroundImage: `url('${r.thumb}')` }}>
        <span className="rec-play"><Icon.video size={20}/></span>
        <span className="rec-q">{r.q}</span>
        <span className="rec-dur">{r.dur}</span>
        <span className="rec-live-tag">{r.source}</span>
      </div>
      <div className="rec-body">
        <div className="rec-name">{r.name}</div>
        <div className="rec-meta">{r.speaker} · {r.date} · {r.views} views</div>
        <div className="rec-actions studio-video-actions">
          <StudioShareBtn onPing={onPing}/>
          {actions && (
            <>
              <button className="rec-btn" onClick={() => onPing('Editing…')}><Icon.pencil size={13}/> Edit</button>
              <button className="rec-btn" onClick={() => onPing('Clip created')}><Icon.video size={13}/> Clip</button>
              <button className="rec-btn primary" onClick={() => onPing(r.published ? 'Opening…' : 'Published')}>{r.published ? 'View' : 'Publish'}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function LegacyStudioPage({ onToast }) {
  const data = P().studio;
  const [tab, setTab] = usePageState('overview');
  const [courseId, setCourseId] = usePageState(null);
  const [search, setSearch] = usePageState('');
  const ping = (m) => onToast && onToast(m);

  const course = data.courses.find(c => c.id === courseId);
  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'videos', label: `Content library ${data.videos.length}` },
    { id: 'courses', label: `Projects ${data.courses.length}` },
    { id: 'posts', label: `Social & blog ${data.posts.length}` },
    { id: 'live', label: 'Campaigns' },
  ];

  if (course) {
    return (
      <>
        <div className="plat-crumb-bar">
          <div className="plat-crumb">
            <button type="button" className="plat-crumb-link" onClick={() => setCourseId(null)}>SpatialChat Studio</button>
            <Icon.caretRight size={12}/>
            <b>{course.title}</b>
          </div>
          <div className="plat-page-actions">
            <StudioShareBtn onPing={ping} label="Share on Instagram"/>
            <button className="plat-cta ghost" onClick={() => ping('Preview opened')}><Icon.door size={14}/> Preview</button>
            <button className="plat-cta" onClick={() => ping(course.status === 'Published' ? 'Already published' : 'Published')}>
              <Icon.check size={14}/> {course.status === 'Published' ? 'Published' : 'Publish'}
            </button>
          </div>
        </div>

        <div
          className={`plat-reg-hero studio-course-hero ${studioBannerTone(course.status) === 'green' ? 'green' : ''}`}
          style={course.cover ? { backgroundImage: `url('${course.cover}')`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
        >
          <div className="studio-hero-shade"/>
          <span className="plat-reg-hero-tag">{course.status}</span>
          <div className="plat-reg-hero-title">{course.title}</div>
          <div className="plat-reg-hero-meta">
            <span>{course.lessons} lessons</span>
            <span>{course.enrolled} enrolled</span>
            <span>{course.access}</span>
            <span>{course.price}</span>
          </div>
        </div>
        <p className="plat-page-sub studio-course-desc">{course.desc}</p>

        <div className="studio-detail-actions">
          <label className="ev-toggle-row studio-drip-row">
            <span>
              <div className="ev-label">Drip content</div>
              <div className="ev-help">Unlock lessons on a schedule after enrollment</div>
            </span>
            <button type="button" className={`ev-toggle ${course.status === 'Drip' ? 'on' : ''}`} onClick={() => ping('Drip settings saved')} aria-pressed={course.status === 'Drip'}>
              <span className="ev-toggle-knob"/>
            </button>
          </label>
          <button className="plat-cta ghost" onClick={() => ping('Lesson added')}><Icon.plus size={14}/> Add lesson</button>
        </div>

        {course.modules.map((mod, mi) => (
          <div key={mi} className="plat-card studio-module-card">
            <div className="studio-module-title">
              <span className="plat-card-title">{mod.name}</span>
              <span className="plat-card-sub">{mod.lessons.length} lessons</span>
            </div>
            {mod.lessons.map((les) => {
              const Ic = studioLessonIco(les.type);
              return (
                <div key={les.id} className="studio-lesson-row">
                  <span className="plat-mini-ico"><Ic size={15}/></span>
                  <div className="studio-lesson-body">
                    <div className="studio-lesson-title">{les.title}</div>
                    <div className="studio-lesson-meta">{les.type} · {les.dur}</div>
                  </div>
                  <span className={`plat-tag ${les.status === 'Published' ? 'explorer' : 'ended'}`}>{les.status}</span>
                  <button className="rec-btn" onClick={() => ping('Editing lesson')}><Icon.pencil size={13}/> Edit</button>
                </div>
              );
            })}
          </div>
        ))}
      </>
    );
  }

  const filteredCourses = data.courses.filter(c =>
    !search || c.title.toLowerCase().includes(search.toLowerCase())
  );
  const clipStrip = [
    { label: 'Turn webinars', tone: 'teal', photo: './assets/jake-thompson.jpg' },
    { label: 'Into clips', tone: 'navy', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80' },
    { label: 'Ready to share', tone: 'coral', photo: './assets/chris-meeting-attendee.jpg' },
    { label: 'Without effort', tone: 'forest', photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80' },
    { label: 'Using Studio', tone: 'ink', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80' },
  ];
  const hubCards = [
    { n: '01', title: 'Strategies for 24/7 engagement', tone: 'violet' },
    { n: '02', title: 'Getting started with event AI', tone: 'peach' },
    { n: '03', title: 'Turn recordings into campaigns', tone: 'lime' },
    { n: '04', title: 'Sponsor storytelling that converts', tone: 'amber' },
  ];
  const streamDests = [
    { name: 'SpatialChat', color: '#0E5F6B' },
    { name: 'YouTube', color: '#FF0000' },
    { name: 'LinkedIn', color: '#0A66C2' },
    { name: 'Facebook', color: '#1877F2' },
    { name: 'X', color: '#111111' },
  ];

  return (
    <>
      <PageHead title="SpatialChat Studio" sub="Produce, brand, and repurpose every live moment from one place"
        action={<div className="plat-page-actions">
          <button className="plat-cta ghost" onClick={() => ping('Upload started')}><Icon.upload size={15}/> Upload video</button>
          <button className="plat-cta" onClick={() => ping('Opening clip studio')}>Generate clips</button>
        </div>}/>

      <div className="people-scope studio-tabs">
        {tabs.map(t => (
          <button key={t.id} className={`people-scope-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <section className="studio-ai-hero">
            <div className="studio-ai-copy">
              <span className="studio-ai-badge">Content Studio</span>
              <h2>Turn your webinar into weeks of clips</h2>
              <p>SpatialChat AI finds the moments worth sharing in your event replays, then builds channel-ready shorts your team can publish in minutes.</p>
              <div className="studio-ai-cta">
                <button className="studio-ai-primary" onClick={() => ping('Generating clips from Thinkies keynote…')}>
                  Generate clips
                </button>
                <button className="studio-ai-secondary" onClick={() => setTab('videos')}>Browse recordings</button>
              </div>
            </div>

            <div className="studio-ai-product">
              <div className="studio-replay">
                <div className="studio-replay-stage" style={{ backgroundImage: `linear-gradient(180deg,rgba(8,12,18,.15),rgba(8,12,18,.78)), url('${data.videos[2]?.thumb || data.videos[0]?.thumb}')` }}>
                  <span className="studio-replay-tag">Webinar replay</span>
                  <span className="studio-replay-time">1:36:23</span>
                  <div className="studio-replay-hosts">
                    <span style={{ backgroundImage: `url('./assets/jake-thompson.jpg')` }}/>
                    <span style={{ backgroundImage: `url('./assets/chris-meeting-attendee.jpg')` }}/>
                  </div>
                  <div className="studio-replay-bar">
                    <span>We found 10 moments worth sharing…</span>
                    <button type="button" onClick={() => ping('Generating 10 clips…')}>Generate clips</button>
                  </div>
                </div>
                <div className="studio-clip-rail">
                  {clipStrip.map((c, i) => (
                    <button key={c.label} type="button" className={`studio-clip-card tone-${c.tone}`} onClick={() => ping(`Opening clip ${i + 1}`)}>
                      <span className="studio-clip-photo" style={{ backgroundImage: `url('${c.photo}')` }}/>
                      <span className="studio-clip-play"><Icon.video size={11}/></span>
                      <span className="studio-clip-label">{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="studio-workspace">
            <div className="studio-workspace-stage">
              <div className="studio-stage-tabs">
                <button type="button" className="active">Stage</button>
                <button type="button" onClick={() => ping('Backstage opened')}>Backstage</button>
              </div>
              <div className="studio-stage-canvas">
                <div className="studio-stage-banner">Welcome to our livestream</div>
                <div className="studio-stage-grid">
                  <div className="studio-stage-main" style={{ backgroundImage: `url('./assets/jake-thompson.jpg')` }}>
                    <span>Jake Thompson · Host</span>
                  </div>
                  <div className="studio-stage-side">
                    <div style={{ backgroundImage: `url('https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&q=80')`, backgroundPosition: 'center 22%' }}>
                      <span>Emily Parker</span>
                    </div>
                    <div style={{ backgroundImage: `url('./assets/chris-meeting-attendee.jpg')`, backgroundPosition: 'center center' }}>
                      <span>Chris Walker</span>
                    </div>
                  </div>
                </div>
                <div className="studio-stage-dock">
                  <button type="button" title="Mic"><Icon.mic size={15}/></button>
                  <button type="button" title="Camera"><Icon.cam size={15}/></button>
                  <button type="button" title="Share screen"><Icon.screenShare size={15}/></button>
                </div>
              </div>
            </div>

            <aside className="studio-brand-panel">
              <div className="studio-brand-panel-head">
                <span><Icon.customize size={14}/> Branding</span>
                <button type="button" onClick={() => ping('Brand settings saved')}>Save</button>
              </div>

              <div className="studio-brand-block">
                <label>Brand color</label>
                <div className="studio-color-row">
                  <span className="studio-color-swatch" style={{ background: '#0E5F6B' }}/>
                  <code>#0E5F6B</code>
                  <button type="button" onClick={() => ping('Color picker opened')}>Edit</button>
                </div>
              </div>

              <div className="studio-brand-block">
                <label>Logo</label>
                <div className="studio-logo-row">
                  <img src="assets/brands/spatialchat-wordmark.png" alt="SpatialChat"/>
                  <button type="button" onClick={() => ping('Upload logo')}><Icon.upload size={12}/> Replace</button>
                </div>
              </div>

              <div className="studio-brand-block">
                <label>Theme</label>
                <div className="studio-theme-row">
                  {['Sharp', 'Basic', 'Playful', 'Modern'].map((t, i) => (
                    <button key={t} type="button" className={i === 1 ? 'sel' : ''} onClick={() => ping(`${t} theme applied`)}>{t}</button>
                  ))}
                </div>
              </div>

              <div className="studio-brand-block">
                <label>Background</label>
                <div className="studio-bg-row">
                  {[
                    'linear-gradient(145deg,#0F7885,#072D37)',
                    'linear-gradient(145deg,#18233A,#070A11)',
                    'linear-gradient(145deg,#7C3AED,#25104E)',
                    'linear-gradient(135deg,#EA580C,#5B174B)',
                    'linear-gradient(145deg,#35715B,#0C241D)',
                    'linear-gradient(145deg,#343840,#0C0E12)',
                  ].map((bg, i) => (
                    <button key={i} type="button" className={i === 0 ? 'sel' : ''} style={{ background: bg }} onClick={() => ping('Background updated')} aria-label={`Background ${i + 1}`}/>
                  ))}
                </div>
              </div>

              <div className="studio-stream-to">
                <div className="studio-stream-to-head">
                  <span>Stream to</span>
                  <em>LIVE</em>
                </div>
                <div className="studio-stream-dests">
                  {streamDests.map(d => (
                    <button key={d.name} type="button" title={d.name} style={{ '--d': d.color }} onClick={() => ping(`Connected ${d.name}`)}>
                      <i style={{ background: d.color }}/>
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </section>

          <section className="studio-hub">
            <div className="studio-hub-copy">
              <span>Video hubs</span>
              <h3>Engage, nurture, and convert your audience</h3>
              <p>Give every recording a polished home — then turn it into clips, posts, and campaigns without leaving SpatialChat.</p>
            </div>
            <div className="studio-hub-cards">
              {hubCards.map(c => (
                <button key={c.n} type="button" className={`studio-hub-card tone-${c.tone}`} onClick={() => ping(`Opening ${c.title}`)}>
                  <b>{c.n}</b>
                  <strong>{c.title}</strong>
                  <span className="studio-hub-play"><Icon.video size={14}/></span>
                </button>
              ))}
            </div>
          </section>

          <div className="home-section-label">
            <h2>Ready to publish</h2>
            <button type="button" className="home-section-link" onClick={() => setTab('videos')}>All videos</button>
          </div>
          <div className="rec-grid">
            {data.videos.filter(v => v.published).slice(0, 4).map((r, i) => <StudioVideoCard key={i} r={r} onPing={ping}/>)}
          </div>
        </>
      )}

      {tab === 'courses' && (
        <>
          <div className="plat-toolbar">
            <div className="plat-search">
              <span className="plat-search-ico"><Icon.search size={16}/></span>
              <input placeholder="Search courses…" value={search} onChange={e => setSearch(e.target.value)}/>
            </div>
            <PlatFilter label="Status" options={['Published', 'Draft', 'Drip']}/>
            <PlatFilter label="Access" options={['Free', 'Members', 'Paid']}/>
          </div>
          <div className="plat-events-grid">
            {filteredCourses.map(c => <StudioCourseTile key={c.id} c={c} onOpen={setCourseId} onPing={ping}/>)}
          </div>
        </>
      )}

      {tab === 'videos' && (
        <>
          <div className="plat-toolbar">
            <div className="plat-search">
              <span className="plat-search-ico"><Icon.search size={16}/></span>
              <input placeholder="Search videos…"/>
            </div>
            <PlatFilter label="Source" options={['Uploaded', 'From recording', 'Clip']}/>
            <PlatFilter label="Status" options={['Published', 'Draft']}/>
          </div>
          <div className="rec-grid">
            {data.videos.map((r, i) => <StudioVideoCard key={i} r={r} actions onPing={ping}/>)}
          </div>
        </>
      )}

      {tab === 'posts' && (
        <div className="studio-post-list">
          <div className="studio-compose">
            <div className="studio-compose-ava">AS</div>
            <div className="studio-compose-body">
              <div className="studio-compose-placeholder">Share an update with your members…</div>
              <div className="studio-compose-actions">
                <button type="button" className="rec-btn" onClick={() => ping('Post drafted')}><Icon.plus size={13}/> New post</button>
                <StudioShareBtn onPing={ping} label="Post to Instagram"/>
              </div>
            </div>
          </div>
          {data.posts.map((p, i) => (
            <div key={i} className="plat-card studio-post-card">
              <div className="studio-post-top">
                <span className={`plat-tag ${p.status === 'Published' ? 'explorer' : 'ended'}`}>{p.status}</span>
                <span className="studio-post-when">{p.when}</span>
              </div>
              <div className="plat-card-title">{p.title}</div>
              <div className="plat-card-sub">{p.excerpt}</div>
              <div className="studio-post-meta">
                <span>{p.author}</span><span>·</span><span>{p.space}</span><span>·</span><span>{p.comments} comments</span>
              </div>
              <div className="rec-actions studio-post-actions">
                <StudioShareBtn onPing={ping}/>
                <button className="rec-btn" onClick={() => ping('Editing post')}><Icon.pencil size={13}/> Edit</button>
                <button className="rec-btn primary" onClick={() => ping(p.status === 'Published' ? 'Opened' : 'Published')}>{p.status === 'Published' ? 'View' : 'Publish'}</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'live' && (
        <>
          <div className="plat-page-actions studio-live-actions">
            <button className="plat-cta ghost" onClick={() => ping('Scheduled')}><Icon.calendar size={14}/> Schedule</button>
            <button className="plat-cta" onClick={() => ping('Going live…')}><Icon.broadcast size={14}/> Go live</button>
          </div>
          <div className="plat-events-grid">
            {data.live.map((s, i) => {
              const linked = data.courses.find(c => c.title === s.linked);
              return (
              <div key={i} className="plat-event-tile">
                <div
                  className={`plat-event-banner ${studioBannerTone(s.status)}`}
                  style={linked?.cover ? { backgroundImage: `url('${linked.cover}')` } : undefined}
                >
                  <div className="plat-event-banner-shade"/>
                  <span className="plat-event-status">{s.status}</span>
                  <span className="plat-event-name">{s.title}</span>
                </div>
                <div className="plat-event-body">
                  <div className="plat-event-meta"><Icon.calendar size={14}/> {s.when}</div>
                  <div className="plat-event-kpis">
                    <div><div className="plat-event-kpi-v">{s.host.split(' ')[0]}</div><div className="plat-event-kpi-l">Host</div></div>
                    <div><div className="plat-event-kpi-v">{s.viewers}</div><div className="plat-event-kpi-l">Viewers</div></div>
                    <div className="plat-event-kpi-span2">
                      <div className="plat-event-kpi-v studio-kpi-course">{s.linked}</div>
                      <div className="plat-event-kpi-l">Course</div>
                    </div>
                  </div>
                  <div className="rec-actions studio-live-row-actions">
                    <StudioShareBtn onPing={ping}/>
                    {s.status === 'Upcoming'
                      ? <button className="rec-btn primary" onClick={() => ping('Going live…')}><Icon.broadcast size={13}/> Go live</button>
                      : <button className="rec-btn" onClick={() => ping('Opening replay')}><Icon.video size={13}/> Replay</button>}
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}

function StudioPage({ onToast, initialView = 'recordings' }) {
  const SocialMark = ({ network }) => <img className="content-studio-social-mark" src={`assets/brands/${network === 'linkedin' ? 'linkedin-official.png' : 'instagram-official.svg'}`} alt={`${network === 'linkedin' ? 'LinkedIn' : 'Instagram'} official logo`}/>;
  const data = P().studio;
  const [view, setView] = usePageState(initialView);
  const [returnView, setReturnView] = usePageState(initialView);
  const [ratio, setRatio] = usePageState('9:16');
  const [selectedClip, setSelectedClip] = usePageState(0);
  const [socialChannel, setSocialChannel] = usePageState('LinkedIn');
  const [inspectorTab, setInspectorTab] = usePageState('Template');
  const [selectedLayout, setSelectedLayout] = usePageState(0);
  const [objective, setObjective] = usePageState('Awareness');
  const [blogSource, setBlogSource] = usePageState(0);
  const [blogLength, setBlogLength] = usePageState('Standard');
  const [blogDraft, setBlogDraft] = usePageState(0);
  const [playhead, setPlayhead] = usePageState(0);
  const [isPlaying, setIsPlaying] = usePageState(false);
  const [previewOpen, setPreviewOpen] = usePageState(false);
  const [uploadingTo, setUploadingTo] = usePageState('');
  const [socialVariant, setSocialVariant] = usePageState(0);
  const [brandColor, setBrandColor] = usePageState('Accenture purple');
  const [safeZones, setSafeZones] = usePageState(true);
  const [captionStyle, setCaptionStyle] = usePageState('Impact');
  const [headlineText, setHeadlineText] = usePageState('The leadership behavior distributed teams remember');
  const [speakerText, setSpeakerText] = usePageState('Ethan Carter · SpatialChat');
  const [logoVisible, setLogoVisible] = usePageState(true);
  const [textAlign, setTextAlign] = usePageState('left');
  const [brandAccent, setBrandAccent] = usePageState('#A100FF');
  const [findingMoments, setFindingMoments] = usePageState(false);
  const [studioModal, setStudioModal] = usePageState(null);
  const [activeRecording, setActiveRecording] = usePageState(null);
  const studioVideoRef = usePageRef(null);
  const studioUploadRef = usePageRef(null);
  const ping = (m) => onToast && onToast(m);
  const [clips, setClips] = usePageState([
    { title: 'Presence is the new leadership advantage', hook: 'The leadership behavior distributed teams remember', dur: '0:34', image: './assets/recording-accenture-speaker-v3.png', video: './assets/videos/filmed/presenter-speaking.mp4', logo: 'assets/brands/accenture-white.svg', speaker: 'Ethan Carter · SpatialChat', event: 'Accenture Leadership Summit' },
    { title: 'Trust begins before the pitch', hook: 'A practical trust-building move for every marketing team', dur: '0:28', image: './assets/recording-stanford-panel.png', video: './assets/videos/filmed/video-call.mp4', logo: 'assets/brands/stanford-white.svg', speaker: 'Dr. Priya Nair · Stanford', event: 'Stanford Innovation Forum' },
    { title: 'The moment an audience becomes a community', hook: 'How participation transformed a virtual room', dur: '0:41', image: './assets/recording-sony-speaker-v3.png', video: './assets/videos/filmed/remote-conversation.mp4', logo: 'assets/brands/sony-white.svg', speaker: 'Maya Chen · Sony', event: 'Sony Storytelling Keynote' },
    { title: 'Measure attention—not attendance', hook: 'The metric that makes event follow-up smarter', dur: '0:37', image: './assets/recording-hp-speaker-v3.png', video: './assets/videos/filmed/senior-audience.mp4', logo: 'assets/brands/hp-white.svg', speaker: 'Jordan Lee · HP', event: 'HP Product Forum' },
    { title: 'The question that changed the room', hook: 'One audience prompt created a stronger conversation', dur: '0:32', image: './assets/videos/frames/clip-0-04.jpg', video: './assets/videos/filmed/remote-audience.mp4', logo: 'assets/brands/accenture-white.svg', speaker: 'Nadia Shah · Accenture', event: 'Accenture Leadership Summit' },
    { title: 'Design participation before content', hook: 'Why the invitation matters as much as the agenda', dur: '0:45', image: './assets/videos/frames/clip-2-08.jpg', video: './assets/videos/filmed/video-call.mp4', logo: 'assets/brands/stanford-white.svg', speaker: 'Prof. Lena Ortiz · Stanford', event: 'Stanford Innovation Forum' },
    { title: 'A story people can step inside', hook: 'Building memorable virtual brand experiences', dur: '0:39', image: './assets/recording-sony-stage-v2.png', video: './assets/videos/filmed/remote-conversation.mp4', logo: 'assets/brands/sony-white.svg', speaker: 'Kenji Mori · Sony', event: 'Sony Future of Media' },
    { title: 'Prototype with the audience in the room', hook: 'Customer signals that improve product decisions', dur: '0:43', image: './assets/recording-hp-workshop.png', video: './assets/videos/filmed/senior-audience.mp4', logo: 'assets/brands/hp-white.svg', speaker: 'Alicia Gomez · HP', event: 'HP Product Design Workshop' },
  ]);
  const findMoreMoments = () => {
    if (findingMoments) return;
    if (clips.length > 4) { ping('All standout moments are already in your clip list'); return; }
    setFindingMoments(true);
    ping('Scanning the transcript for standout moments…');
    window.setTimeout(() => {
      setClips(current => current.concat([
        { title: 'Participation is a design decision', hook: 'Three ways to invite more voices into every virtual room', dur: '0:31', image: './assets/videos/frames/clip-4-06.jpg', video: './assets/videos/filmed/remote-audience.mp4', logo: 'assets/brands/sony-white.svg', speaker: 'Maya Chen · Sony', event: 'Sony Future of Media' },
        { title: 'Make every contribution visible', hook: 'The small facilitation cue that changes team energy', dur: '0:26', image: './assets/videos/frames/clip-3-06.jpg', video: './assets/videos/filmed/video-call.mp4', logo: 'assets/brands/stanford-white.svg', speaker: 'Dr. Priya Nair · Stanford', event: 'Stanford Innovation Forum' },
      ]));
      setFindingMoments(false);
      ping('2 new moments added to your clip list');
    }, 850);
  };
  const recordings = [
    { name: 'Accenture Leadership Summit — Reinventing Work', coverTitle: 'REINVENTING WORK FOR THE AI ERA', speaker: 'Ethan Carter', dur: '48:12', date: 'May 20', views: '3,204', q: '4K', thumb: './assets/recording-accenture-virtual-v4.png', video: './assets/videos/filmed/studio-filmed-showreel.mp4', brand: 'Accenture', brandLogo: './assets/brands/accenture-white.svg', metrics: [['800','Attendees'],['36m','Avg. watch'],['88','New leads']] },
    { name: 'Stanford Innovation Forum — Designing for Presence', coverTitle: 'DESIGNING THE FUTURE OF PRESENCE', speaker: 'Dr. Priya Nair', dur: '1:12:40', date: 'May 20', views: '1,486', q: '1080p', thumb: './assets/recording-stanford-virtual-v4.png', video: './assets/videos/filmed/woman-presenter.mp4', brand: 'Stanford', brandLogo: './assets/brands/stanford-white.svg', metrics: [['642','Attendees'],['42m','Avg. watch'],['74','New leads']] },
    { name: 'Sony Future of Media Keynote', coverTitle: 'THE NEXT ERA OF IMMERSIVE MEDIA', speaker: 'Maya Chen', dur: '34:08', date: 'Apr 17', views: '892', q: '1080p', thumb: './assets/recording-sony-virtual-v4.png', video: './assets/videos/filmed/studio-virtual-showreel.mp4', brand: 'Sony', brandLogo: './assets/brands/sony-white.svg', metrics: [['1.2K','Attendees'],['31m','Avg. watch'],['126','New leads']] },
    { name: 'HP Product Design Workshop', coverTitle: 'DESIGNING PRODUCTS PEOPLE LOVE', speaker: 'Jordan Lee', dur: '52:31', date: 'Apr 17', views: '1,140', q: '1080p', thumb: './assets/recording-hp-virtual-v4.png', video: './assets/videos/filmed/senior-audience.mp4', brand: 'HP', brandLogo: './assets/brands/hp-white.svg', metrics: [['916','Attendees'],['39m','Avg. watch'],['103','New leads']] },
    { name: 'SpatialChat Customer Experience Forum', coverTitle: 'BUILDING VIRTUAL EXPERIENCES PEOPLE REMEMBER', speaker: 'Elena Torres', dur: '46:18', date: 'Mar 28', views: '1,728', q: '4K', thumb: './assets/recording-accenture-stage-v2.png', video: './assets/videos/filmed/presenter-speaking.mp4', brand: 'SpatialChat', brandLogo: './assets/brands/spatialchat-wordmark-white.png', metrics: [['1.4K','Attendees'],['38m','Avg. watch'],['142','New leads']] },
    { name: 'Stanford Digital Leadership Roundtable', coverTitle: 'LEADING WITH CLARITY IN A DISTRIBUTED WORLD', speaker: 'Professor Daniel Kim', dur: '41:05', date: 'Mar 14', views: '1,052', q: '1080p', thumb: './assets/recording-stanford-panel.png', video: './assets/videos/filmed/video-call.mp4', brand: 'Stanford', brandLogo: './assets/brands/stanford-white.svg', metrics: [['784','Attendees'],['34m','Avg. watch'],['91','New leads']] },
  ];
  const blogDrafts = [
    { title: 'The human advantage: leading teams through the AI era', tag: 'Executive insight', time: '18:42–20:16', deck: 'Technology can connect a distributed team. Only leadership can make people feel invited to contribute. Here is what the strongest teams do differently.' },
    { title: 'Presence—not proximity—is the new team advantage', tag: 'LinkedIn article', time: '24:08–26:31', deck: 'Distributed teams perform at their best when leaders design participation with the same care they give strategy.' },
    { title: 'Five ways to make virtual participation feel natural', tag: 'Practical guide', time: '31:15–35:02', deck: 'The most effective virtual experiences remove friction, create visible invitations and reward contribution in the moment.' },
    { title: 'What event engagement reveals about modern leadership', tag: 'Research story', time: '38:44–41:20', deck: 'Attention, contribution and return visits reveal more about leadership impact than attendance alone.' },
  ];
  // Studio library (recordings + clips) is the source for playlist items; StudioPage owns playlist state so the nav count stays live.
  const playlistLibrary = recordings.map((r, i) => ({ libId: `rec-${i}`, kind: 'recording', title: r.name, dur: r.dur, meta: r.speaker, thumb: r.thumb, src: r.video }))
    .concat(clips.map((c, i) => ({ libId: `clip-${i}`, kind: 'clip', title: c.title, dur: c.dur, meta: c.event, thumb: c.image, src: c.video })));
  const [playlists, setPlaylists] = window.useStudioPlaylists();
  const [podcastSeries, setPodcastSeries] = usePageState(() => window.seedStudioPodcasts());
  const nav = [
    { id: 'recordings', label: 'Recordings', meta: `${recordings.length} source videos`, count: recordings.length, icon: Icon.recording },
    { id: 'clips', label: 'Clips', meta: '38 ready', count: 38, icon: Icon.video },
    { id: 'social', label: 'Social', meta: '12 channel drafts', count: 12, icon: Icon.send },
    { id: 'blogs', label: 'Blog', meta: '6 posts', count: 6, icon: Icon.doc },
    { id: 'playlists', label: 'Video playlists', meta: `${playlists.length} playlist${playlists.length === 1 ? '' : 's'}`, count: playlists.length || null, icon: Icon.layers },
    { id: 'podcasts', label: 'Podcast series', meta: `${podcastSeries.length} series`, count: podcastSeries.length || null, icon: Icon.mic },
    { id: 'brand', label: 'Settings', meta: 'Accenture active', icon: Icon.customize },
  ];
  const handleStudioAction = (event) => {
    const control = event.target.closest('button,a');
    if (!control || control.disabled) return;
    if (control.closest('[data-studio-quiet]')) return; // sections that send their own toasts
    const label = control.getAttribute('aria-label') || control.innerText?.replace(/\s+/g,' ').trim();
    if (label) ping(`${label.split('·')[0].trim()} — ready`);
  };

  const openEditor = (index = 0, origin = view) => { const clip=clips[index % clips.length]; setReturnView(origin); setSelectedClip(index % clips.length); setHeadlineText(clip.hook); setSpeakerText(clip.speaker); setPlayhead(0); setIsPlaying(false); setView('editor'); ping('Studio editor opened'); };
  usePageEffect(() => {
    const video = studioVideoRef.current;
    if (!video) return;
    if (isPlaying) video.play().catch(() => setIsPlaying(false));
    else video.pause();
  }, [isPlaying, selectedClip]);
  const seekStudioVideo = (value) => {
    const next = Math.max(0, Math.min(100, value));
    setPlayhead(next);
    const video = studioVideoRef.current;
    if (video && Number.isFinite(video.duration)) video.currentTime = (next / 100) * video.duration;
  };

  if (view === 'editor') {
    const active = clips[selectedClip];
    return (
      <div className="content-studio-editor" onClickCapture={handleStudioAction}>
        {previewOpen && <div className="content-studio-preview-overlay" onMouseDown={event=>{if(event.target===event.currentTarget)setPreviewOpen(false)}}>
          <div className="content-studio-preview-modal">
            <header><div><span>CAMPAIGN PREVIEW</span><b>{active.title}</b></div><button aria-label="Close preview" onClick={()=>setPreviewOpen(false)}>×</button></header>
            <div className={`content-studio-preview-stage ratio-${ratio.replace(':','-')} align-${textAlign}`}>
              <div className="content-studio-preview-media">
                <video src={active.video} poster={active.image} controls autoPlay playsInline/>
                {logoVisible && <img src={active.logo} alt="Event brand"/>}
                <strong>{headlineText}</strong>
                <small>{speakerText}</small>
              </div>
            </div>
            <div className="content-studio-preview-publish">
              <div><b>Ready to publish</b><span>Choose a channel for this finished edit.</span></div>
              <button className="linkedin" onClick={()=>{setUploadingTo('linkedin');setTimeout(()=>{setUploadingTo('');ping('LinkedIn video uploaded')},1800)}}><strong><SocialMark network="linkedin"/></strong><span>Post to LinkedIn</span></button>
              <button className="instagram" onClick={()=>{setUploadingTo('instagram');setTimeout(()=>{setUploadingTo('');ping('Instagram Story uploaded')},1800)}}><strong><SocialMark network="instagram"/></strong><span>Post to Instagram</span></button>
            </div>
            {uploadingTo && <div className={`content-studio-upload-flow ${uploadingTo}`}>
              <div className="content-studio-upload-native">
                <header><img src="assets/brands/accenture.svg"/><span><b>Accenture</b><small>{uploadingTo==='linkedin'?'Sponsored video post':'Your story · now'}</small></span><strong><SocialMark network={uploadingTo}/></strong></header>
                <video src={uploadingTo==='instagram'?'./assets/videos/filmed/instagram-presenter.mp4':'./assets/videos/filmed/linkedin-square.mp4'} muted loop autoPlay playsInline/>
                <p>{uploadingTo==='linkedin'?'Presence—not proximity—is becoming the advantage distributed teams cannot automate.':'WHY PRESENCE CHANGES HOW TEAMS CONNECT'}</p>
                <footer>{uploadingTo==='linkedin'?'♡ Like　◯ Comment　↻ Repost':'Send message　♡'}</footer>
              </div>
              <div className="content-studio-upload-status"><Icon.upload size={16}/><b>Uploading to {uploadingTo==='linkedin'?'LinkedIn':'Instagram'}</b><span><i/></span><small>Applying captions, brand and tracking</small></div>
              <div className="content-studio-reaction-burst"><i>♥</i><i>👍</i><i>👏</i><i>♥</i><i>🔥</i></div>
            </div>}
          </div>
        </div>}
        <div className="content-studio-editor-top">
          <button className="content-studio-back" onClick={() => { setIsPlaying(false); setView(returnView || 'recordings'); }}><Icon.caretLeft size={15}/> Studio</button>
          <div className="content-studio-editor-title">
            <b>Accenture Leadership Summit</b><span>Saved just now</span>
          </div>
          <div className="content-studio-editor-actions">
            <button className="plat-cta ghost" onClick={() => setPreviewOpen(true)}>Preview</button>
            <a className="plat-cta" href={active.video} download={`${active.title.replaceAll(' ','-').toLowerCase()}.mp4`} onClick={() => ping('HD export started')}><Icon.upload size={14}/> Export</a>
          </div>
        </div>

        <div className="content-studio-editor-grid">
          <aside className="content-studio-rail">
            <div className="content-studio-rail-head"><b>Clips</b><span>{clips.length}</span></div>
            <div className="content-studio-clip-list">
              {clips.map((c, i) => (
                <button key={c.title} className={`content-studio-clip-row ${selectedClip === i ? 'active' : ''}`} onClick={() => { setSelectedClip(i); setHeadlineText(c.hook); setSpeakerText(c.speaker); setPlayhead(0); setIsPlaying(false); }}>
                  <span className="content-studio-clip-thumb" style={{ backgroundImage: `url('${c.image}')` }}/>
                  <span><b>{c.title}</b><small>{c.dur} · Edited clip</small></span>
                </button>
              ))}
              <button className={`content-studio-generate-more ${findingMoments?'is-finding':''}`} disabled={findingMoments} onClick={findMoreMoments}>
                {findingMoments ? 'Finding moments…' : clips.length > 4 ? 'Moments added' : 'Find more moments'}
              </button>
            </div>
          </aside>

          <main className="content-studio-canvas-wrap">
            <div className="content-studio-canvas-toolbar">
              <div>{['16:9','1:1','9:16'].map(r => <button key={r} className={ratio === r ? 'active' : ''} onClick={() => setRatio(r)}>{r}</button>)}</div>
              <span>{ratio === '16:9' ? '1920 × 1080' : ratio === '1:1' ? '1080 × 1080' : '1080 × 1920'}</span>
            </div>
            <div className={`content-studio-video-canvas ratio-${ratio.replace(':','-')}`}>
              <div className={`content-studio-video-frame layout-${selectedLayout} caption-${captionStyle.toLowerCase()} align-${textAlign} ${safeZones?'show-safe-zones':''}`} style={{ backgroundImage: `linear-gradient(180deg,transparent 38%,rgba(5,8,20,.82)),url('${active.image}')`, '--studio-brand-accent':brandAccent }}>
                <video ref={studioVideoRef} src={active.video} poster={active.image} muted playsInline preload="metadata" onTimeUpdate={event=>{const video=event.currentTarget;if(video.duration)setPlayhead((video.currentTime/video.duration)*100)}} onEnded={()=>setIsPlaying(false)}/>
                {logoVisible && <img src={active.logo} alt="Event brand"/>}
                {safeZones && <div className="content-studio-safe-guides" aria-hidden="true"/>}
                <div className="content-studio-caption">{headlineText}</div>
                <div className="content-studio-speaker">{speakerText}</div>
              </div>
            </div>
            <div className="content-studio-transport">
              <button aria-label="Previous frame" onClick={()=>seekStudioVideo(playhead-10)}><Icon.caretLeft size={14}/></button>
              <button aria-label={isPlaying?'Pause clip':'Play clip'} className={`play ${isPlaying?'is-playing':''}`} onClick={()=>setIsPlaying(value=>!value)}>{isPlaying?<b>Ⅱ</b>:<Icon.video size={15}/>}</button>
              <button aria-label="Next frame" onClick={()=>seekStudioVideo(playhead+10)}><Icon.caretRight size={14}/></button>
              <span>00:{String(Math.round((playhead/100)*Number(active.dur.split(':')[1]))).padStart(2,'0')} / {active.dur}</span>
            </div>
            <div className="content-studio-timeline">
              <div className="content-studio-frame-strip">
                {Array.from({length:10},(_,i)=><button key={i} aria-label={`Jump to frame ${i+1}`} className={Math.abs(playhead-(i*11.1))<6?'active':''} onClick={()=>{seekStudioVideo(i*11.1);setIsPlaying(false)}} style={{backgroundImage:`url('./assets/videos/frames/clip-${selectedClip}-${String(i+1).padStart(2,'0')}.jpg')`}}><span>{String(i*3).padStart(2,'0')}s</span></button>)}
              </div>
              <div className="content-studio-wave"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div>
              <div className="content-studio-transcript-track">
                {['Leadership is not a title','it is the space you create','for people to contribute.'].map((line,i)=><button key={line} className={playhead>=i*33&&playhead<(i+1)*33?'active':''} onClick={()=>{seekStudioVideo(i*33+4);setIsPlaying(false)}}>{line}</button>)}
              </div>
              <b style={{ left: `${playhead}%` }}/>
            </div>
          </main>

          <aside className="content-studio-inspector">
            <div className="content-studio-inspector-tabs">
              {['Template','Captions','Brand','Text'].map(t => <button key={t} className={inspectorTab===t?'active':''} onClick={()=>setInspectorTab(t)}>{t}</button>)}
            </div>
            {inspectorTab==='Template' && <>
              <div className="content-studio-inspector-section"><label>Layout</label><div className="content-studio-layouts">{[0,1,2].map((n)=><button key={n} aria-label={['Speaker split','Equal grid','Full frame'][n]} className={selectedLayout===n?'active':''} onClick={()=>setSelectedLayout(n)}><span className="content-studio-layout-preview">{n<2&&<i/>}<i/></span><b>{['Split','Grid','Focus'][n]}</b></button>)}</div></div>
              <div className="content-studio-inspector-section"><label>Composition</label><button className="content-studio-style-card" onClick={()=>setSelectedLayout(value=>(value+1)%3)}><b>{['Speaker focus','Balanced grid','Full-frame story'][selectedLayout]}</b><span>{['Faces centered · Logo protected','Equal speaker presence · Brand safe','Immersive crop · Caption ready'][selectedLayout]}</span></button></div>
            </>}
            {inspectorTab==='Captions' && <>
              <div className="content-studio-inspector-section"><label>Caption style</label><button className="content-studio-style-card" onClick={()=>setCaptionStyle(value=>value==='Impact'?'Editorial':value==='Editorial'?'Minimal':'Impact')}><b>{captionStyle}</b><span>{captionStyle==='Impact'?'Bold · Sentence case':captionStyle==='Editorial'?'Serif emphasis · Two lines':'Clean · Lower third'}</span></button></div>
              <div className="content-studio-inspector-section"><label>Safe zones</label><div className="content-studio-check"><span>Keep text platform-safe</span><button aria-label="Toggle platform safe zones" onClick={()=>setSafeZones(value=>!value)} className={`ev-toggle ${safeZones?'on':''}`}><span className="ev-toggle-knob"/></button></div></div>
            </>}
            {inspectorTab==='Brand' && <>
              <div className="content-studio-inspector-section"><label>Active brand</label><div className="content-studio-brand-line"><img src="assets/brands/accenture.svg" alt="Accenture"/><span>#A100FF</span></div></div>
              <div className="content-studio-inspector-section"><label>Accent color</label><div className="content-studio-accent-options">{['#A100FF','#6552E8','#1677FF','#FF4D5E'].map(color=><button key={color} aria-label={`Use ${color}`} className={brandAccent===color?'active':''} style={{background:color}} onClick={()=>setBrandAccent(color)}>{brandAccent===color&&<Icon.check size={12}/>}</button>)}</div></div>
              <div className="content-studio-inspector-section"><label>Brand application</label><div className="content-studio-check"><span>Show event logo</span><button aria-label="Toggle event logo" onClick={()=>setLogoVisible(value=>!value)} className={`ev-toggle ${logoVisible?'on':''}`}><span className="ev-toggle-knob"/></button></div></div>
            </>}
            {inspectorTab==='Text' && <>
              <div className="content-studio-inspector-section"><label>Headline</label><textarea className="content-studio-inspector-copy" value={headlineText} onChange={event=>setHeadlineText(event.target.value)}/></div>
              <div className="content-studio-inspector-section"><label>Speaker label</label><input className="content-studio-inspector-input" value={speakerText} onChange={event=>setSpeakerText(event.target.value)}/></div>
              <div className="content-studio-inspector-section"><label>Alignment</label><div className="content-studio-text-align">{['left','center','right'].map(alignment=><button key={alignment} className={textAlign===alignment?'active':''} onClick={()=>setTextAlign(alignment)}>{alignment}</button>)}</div></div>
            </>}
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="content-studio" onClickCapture={handleStudioAction}>
      <PageHead title="SpatialChat Studio" sub="Turn every virtual event into content that keeps performing"
        action={view==='recordings' ? <div className="plat-page-actions content-studio-page-actions"><input ref={studioUploadRef} type="file" accept="video/*" hidden onChange={event=>event.target.files?.[0]&&ping(`${event.target.files[0].name} added to Studio`)}/><button className="plat-cta ghost" onClick={() => studioUploadRef.current?.click()}><Icon.upload size={15}/> Upload recording</button></div> : null}/>
      <div className="content-studio-commandbar">
        <div className="content-studio-nav">{nav.map(n => { const NavIcon=n.icon; return <button key={n.id} className={view===n.id?'active':''} onClick={() => setView(n.id)}><i><NavIcon size={15}/></i><span><b>{n.label}</b><small>{n.meta}</small></span>{n.count && <em>{n.count}</em>}</button> })}</div>
      </div>

      {view === 'recordings' && <section className="content-studio-recordings">
        <div className="content-studio-library-head">
          <div><h2>Recordings</h2><p>Your source library for clips, social posts, blogs, and campaign assets.</p></div>
        </div>
        <div className="content-studio-filterbar">
          <div><Icon.search size={15}/><input placeholder="Search recordings, speakers or events"/></div>
          <button type="button">All events <Icon.caretDown size={13}/></button>
          <button type="button">Processing status <Icon.caretDown size={13}/></button>
          <button type="button">Date range <Icon.caretDown size={13}/></button>
        </div>
        <div className="studio-recording-grid">
          {recordings.map((recording,index)=><article key={recording.name} className="studio-recording-card">
            <button type="button" className="studio-recording-media" onClick={()=>openEditor(index,'recordings')} style={{backgroundImage:`linear-gradient(180deg,rgba(6,8,17,.08),rgba(6,8,17,.82)),url('${recording.thumb}')`}}>
              <img src={recording.brandLogo} alt={`${recording.brand} logo`}/>
              <strong>{recording.coverTitle}</strong>
              <span className="studio-recording-play"><Icon.video size={18}/></span>
              <div className="studio-recording-metrics">{recording.metrics.map(([value,label])=><span key={label}><b>{value}</b><small>{label}</small></span>)}</div>
              <span className="studio-recording-quality">{recording.q}</span>
              <span className="studio-recording-duration">{recording.dur}</span>
            </button>
            <div className="studio-recording-body">
              <span><Icon.check size={11}/> Transcript ready</span>
              <h3>{recording.name}</h3>
              <p>{recording.speaker} · {recording.date} · {recording.views} views</p>
              <div className="studio-recording-actions">
                <button type="button" className="rec-btn primary" onClick={()=>openEditor(index,'recordings')}><Icon.video size={13}/> Create clips</button>
                <button type="button" className="rec-btn" onClick={()=>setView('blogs')}><Icon.doc size={13}/> Create blog</button>
                <button type="button" className="rec-btn" onClick={()=>{setActiveRecording(recording);setStudioModal('summary')}}><Icon.doc size={13}/> Transcription</button>
              </div>
            </div>
          </article>)}
        </div>
        {studioModal==='summary' && window.SummaryModal && <window.SummaryModal recording={activeRecording} onClose={()=>setStudioModal(null)} showToast={ping}/>}
        {studioModal==='share' && window.ShareModal && <window.ShareModal recording={activeRecording} onClose={()=>setStudioModal(null)} showToast={ping}/>}
      </section>}

      {view === 'clips' && <section className="content-studio-library"><div className="content-studio-library-head"><div><h2>Clips</h2><p>Your strongest virtual-event moments, edited and ready for every channel.</p></div><button className="plat-cta" onClick={()=>openEditor(0)}><Icon.plus size={14}/> Create clips</button></div><div className="content-studio-filterbar"><div><Icon.search size={15}/><input placeholder="Search clips, speakers or events"/></div><button onClick={()=>ping('Event filter opened')}>All events <Icon.caretDown size={13}/></button><button onClick={()=>ping('Publishing-status filter opened')}>Ready to publish <Icon.caretDown size={13}/></button></div><div className="content-studio-project-grid">{clips.map((c,i)=><button key={`${c.title}-${i}`} className="content-studio-project" onClick={()=>openEditor(i)}><div className="content-studio-project-image" style={{backgroundImage:`url('${c.image}')`}}><video src={`${c.video}#t=${i<4?0:2}`} poster={c.image} muted loop playsInline preload="metadata" onMouseEnter={event=>event.currentTarget.play()} onMouseLeave={event=>{event.currentTarget.pause();event.currentTarget.currentTime=i<4?0:2}}/><i><Icon.video size={18}/></i><em>Hover to play</em></div><div><span>{c.event}</span><h4>{c.title}</h4><p>{c.dur} · Ready for vertical and landscape</p></div></button>)}</div></section>}

      {view === 'social' && <section className="content-studio-social">
        <div className="content-studio-library-head"><div><h2>Social</h2><p>Turn one event moment into a channel-ready post.</p></div><button className="plat-cta" onClick={()=>ping(`${socialChannel} post published`)}><Icon.send size={14}/> Publish to {socialChannel}</button></div>
        <div className="content-studio-flow-steps" aria-label="Social publishing workflow"><span className="active"><b>1</b> Source</span><i/><span className="active"><b>2</b> Create</span><i/><span><b>3</b> Preview & publish</span></div>
        <div className="content-studio-social-workspace">
          <aside className="content-studio-social-brief">
            <div className="content-studio-social-block"><span className="content-studio-social-label">SOURCE</span><h3>Accenture Leadership Summit</h3><p>Choose the moment the post should lead with.</p></div>
            <div className="content-studio-social-block"><button className="content-studio-source-chip" onClick={()=>ping('Source moment picker opened')}><span style={{backgroundImage:"url('./assets/recording-accenture-stage-v2.png')"}}/><b>Presence is the new leadership advantage</b><small>0:34</small></button></div>
            <div className="content-studio-social-block"><label>Goal</label><div className="content-studio-objectives">{['Awareness','Engagement','Conversion'].map(item=><button key={item} className={objective===item?'active':''} onClick={()=>setObjective(item)}>{item}</button>)}</div></div>
            <div className="content-studio-social-block"><label>Audience</label><button onClick={()=>ping('Audience selector opened')}>Enterprise marketing leaders <Icon.caretDown size={12}/></button></div>
          </aside>

          <main className="content-studio-social-compose">
            <div className="content-studio-compose-head"><div><b>Create post</b><span>Copy and video adapt to the selected channel.</span></div><div className="content-studio-channel-tabs">{['LinkedIn','Instagram'].map(ch=><button key={ch} className={socialChannel===ch?'active':''} onClick={()=>{setSocialChannel(ch);setRatio(ch==='Instagram'?'9:16':'16:9')}}><SocialMark network={ch.toLowerCase()}/><span>{ch}</span></button>)}</div></div>
            <div className="content-studio-compose-grid">
              <div className="content-studio-post-editor">
                <div className="content-studio-post-meta"><span className="content-studio-voice-pill">Accenture marketing voice</span><span>612 / 3,000</span></div>
                <textarea key={`${socialChannel}-${socialVariant}`} defaultValue={socialChannel==='LinkedIn'
                  ? [
                    'AI may reshape the work. Leadership shapes how people experience it.\n\nAt the Accenture Leadership Summit, Ethan Carter shared why presence—not proximity—is becoming the advantage distributed teams cannot automate.\n\nWatch the conversation to see what human leadership looks like in the AI era.',
                    'The distributed teams pulling ahead are not asking people to be “more present.” They are designing better reasons to participate.\n\nEthan Carter unpacked that shift at the Accenture Leadership Summit—and why it matters for every modern leader.\n\nWatch the standout moment.',
                    'Attendance tells you who arrived. Attention tells you what mattered.\n\nThis moment from the Accenture Leadership Summit reframes presence as a leadership practice—and a measurable advantage for distributed teams.\n\nSee the full conversation.'
                  ][socialVariant%3]
                  : [
                    'AI can change the work. Leaders change how it feels.\n\nA standout moment from the Accenture Leadership Summit.\n\n#FutureOfWork #Leadership #VirtualEvents',
                    'Presence is not proximity. It is the space leaders create for people to contribute.\n\nSave this moment for your next team conversation.\n\n#Leadership #FutureOfWork #EventMarketing',
                    'The room changed when the audience stopped watching—and started contributing.\n\nA standout virtual-event moment from Accenture. ▶\n\n#VirtualEvents #B2BMarketing #Leadership'
                  ][socialVariant%3]}/>
                <div className="content-studio-edit-tools"><button onClick={()=>ping('Bold emphasis applied')}><b>B</b></button><button onClick={()=>ping('Campaign hashtags added')}>#</button><button onClick={()=>ping('Speaker mention added')}>@</button><button onClick={()=>ping('Reaction picker opened')}><Icon.emoji size={13}/></button><span/><button onClick={()=>{setSocialVariant(value=>(value+1)%3);ping('New channel-ready variation created')}}>Improve</button></div>
                <div className="content-studio-format-row"><span>Video format</span><div>{(socialChannel==='Instagram'?[['9:16','Story'],['1:1','Feed']]:[['16:9','Landscape'],['1:1','Square'],['9:16','Vertical']]).map(f=><button key={f[0]} className={ratio===f[0]?'active':''} onClick={()=>setRatio(f[0])}><b>{f[0]}</b>{f[1]}</button>)}</div></div>
                <div className={`content-studio-post-asset ratio-${ratio.replace(':','-')}`} style={{backgroundImage:"url('./assets/videos/frames/clip-1-08.jpg')"}}><video src={ratio==='9:16'?'./assets/videos/filmed/instagram-presenter.mp4':ratio==='1:1'?'./assets/videos/filmed/linkedin-square.mp4':'./assets/videos/filmed/presenter-speaking.mp4'} muted loop autoPlay playsInline/><div><img src="assets/brands/accenture-white.svg"/><b>WHY PRESENCE CHANGES<br/>HOW TEAMS CONNECT</b><span>0:34</span></div><button onClick={()=>openEditor(0)}><Icon.pencil size={13}/> Edit video</button></div>
                <button className="content-studio-link-row" onClick={()=>ping('Link destination editor opened')}><span>Destination</span><b>spatial.chat/on-demand/accenture</b><Icon.caretRight size={12}/></button>
              </div>

              <aside className="content-studio-post-preview">
                <div className="content-studio-preview-title"><span>Live {socialChannel} preview</span><button aria-label="Expand social preview" onClick={()=>ping(`${socialChannel} preview expanded`)}><Icon.expand size={14}/></button></div>
                {socialChannel === 'Instagram' ? <div className="content-studio-story-phone">
                  <div className="content-studio-story-media" style={{backgroundImage:"linear-gradient(180deg,rgba(5,7,15,.08),rgba(5,7,15,.8)),url('./assets/videos/frames/clip-1-06.jpg')"}}>
                    <video src="./assets/videos/filmed/instagram-presenter.mp4" muted loop autoPlay playsInline/>
                    <div className="content-studio-story-progress"><i/><i/><i/></div>
                    <div className="content-studio-story-user"><span><img src="assets/brands/accenture.svg"/></span><b>accenture</b><small>2m</small><em>•••</em></div>
                    <img className="content-studio-story-brand" src="assets/brands/accenture-white.svg"/>
                    <h3>WHY PRESENCE<br/>CHANGES HOW<br/>TEAMS CONNECT</h3>
                  </div>
                </div> : <div className="content-studio-network-card network-linkedin">
                  <div className="content-studio-network-author"><div className="content-studio-network-logo"><img src="assets/brands/accenture.svg"/></div><div><b>Accenture</b><span>1,284,920 followers · Sponsored</span></div><i><SocialMark network={socialChannel.toLowerCase()}/></i></div>
                  <div className="content-studio-upload-ready"><Icon.check size={11}/><span>Video uploaded</span></div>
                  <p>{[
                    'AI may reshape the work. Leadership shapes how people experience it. Presence—not proximity—is becoming the advantage distributed teams cannot automate.',
                    'The distributed teams pulling ahead are designing better reasons to participate. Ethan Carter explains why that shift matters for every modern leader.',
                    'Attendance tells you who arrived. Attention tells you what mattered. This moment reframes presence as a measurable leadership advantage.'
                  ][socialVariant%3]}</p>
                  <div className="content-studio-network-video" style={{backgroundImage:"url('./assets/videos/frames/clip-0-08.jpg')"}}><video src="./assets/videos/filmed/presenter-speaking.mp4" muted loop autoPlay playsInline/><img src="assets/brands/accenture-white.svg"/><b>WHY PRESENCE CHANGES<br/>HOW TEAMS CONNECT</b><span><Icon.video size={15}/></span></div>
                  <div className="content-studio-network-stats"><span>Alex Morgan and 1,247 others</span><span>84 comments · 31 reposts</span></div>
                  <div className="content-studio-network-actions"><span>♡ Like</span><span>◯ Comment</span><span>↻ Repost</span><span>⌁ Send</span></div>
                </div>}
              </aside>
            </div>
          </main>
        </div>
      </section>}

      {view === 'blogs' && <section className="content-studio-blogs">
        <div className="content-studio-library-head"><div><h2>Blog</h2><p>Build a publishable article directly from the event transcript.</p></div><button className="plat-cta" onClick={()=>ping('Blog published')}><Icon.send size={14}/> Publish blog</button></div>
        <div className="content-studio-flow-steps" aria-label="Blog creation workflow"><span className="active"><b>1</b> Choose angle</span><i/><span className="active"><b>2</b> Write</span><i/><span><b>3</b> Review & publish</span></div>
        <div className="content-studio-blog-workspace">
          <aside className="content-studio-blog-sources">
            <div className="content-studio-blog-source-head"><span className="content-studio-social-label">SOURCE TRANSCRIPT</span><h3>Choose an angle</h3><p>Accenture Leadership Summit · 48:12</p></div>
            <div className="content-studio-blog-draft-list">
              {blogDrafts.map((draft,i)=><button key={draft.title} className={i===blogDraft?'active':''} onClick={()=>setBlogDraft(i)}>
                <span>{String(i+1).padStart(2,'0')}</span><div><small>{draft.tag}</small><b>{draft.title}</b><em><Icon.video size={10}/> {draft.time}</em></div>{i===blogDraft&&<Icon.check size={12}/>}
              </button>)}
            </div>
            <div className="content-studio-blog-options"><label>Article depth</label><div>{['Short','Standard','Deep dive'].map(item=><button key={item} className={blogLength===item?'active':''} onClick={()=>setBlogLength(item)}>{item}</button>)}</div></div>
            <button className="content-studio-primary" onClick={()=>ping('New transcript angles generated')}>Find more story angles</button>
          </aside>
          <article className="content-studio-blog-editor">
            <div className="content-studio-blog-editor-top"><strong>Article draft</strong><span>Saved just now</span><div><button onClick={()=>ping('Article preview opened')}>Preview</button><button onClick={()=>ping('Share link copied')}><Icon.share size={12}/> Share</button></div></div>
            <span className="content-studio-blog-kicker">FUTURE OF WORK · {blogLength==='Short'?'5':blogLength==='Deep dive'?'12':'8'} MIN READ</span>
            <h1>{blogDrafts[blogDraft].title}</h1>
            <p className="content-studio-blog-deck">{blogDrafts[blogDraft].deck}</p>
            <div className="content-studio-blog-video">
              <video src="./assets/videos/filmed/presenter-speaking.mp4" controls playsInline preload="metadata"/>
              <div><span>SOURCE MOMENT · {blogDrafts[blogDraft].time}</span><b>“Leadership is the space you create for people to contribute.”</b></div>
            </div>
            <button className="content-studio-blog-evidence" onClick={()=>ping('Transcript evidence opened')}><span><Icon.doc size={14}/><b>3 transcript moments support this draft</b></span><Icon.caretRight size={13}/></button>
            <p>At the Accenture Leadership Summit, leaders from across product, people and marketing explored a deceptively simple question: what makes a team feel present when the room itself is digital?</p>
            <h2>Presence is a leadership practice</h2>
            <p>Presence is not a camera setting. It is the deliberate work of creating space for better questions, clearer signals and more voices in the conversation. The teams that understand this are already turning distributed work into an advantage.</p>
            <blockquote>“The future of work belongs to leaders who create the space for people to contribute.”<span>— Ethan Carter, SpatialChat</span></blockquote>
            <div className="content-studio-blog-footer"><span>1,246 words · 8 min read</span><span><Icon.check size={11}/> Accenture voice applied</span><span><Icon.check size={11}/> SEO description ready</span><button onClick={()=>setView('social')}>Create social post</button></div>
          </article>
        </div>
      </section>}

      {view === 'playlists' && <window.StudioPlaylists playlists={playlists} setPlaylists={setPlaylists} library={playlistLibrary} onToast={ping}/>}
      {view === 'podcasts' && <window.StudioPodcasts series={podcastSeries} setSeries={setPodcastSeries} onToast={ping}/>}

      {view === 'brand' && <section className="content-studio-brand-page">
        <div className="content-studio-library-head"><div><h2>Settings</h2><p>Production-ready identity controls for every event-led asset.</p></div><button className="plat-cta" onClick={()=>ping('Settings saved and synced')}><Icon.check size={14}/> Save and sync</button></div>
        <div className="content-studio-brand-grid">
          <div className="content-studio-brand-card wide"><span>VOICE PROFILE</span><h3>Teach Studio how your brand sounds—not only how it looks</h3><p>Use proven campaign, website and executive content to guide tone, vocabulary and message hierarchy.</p><button onClick={()=>ping('Voice profile editor opened')}><Icon.pencil size={13}/> Edit voice profile</button></div>
          <div className="content-studio-brand-card"><span>APPROVED LOGOS</span><div className="content-studio-logo-board"><div><img src="assets/brands/accenture.svg"/><small>Primary · Light canvas</small></div><div className="dark"><img src="assets/brands/accenture-white.svg"/><small>Reverse · Dark canvas</small></div></div><button onClick={()=>ping('Logo upload opened')}><Icon.plus size={13}/> Add approved logo</button></div>
          <div className="content-studio-brand-card colors"><span>COLOR TOKENS</span><p>Select the active campaign accent. Every change updates previews instantly.</p><div className="content-studio-token-list">{[
            ['Accenture purple','#A100FF'],['Midnight ink','#111426'],['Studio violet','#6552E8'],['Soft canvas','#F5F3FA']
          ].map(color=><button key={color[0]} className={brandColor===color[0]?'active':''} onClick={()=>setBrandColor(color[0])}><i style={{background:color[1]}}/><span><b>{color[0]}</b><small>{color[1]}</small></span>{brandColor===color[0]&&<Icon.check size={13}/>}</button>)}</div><button onClick={()=>ping('Color-token creator opened')}><Icon.plus size={13}/> Create token</button></div>
          <div className="content-studio-brand-card type"><span>TYPE & CAPTIONS</span><div className="content-studio-type-preview"><small>DISPLAY / INTER SEMIBOLD</small><b>Ideas worth sharing.</b><p>Body / Inter Regular — Clear, accessible and consistent across every channel.</p><em>Leadership is the space you create for people to contribute.</em></div><button onClick={()=>ping('Typography and caption editor opened')}><Icon.pencil size={13}/> Edit typography</button></div>
        </div>
      </section>}
    </div>
  );
}

function ComingSoon({ title, sub, icon, text }) {
  const Ic = icon || Icon.globe;
  return (
    <>
      <PageHead title={title} sub={sub}/>
      <div className="plat-empty">
        <div className="plat-empty-ico"><Ic size={28}/></div>
        <div className="plat-empty-title">{title} is coming together</div>
        <div className="plat-empty-text">{text}</div>
        <button className="plat-cta" style={{ margin: '0 auto' }}><Icon.plus size={16}/> Get started</button>
      </div>
    </>
  );
}

function SupportPage({ onToast }) {
  const [q, setQ] = usePageState('');
  const [openFaq, setOpenFaq] = usePageState(0);
  const [ticket, setTicket] = usePageState({ topic: 'Product help', message: '' });

  const topics = [
    { id: 'docs', icon: Icon.doc, title: 'Help center', desc: 'Guides for Stage, rooms, registration, and analytics.', cta: 'Browse articles', action: () => onToast?.('Opening help center…') },
    { id: 'chat', icon: Icon.chat, title: 'Live chat', desc: 'Talk to support Mon–Fri, 9am–6pm PT.', cta: 'Start chat', action: () => onToast?.('Connecting you with support…') },
    { id: 'email', icon: Icon.send, title: 'Email us', desc: 'We reply within one business day.', cta: 'support@spatial.chat', action: () => onToast?.('Copied support@spatial.chat') },
    { id: 'status', icon: Icon.broadcast, title: 'System status', desc: 'All systems operational.', cta: 'View status', action: () => onToast?.('Status page opened') },
  ];

  const faqs = [
    { q: 'How do I edit an event after publishing?', a: 'Open Home or Events, find the upcoming event, and click Edit. You can update details, agenda, tickets, emails, and more — then Save changes.' },
    { q: 'Where do recordings and transcripts go?', a: 'When an event ends, recordings and auto-transcripts appear in SpatialChat Studio under Recordings. Open any source recording to edit, create clips, or review its transcript.' },
    { q: 'Can guests join without approval?', a: 'Yes by default. Turn on Require Registration Approval in Event details if you want a review queue first.' },
    { q: 'How do I invite speakers or attendees?', a: 'In the event editor, use Invite attendees — Upload CSV, Sync with CRM, or Import from People.' },
    { q: 'What’s included in SpatialChat AI?', a: 'Ask natural-language questions about your event data, draft emails, and get recommendations from Analytics.' },
  ];

  const filtered = faqs.filter(f => !q || f.q.toLowerCase().includes(q.toLowerCase()) || f.a.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHead title="Support" sub="Help center, contact options, and product tours"/>

      <div className="support-search">
        <span className="support-search-ico"><Icon.search size={15}/></span>
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search help articles and FAQs…"
        />
      </div>

      <div className="support-topics">
        {topics.map(t => (
          <button key={t.id} type="button" className="support-topic" onClick={t.action}>
            <span className="support-topic-ico"><t.icon size={18}/></span>
            <span className="support-topic-title">{t.title}</span>
            <span className="support-topic-desc">{t.desc}</span>
            <span className="support-topic-cta">{t.cta} <Icon.caretRight size={12}/></span>
          </button>
        ))}
      </div>

      <div className="support-grid">
        <div className="plat-card support-faq">
          <div className="support-block-title">Frequently asked</div>
          <div className="support-faq-list">
            {filtered.map((f, i) => (
              <div key={f.q} className={`support-faq-item ${openFaq === i ? 'open' : ''}`}>
                <button type="button" className="support-faq-q" onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                  <span>{f.q}</span>
                  <Icon.caretDown size={13} style={{ transform: openFaq === i ? 'rotate(180deg)' : 'none' }}/>
                </button>
                {openFaq === i && <div className="support-faq-a">{f.a}</div>}
              </div>
            ))}
            {!filtered.length && <div className="support-faq-empty">No matches — try another search or email support.</div>}
          </div>
        </div>

        <div className="plat-card support-ticket">
          <div className="support-block-title">Send a request</div>
          <div className="support-ticket-sub">Tell us what’s going on and we’ll follow up by email.</div>
          <label className="support-field">
            <span>Topic</span>
            <select value={ticket.topic} onChange={e => setTicket(t => ({ ...t, topic: e.target.value }))}>
              <option>Product help</option>
              <option>Billing</option>
              <option>Bug report</option>
              <option>Feature request</option>
              <option>Security</option>
            </select>
          </label>
          <label className="support-field">
            <span>Message</span>
            <textarea
              rows={5}
              value={ticket.message}
              onChange={e => setTicket(t => ({ ...t, message: e.target.value }))}
              placeholder="Describe the issue, event name, and what you expected…"
            />
          </label>
          <button
            type="button"
            className="plat-cta"
            onClick={() => {
              if (!ticket.message.trim()) { onToast?.('Add a short message first'); return; }
              onToast?.('Request sent — we’ll reply within 1 business day');
              setTicket(t => ({ ...t, message: '' }));
            }}
          >
            <Icon.send size={14}/> Submit request
          </button>
        </div>
      </div>

      <div className="support-tours">
        <div className="support-block-title">Product tours</div>
        <div className="support-tour-row">
          {[
            { title: 'Admin stage tour', meta: '8 steps · run a live broadcast' },
            { title: 'Guest experience', meta: 'Mic, reactions, rooms, chat' },
            { title: 'Create your first event', meta: 'Template → publish → go live' },
          ].map(t => (
            <button key={t.title} type="button" className="support-tour" onClick={() => onToast?.(`Starting “${t.title}”…`)}>
              <span className="support-tour-dot"/>
              <span>
                <div className="support-tour-title">{t.title}</div>
                <div className="support-tour-meta">{t.meta}</div>
              </span>
              <Icon.caretRight size={14}/>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

Object.assign(window, {
  PlatformPages: {
    AnalyticsView, EventsPage, PeoplePage, RegistrationPage, EngagementPage,
    RecordingsPage, RevenuePage, CommunityPage, BillingPage, SettingsPage,
    NetworkingPage, AIAgentPage, SpacesPage, StudioPage, ComingSoon, SupportPage,
  },
});
