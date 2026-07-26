/* global React, Icon, PLATFORM */
const { useState, useEffect } = React;

const LAST_VISITED_KEY = 'sc-last-visited-v1';

function loadLastVisited() {
  try {
    const s = localStorage.getItem(LAST_VISITED_KEY);
    if (s) return JSON.parse(s);
  } catch {}
  return [
    { id: 'myspace', name: 'My Space', team: 'My Team', ago: '3 minutes ago', initials: 'MS', color: '#3F3F46' },
    { id: 'demo', name: 'Live Demo', team: 'Demo', ago: '1 hour ago', initials: 'LD', color: '#F97316' },
    { id: 'thinkies', name: 'Thinkies World Congress', team: 'Twilight City', ago: 'Yesterday', initials: 'TW', color: '#3F3F46' },
  ];
}

function saveLastVisited(list) {
  try { localStorage.setItem(LAST_VISITED_KEY, JSON.stringify(list)); } catch {}
}

const TEAM_SPACES = {
  'My Team': [
    { id: 'myspace', name: 'My Space', initials: 'MS', color: '#3F3F46', live: 0 },
  ],
  'Twilight City': [
    { id: 'thinkies', name: 'Thinkies World Congress', initials: 'TW', color: '#3F3F46', live: 3, stage: true },
  ],
  'Demo': [
    { id: 'demo', name: 'Live Demo', initials: 'LD', color: '#F97316', live: 1, isDemo: true },
  ],
};

function TeamSettingsPage({ team, onToast }) {
  const [name, setName] = useState(team);
  const [toggles, setToggles] = useState({
    emailWhiteLabel: false, requireEmail: false, roomClosure: false, disableDM: false,
    pushNotif: true, audioRadius: true, bringToFront: true,
  });
  const flip = (k) => setToggles(t => ({ ...t, [k]: !t[k] }));

  return (
    <div className="spaces-page">
      <h1 className="spaces-page-title">Team Settings</h1>
      <div className="spaces-form-card">
        <label className="spaces-label">Team logo</label>
        <button className="spaces-upload-btn" onClick={() => onToast('Upload logo')}>Upload logo</button>
        <label className="spaces-label">Team name</label>
        <input className="spaces-input" value={name} onChange={e => setName(e.target.value)}/>

        <h3 className="spaces-section">Team white-labeling</h3>
        <ToggleRow label="Invitation email white-labeling" desc="Send out customised SpatialChat emails using your company's branding" value={toggles.emailWhiteLabel} onChange={() => flip('emailWhiteLabel')}/>
        <ToggleRow label="Require an email address for unregistered users" value={toggles.requireEmail} onChange={() => flip('requireEmail')}/>
        <ToggleRow label="Enable room closure upon admin exit" desc="Once an admin leaves a room, all participants will also be removed" value={toggles.roomClosure} onChange={() => flip('roomClosure')}/>
        <ToggleRow label="Disable Direct Chat" desc="Disable direct chat messages between members in this team" value={toggles.disableDM} onChange={() => flip('disableDM')}/>

        <h3 className="spaces-section">Push Notifications</h3>
        <ToggleRow label="Push Notifications" desc="Enable push notifications for this team" value={toggles.pushNotif} onChange={() => flip('pushNotif')}/>
        <ToggleRow label="Audio radius" desc="Select the size of the area around each avatar within which avatars can hear others" value={toggles.audioRadius} onChange={() => flip('audioRadius')}/>
        <ToggleRow label="Enable Bring to Front" desc="Allows users to bring elements to the front layer" value={toggles.bringToFront} onChange={() => flip('bringToFront')}/>

        <h3 className="spaces-section">SAML Based Single Sign-On (SSO)</h3>
        <p className="spaces-desc">We provide SSO functionality for enterprise customers to access the app through a single authentication source. Custom Plan only.</p>
        <button className="spaces-save-btn" onClick={() => onToast('Team settings saved')}>Save</button>
      </div>
    </div>
  );
}

