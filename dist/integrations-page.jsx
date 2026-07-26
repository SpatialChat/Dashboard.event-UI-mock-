/* global React, Icon */
// Integrations — catalog with real brand logos (no redrawn / fake marks).

const { useState: useIntState, useMemo: useIntMemo } = React;

// Kept to what top event platforms (Goldcast / Zuddl / Livestorm) typically offer.
// Prefer official square brand marks (not monochrome recreations / not tiny wordmarks).
const wikiLogo = (file) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=256`;
const domainLogo = (domain) => `https://www.google.com/s2/favicons?sz=128&domain_url=${encodeURIComponent(`https://${domain}`)}`;

const INTEGRATIONS = [
  { id: 'salesforce', name: 'Salesforce', cat: 'CRM', domain: 'salesforce.com', color: '#00A1E0', logo: './assets/brands/salesforce.svg', desc: 'Sync registrants, attendance and engagement to leads & campaigns.', popular: true, connected: true },
  { id: 'hubspot', name: 'HubSpot', cat: 'CRM', domain: 'hubspot.com', color: '#FF7A59', logo: domainLogo('hubspot.com'), desc: 'Push attendees into workflows and score them on event activity.', popular: true, connected: true },
  { id: 'pipedrive', name: 'Pipedrive', cat: 'CRM', domain: 'pipedrive.com', color: '#017737', logo: domainLogo('pipedrive.com'), desc: 'Create deals from registrations and track event-sourced pipeline.' },
  { id: 'marketo', name: 'Marketo', cat: 'Marketing', domain: 'marketo.com', color: '#EB1000', logo: domainLogo('marketo.com'), desc: 'Send attendance & engagement into Marketo programs.', popular: true },

  { id: 'zoom', name: 'Zoom', cat: 'Streaming', domain: 'zoom.us', color: '#2D8CFF', logo: domainLogo('zoom.us'), desc: 'Import Zoom webinar registrants and stream into the stage.', popular: true },
  { id: 'youtube', name: 'YouTube Live', cat: 'Streaming', domain: 'youtube.com', color: '#FF0000', logo: wikiLogo('YouTube_full-color_icon_(2017).svg'), desc: 'Simulcast your stage and publish recordings to YouTube.' },
  { id: 'slack', name: 'Slack', cat: 'Productivity', domain: 'slack.com', color: '#4A154B', logo: wikiLogo('Slack_icon_2019.svg'), desc: 'Post registrations, alerts and recordings to channels.', popular: true, connected: true },
  { id: 'gcal', name: 'Google Calendar', cat: 'Productivity', domain: 'calendar.google.com', color: '#4285F4', logo: wikiLogo('Google_Calendar_icon_(2020).svg'), desc: 'Add events to attendee calendars with one click.' },
  { id: 'outlook', name: 'Outlook', cat: 'Productivity', domain: 'outlook.office.com', color: '#0078D4', logo: wikiLogo('Microsoft_Office_Outlook_(2018–present).svg'), desc: 'Calendar invites and reminders for Microsoft 365.' },

  { id: 'zapier', name: 'Zapier', cat: 'Automation', domain: 'zapier.com', color: '#FF4F00', logo: domainLogo('zapier.com'), desc: 'Connect SpatialChat to thousands of apps without code.', popular: true },
  { id: 'stripe', name: 'Stripe', cat: 'Payments', domain: 'stripe.com', color: '#635BFF', logo: domainLogo('stripe.com'), desc: 'Sell paid tickets and reconcile event revenue.', connected: true },
];

const CATEGORIES = ['All', 'CRM', 'Marketing', 'Streaming', 'Productivity', 'Automation', 'Payments'];

function brandLogoUrl(it) {
  if (it.logo) return it.logo;
  return `https://www.google.com/s2/favicons?sz=128&domain_url=${encodeURIComponent(`https://${it.domain}`)}`;
}