function TeamAnalyticsPage() {
  const rows = [
    { name: 'My Space', joins: 12, time: '00:45:22' },
    { name: 'Workshop Room', joins: 8, time: '01:12:05' },
  ];
  const topEvents = [
    { label: 'Element shared', count: 4 },
    { label: 'Free-plan upgrade clicked', count: 1 },
    { label: 'Room entered', count: 28 },
  ];
  return (
    <div className="spaces-page">
      <div className="spaces-page-head">
        <h1 className="spaces-page-title">Analytics <span className="spaces-beta">BETA</span></h1>
        <div className="spaces-page-actions">
          <input type="date" className="spaces-date" defaultValue="2026-06-01"/>
          <span className="spaces-date-sep">–</span>
          <input type="date" className="spaces-date" defaultValue="2026-06-19"/>
          <button className="spaces-refresh-btn"><Icon.broadcast size={14}/> Refresh</button>
        </div>
      </div>
      <div className="spaces-kpi-row">
        <div className="spaces-kpi"><span className="spaces-kpi-val">3</span><span className="spaces-kpi-lbl">Total Active Spaces</span></div>
        <div className="spaces-kpi"><span className="spaces-kpi-val">47</span><span className="spaces-kpi-lbl">Joined Users</span></div>
        <div className="spaces-kpi"><span className="spaces-kpi-val">156</span><span className="spaces-kpi-lbl">Event Toggles</span></div>
        <div className="spaces-kpi"><span className="spaces-kpi-val">01:23:45</span><span className="spaces-kpi-lbl">Avg Time Spent</span></div>
      </div>
      <div className="spaces-two-col">
        <div className="spaces-card">
          <h3>Event Space Details</h3>
          <table className="spaces-table">
            <thead><tr><th>Space name</th><th>Avg joining count</th><th>Avg time spent</th></tr></thead>
            <tbody>{rows.map(r => <tr key={r.name}><td>{r.name}</td><td>{r.joins}</td><td>{r.time}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="spaces-card">
          <h3>Geographical</h3>
          <div className="spaces-geo-donut">
            <div className="spaces-geo-ring" style={{ background: 'conic-gradient(#3F3F46 0% 100%)' }}/>
            <span>India 100%</span>
          </div>
        </div>
      </div>
      <div className="spaces-card">
        <h3>Top Events</h3>
        {topEvents.map(e => (
          <div key={e.label} className="spaces-bar-row">
            <span className="spaces-bar-lbl">{e.label}</span>
            <div className="spaces-bar-track"><div className="spaces-bar-fill" style={{ width: `${e.count * 20}%` }}/></div>
            <span className="spaces-bar-val">{e.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TeamRecordingsPage({ onToast }) {
  return (
    <div className="spaces-page">
      <h1 className="spaces-page-title">Recordings</h1>
      <table className="spaces-table spaces-rec-table">
        <thead><tr><th>Space Name</th><th>Room Type</th><th>Start Date</th><th>End Date</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          <tr><td colSpan={6} className="spaces-empty">No recordings to display</td></tr>
        </tbody>
      </table>
    </div>
  );
}

function TeamUsersPage({ onToast }) {
  const [tab, setTab] = useState('members');
  const members = [
    { name: 'Ethan Carter', email: 'ethan@twilightcity.net', role: 'Team admin', you: true, photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&q=80' },
    { name: 'Priya Sharma', email: 'priya@company.com', role: 'Member', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&q=80' },
    { name: 'Marco Reyes', email: 'marco@company.com', role: 'Member', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&q=80' },
  ];
  return (
    <div className="spaces-page">
      <div className="spaces-page-head">
        <div className="spaces-tabs">
          <button className={tab === 'members' ? 'active' : ''} onClick={() => setTab('members')}>Team members</button>
          <button className={tab === 'guests' ? 'active' : ''} onClick={() => setTab('guests')}>Guests</button>
        </div>
        <button className="spaces-invite-btn" onClick={() => onToast('Invite sent')}>+ Invite</button>
      </div>
      <input className="spaces-search-input" placeholder="Search users…"/>
      <div className="spaces-filters">
        <select className="spaces-select"><option>All Roles</option><option>Team admin</option><option>Member</option></select>
        <select className="spaces-select"><option>All Spaces</option></select>
      </div>
      <div className="spaces-user-list">
        {(tab === 'members' ? members : []).map(u => (
          <div key={u.email} className="spaces-user-row">
            <img src={u.photo} alt="" className="spaces-user-photo"/>
            <div className="spaces-user-info">
              <span className="spaces-user-name">{u.name}{u.you ? ' (You)' : ''}</span>
              <span className="spaces-user-email">{u.email}</span>
            </div>
            <select className="spaces-role-select" defaultValue={u.role}><option>Team admin</option><option>Member</option><option>Guest</option></select>
            <button className="spaces-menu-btn"><Icon.more size={16}/></button>
          </div>
        ))}
        {tab === 'guests' && <div className="spaces-empty">No guests yet</div>}
      </div>
    </div>
  );
}

function TeamPlanPage({ onToast }) {
  return (
    <div className="spaces-page">
      <h1 className="spaces-page-title">Plan Details</h1>
      <div className="spaces-plan-card">
        <div className="spaces-plan-row"><span>Plan</span><strong>Free</strong></div>
        <div className="spaces-plan-row"><span>Team capacity</span><strong>12 users</strong></div>
        <div className="spaces-plan-row"><span>Amount of Spaces</span><strong>1 Space</strong></div>
        <button className="spaces-upgrade-btn" onClick={() => onToast('Opening upgrade…')}>Upgrade plan</button>
      </div>
    </div>
  );
}

function ToggleRow({ label, desc, value, onChange }) {
  return (
    <div className="spaces-toggle-row">
      <div><div className="spaces-toggle-lbl">{label}</div>{desc && <div className="spaces-toggle-desc">{desc}</div>}</div>
      <button className={`spaces-toggle ${value ? 'on' : ''}`} onClick={onChange}/>
    </div>
  );
}

function SpacesListPanel({ team, onEnterSpace, onCreateSpace, onToast }) {
  const spaces = TEAM_SPACES[team] || PLATFORM.spaces.filter(s => s.team === team).map(s => ({
    id: s.id, name: s.name, initials: s.initials || s.name.slice(0, 2), color: '#3F3F46', live: s.live, stage: s.stage, isDemo: s.id === 'demo',
  }));

  return (
    <div className="spaces-list-panel">
      <h2 className="spaces-list-title">{team}</h2>
      <div className="spaces-cards">
        {spaces.map(sp => (
          <div key={sp.id} className="spaces-card-row" onClick={() => onEnterSpace(sp)}>
            <span className="spaces-card-avatar" style={{ background: 'var(--plat-ico-bg)', color: 'var(--plat-ink)' }}>{sp.initials}</span>
            <span className="spaces-card-name">{sp.name}</span>
            <button className="spaces-copy-link" onClick={e => { e.stopPropagation(); onToast('Link copied'); }} title="Copy link"><Icon.share size={14}/></button>
            <button className="spaces-menu-btn" onClick={e => e.stopPropagation()}><Icon.more size={16}/></button>
          </div>
        ))}
        <button className="spaces-create-card" onClick={onCreateSpace}>
          <Icon.plus size={20}/> Create Space
        </button>
      </div>
    </div>
  );
}

function LastVisitedPanel({ items, onOpen, onToast }) {
  return (
    <div className="spaces-last-panel">
      <h2 className="spaces-list-title">Last visited</h2>
      {items.map(item => (
        <div key={item.id} className="spaces-last-row">
          <span className="spaces-card-avatar" style={{ background: 'var(--plat-ico-bg)', color: 'var(--plat-ink)' }}>{item.initials}</span>
          <div className="spaces-last-info">
            <div className="spaces-card-name">{item.name}</div>
            <div className="spaces-last-meta">In {item.team} · Visited {item.ago}</div>
          </div>
          <div className="spaces-last-menu">
            <button onClick={() => onOpen(item)}>Open</button>
            <button onClick={() => onToast('Link copied')}>Copy link</button>
            <button onClick={() => onToast('Rename')}>Rename</button>
            <button onClick={() => onToast('Deleted')}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function SpacesDashboard({ onEnterSpace, onToast, theme, onToggleTheme, dashMode, onDashModeChange, user }) {
  const [section, setSection] = useState('last'); // last | team | live-demo | team-page
  const [selectedTeam, setSelectedTeam] = useState('My Team');
  const [teamPage, setTeamPage] = useState(null); // settings | analytics | recordings | users | plan
  const [teamsOpen, setTeamsOpen] = useState({ 'My Team': true, 'Twilight City': false, 'Demo': false });
  const [lastVisited, setLastVisited] = useState(loadLastVisited);
  const [createSpaceOpen, setCreateSpaceOpen] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');
  const [navOpen, setNavOpen] = useState(false);

  const teams = ['My Team', 'Twilight City', 'Demo'];

  useEffect(() => {
    const onResize = () => { if (window.innerWidth > 900) setNavOpen(false); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  useEffect(() => {
    document.body.style.overflow = navOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [navOpen]);

  const closeNav = () => setNavOpen(false);
  const goSection = (fn) => { fn(); closeNav(); };

  const handleEnter = (space) => {
    const entry = {
      id: space.id, name: space.name, team: space.team || selectedTeam,
      ago: 'Just now', initials: space.initials || space.name.slice(0, 2), color: space.color || '#3F3F46',
    };
    const updated = [entry, ...lastVisited.filter(l => l.id !== space.id)].slice(0, 8);
    setLastVisited(updated);
    saveLastVisited(updated);
    onEnterSpace(space);
  };

  let main;
  if (teamPage === 'settings') main = <TeamSettingsPage team={selectedTeam} onToast={onToast}/>;
  else if (teamPage === 'analytics') main = <TeamAnalyticsPage/>;
  else if (teamPage === 'recordings') main = <TeamRecordingsPage onToast={onToast}/>;
  else if (teamPage === 'users') main = <TeamUsersPage onToast={onToast}/>;
  else if (teamPage === 'plan') main = <TeamPlanPage onToast={onToast}/>;
  else if (section === 'last') main = <LastVisitedPanel items={lastVisited} onOpen={item => handleEnter({ id: item.id, name: item.name, isDemo: item.id === 'demo' })} onToast={onToast}/>;
  else if (section === 'live-demo') main = <SpacesListPanel team="Demo" onEnterSpace={s => handleEnter({ ...s, isDemo: true })} onCreateSpace={() => setCreateSpaceOpen(true)} onToast={onToast}/>;
  else main = <SpacesListPanel team={selectedTeam} onEnterSpace={handleEnter} onCreateSpace={() => setCreateSpaceOpen(true)} onToast={onToast}/>;

  return (
    <div className={`spaces-dash ${navOpen ? 'nav-open' : ''}`} data-screen-label="Spaces Dashboard">
      <div className="spaces-nav-backdrop" onClick={closeNav} aria-hidden={!navOpen}/>
      <aside className="spaces-side">
        <div className="spaces-side-logo">
          <img src="assets/spatialchat-logo.png" alt=""/>
          <img src="assets/spatialchat-wordmark.png" alt="SpatialChat" className="spaces-wordmark"/>
          <button className="spaces-side-close" onClick={closeNav} title="Close menu" aria-label="Close menu">
            <Icon.close size={17}/>
          </button>
        </div>
        <nav className="spaces-nav">
          <button className={`spaces-nav-item ${section === 'last' ? 'active' : ''}`} onClick={() => goSection(() => { setSection('last'); setTeamPage(null); })}>
            <Icon.clock size={16}/> Last visited
          </button>
          <button className={`spaces-nav-item ${section === 'live-demo' ? 'active' : ''}`} onClick={() => goSection(() => { setSection('live-demo'); setTeamPage(null); })}>
            <Icon.star size={16}/> Live Demo
          </button>
          <div className="spaces-nav-header">Your teams</div>
          {teams.map(team => (
            <div key={team} className="spaces-team-group">
              <button className="spaces-team-head" onClick={() => setTeamsOpen(t => ({ ...t, [team]: !t[team] }))}>
                <Icon.caretRight size={12} style={{ transform: teamsOpen[team] ? 'rotate(90deg)' : undefined }}/>
                {team}
              </button>
              {teamsOpen[team] && (
                <div className="spaces-team-sub">
                  {['settings', 'analytics', 'recordings', 'users', 'plan'].map((p, i) => {
                    const labels = ['Settings', 'Analytics', 'Recordings', 'Users', 'Plan details'];
                    const icons = [Icon.settings, Icon.chart, Icon.video, Icon.users, Icon.receipt];
                    const Ic = icons[i];
                    return (
                      <button key={p} className={`spaces-sub-item ${teamPage === p && selectedTeam === team ? 'active' : ''}`}
                        onClick={() => goSection(() => { setSelectedTeam(team); setSection('team'); setTeamPage(p); })}>
                        <Ic size={14}/> {labels[i]}{p === 'analytics' && <span className="spaces-beta-sm">BETA</span>}
                      </button>
                    );
                  })}
                </div>
              )}
              <button className={`spaces-nav-item indent ${section === 'team' && selectedTeam === team && !teamPage ? 'active' : ''}`}
                onClick={() => goSection(() => { setSelectedTeam(team); setSection('team'); setTeamPage(null); })}>
                Spaces
              </button>
            </div>
          ))}
          <button className="spaces-new-team" onClick={() => { onToast('New team'); closeNav(); }}>+ New team</button>
        </nav>
      </aside>

      <div className="spaces-main">
        <header className="spaces-header">
          <button className="plat-menu-btn" onClick={() => setNavOpen(true)} title="Open menu" aria-label="Open menu">
            <Icon.menu size={18}/>
          </button>
          <div className="spaces-header-right">
            <button className="plat-hbtn" onClick={onToggleTheme}>{theme === 'light' ? <Icon.moon size={15}/> : <Icon.sun size={15}/>}</button>
            <span className="spaces-user-pill">{user?.initials || 'AS'}</span>
          </div>
        </header>
        <div className="spaces-body">{main}</div>
      </div>

      {createSpaceOpen && (
        <div className="plat-overlay" onClick={() => setCreateSpaceOpen(false)}>
          <div className="plat-modal plat-modal-mid" onClick={e => e.stopPropagation()}>
            <div className="plat-modal-head"><h2>Create Space</h2><button onClick={() => setCreateSpaceOpen(false)}><Icon.close size={16}/></button></div>
            <div className="plat-modal-body">
              <label className="spaces-label">Space name</label>
              <input className="spaces-input" value={newSpaceName} onChange={e => setNewSpaceName(e.target.value)} placeholder="My new space"/>
            </div>
            <div className="plat-modal-foot">
              <button className="plat-cta" onClick={() => { setCreateSpaceOpen(false); onToast(`Space "${newSpaceName || 'New Space'}" created`); setNewSpaceName(''); }}>Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { SpacesDashboard, TEAM_SPACES, loadLastVisited, saveLastVisited });