function IntIcon({ it, size = 'md' }) {
  const dim = size === 'lg' ? 56 : size === 'sm' ? 34 : 48;
  const icon = size === 'lg' ? 34 : size === 'sm' ? 20 : 28;
  const tint = it.color || '#111';
  const fallback = `https://www.google.com/s2/favicons?sz=128&domain_url=${encodeURIComponent(`https://${it.domain}`)}`;

  return (
    <span
      className={`int-ico ${size}`}
      style={{
        width: dim,
        height: dim,
        background: '#fff',
        boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${tint} 14%, transparent), 0 1px 2px rgba(15,15,20,0.04)`,
      }}
      aria-hidden
    >
      <img
        className="int-brand-img"
        src={brandLogoUrl(it)}
        alt=""
        width={icon}
        height={icon}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={(e) => {
          if (e.currentTarget.dataset.fallback === '1') return;
          e.currentTarget.dataset.fallback = '1';
          e.currentTarget.src = fallback;
        }}
      />
    </span>
  );
}

function IntegrationsPage() {
  const [cat, setCat] = useIntState('All');
  const [q, setQ] = useIntState('');
  const [connected, setConnected] = useIntState(() => {
    const init = {};
    INTEGRATIONS.forEach(i => { if (i.connected) init[i.id] = true; });
    return init;
  });
  const [toast, setToast] = useIntState(null);

  const toggle = (it) => {
    setConnected(c => ({ ...c, [it.id]: !c[it.id] }));
    setToast(`${it.name} ${connected[it.id] ? 'disconnected' : 'connected'}`);
    clearTimeout(window.__intToast);
    window.__intToast = setTimeout(() => setToast(null), 1800);
  };

  const connectedList = INTEGRATIONS.filter(i => connected[i.id]);
  const featured = INTEGRATIONS.filter(i => i.popular).slice(0, 6);
  const filtered = useIntMemo(() => INTEGRATIONS.filter(it => {
    const okCat = cat === 'All' || it.cat === cat;
    const okQ = !q || it.name.toLowerCase().includes(q.toLowerCase()) || it.desc.toLowerCase().includes(q.toLowerCase());
    return okCat && okQ;
  }), [cat, q]);

  return (
    <div className="int-page">
      <div className="plat-page-head">
        <div>
          <h1 className="plat-page-title">Integrations</h1>
          <div className="plat-page-sub">Connect SpatialChat to the stack your team already runs</div>
        </div>
        <button className="plat-cta ghost" onClick={() => setToast('API docs opened')}>
          <Icon.code size={15}/> Developer API
        </button>
      </div>

      {connectedList.length > 0 && (
        <section className="int-connected">
          <div className="int-section-head">
            <h2 className="int-section-title">Connected</h2>
            <span className="int-section-meta">{connectedList.length} active</span>
          </div>
          <div className="int-connected-grid">
            {connectedList.map(it => (
              <div key={it.id} className="int-conn-card">
                <IntIcon it={it} size="sm"/>
                <div className="int-conn-meta">
                  <div className="int-conn-name">{it.name}</div>
                  <div className="int-conn-status"><span className="int-dot"/> Synced</div>
                </div>
                <button type="button" className="int-conn-manage" onClick={() => toggle(it)}>Manage</button>
              </div>
            ))}
          </div>
        </section>
      )}

      {cat === 'All' && !q && (
        <section className="int-featured">
          <div className="int-section-head">
            <h2 className="int-section-title">Featured</h2>
            <span className="int-section-meta">Most used with SpatialChat</span>
          </div>
          <div className="int-feat-grid">
            {featured.map(it => (
              <article key={it.id} className="int-feat-card">
                <div className="int-feat-top">
                  <IntIcon it={it} size="lg"/>
                  {connected[it.id] && <span className="int-pill ok">Connected</span>}
                </div>
                <h3 className="int-feat-name">{it.name}</h3>
                <p className="int-feat-desc">{it.desc}</p>
                <div className="int-feat-foot">
                  <span className="int-feat-cat">{it.cat}</span>
                  <button
                    type="button"
                    className={`int-connect ${connected[it.id] ? 'on' : 'primary'}`}
                    onClick={() => toggle(it)}
                  >
                    {connected[it.id] ? <><Icon.check size={13}/> Connected</> : 'Connect'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="int-toolbar">
        <div className="int-search">
          <span className="int-search-ico"><Icon.search size={15}/></span>
          <input placeholder="Search integrations…" value={q} onChange={e => setQ(e.target.value)}/>
        </div>
        <div className="int-cats" role="tablist">
          {CATEGORIES.map(c => (
            <button key={c} type="button" role="tab" aria-selected={cat === c} className={`int-cat ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
      </div>

      <div className="int-grid">
        {filtered.map(it => (
          <article key={it.id} className="int-card">
            <div className="int-card-top">
              <IntIcon it={it}/>
              <div className="int-card-badges">
                {it.popular && <span className="int-pill">Popular</span>}
                {connected[it.id] && <span className="int-pill ok">Connected</span>}
              </div>
            </div>
            <h3 className="int-card-name">{it.name}</h3>
            <div className="int-card-cat">{it.cat}</div>
            <p className="int-card-desc">{it.desc}</p>
            <button
              type="button"
              className={`int-connect ${connected[it.id] ? 'on' : 'primary'}`}
              onClick={() => toggle(it)}
            >
              {connected[it.id] ? <><Icon.check size={13}/> Connected</> : 'Connect'}
            </button>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="plat-empty" style={{ marginTop: 8 }}>
          <div className="plat-empty-ico"><Icon.search size={26}/></div>
          <div className="plat-empty-title">No integrations found</div>
          <div className="plat-empty-text">Try another search or category.</div>
        </div>
      )}

      <div className="int-request">
        <div className="int-request-ico"><Icon.plus size={18}/></div>
        <div className="int-request-copy">
          <div className="int-request-title">Need another integration?</div>
          <div className="int-request-sub">Request it from our team, or build with the SpatialChat REST API and webhooks.</div>
        </div>
        <button type="button" className="plat-cta ghost" onClick={() => setToast('Request sent')}>Request</button>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

Object.assign(window, { IntegrationsPage });
