/* global React, ReactDOM, Icon, SidePanel, PanelOpenButton, BottomBar, PlatformDashboard, StageRoom,
          useTweaks, TweaksPanel, TweakSection, TweakRadio, TweakColor, TweakToggle,
          LoginScreen, getSession, DeviceSetupScreen, SpatialRoom */

const { useState: useAppState, useEffect: useAppEffect, useRef: useAppRef } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "light",
  "accent": "#5B5BF5",
  "panelStyle": "theme",
  "scene": "lobby"
} /*EDITMODE-END*/;

const SCENES = [
  { id: 'lobby', label: 'Welcome lobby' },
  { id: 'stage', label: 'Stage room' },
  { id: 'spatial', label: 'Spatial field' },
  { id: 'workplace', label: 'Workplace' },
  { id: 'empty', label: 'Empty grid' },
];

const GRID_PARTICIPANTS = [
  { name: 'Riddhik', photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=600&q=80', muted: false },
  { name: 'Priya', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&q=80', muted: false },
  { name: 'Marco', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&q=80', muted: true },
  { name: 'Sarah', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=600&q=80', muted: false },
  { name: 'Diego', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80', muted: false },
  { name: 'Amelia', photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80', muted: true },
];

const SPACE_BGS = {
  myspace: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80',
  demo: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80',
  thinkies: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80',
};

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [user, setUser] = useAppState(() => getSession());
  const [authReady, setAuthReady] = useAppState(false);
  const [view, setView] = useAppState('dashboard');
  const [dashMode, setDashMode] = useAppState('platform');
  const [pendingJoin, setPendingJoin] = useAppState(null);
  const [deviceSettings, setDeviceSettings] = useAppState(null);
  const [activeSpace, setActiveSpace] = useAppState(null);
  const [useSpatialRoom, setUseSpatialRoom] = useAppState(true);
  const [keepSettingsPrompt, setKeepSettingsPrompt] = useAppState(false);
  const [sidePanelTab, setSidePanelTab] = useAppState('rooms');
  const [sidePanelOpen, setSidePanelOpen] = useAppState(true);
  const [userMenuOpen, setUserMenuOpen] = useAppState(false);
  const [menuDrawerOpen, setMenuDrawerOpen] = useAppState(false);
  const [camOn, setCamOn] = useAppState(false);
  const [micOn, setMicOn] = useAppState(false);
  const [gridOn, setGridOn] = useAppState(false);
  const [toast, setToast] = useAppState(null);
  const userMenuRef = useAppRef(null);
  const toastTimerRef = useAppRef(null);

  useAppEffect(() => {
    const session = getSession();
    if (session) { setUser(session); setView('dashboard'); }
    setAuthReady(true);
  }, []);

  useAppEffect(() => { document.documentElement.setAttribute('data-theme', t.theme); }, [t.theme]);

  useAppEffect(() => {
    document.documentElement.style.setProperty('--brand-indigo', t.accent);
    const hex = t.accent.replace('#', '');
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const darken = (c) => Math.max(0, Math.round(c * 0.85));
    document.documentElement.style.setProperty('--brand-indigo-hover', `rgb(${darken(r)}, ${darken(g)}, ${darken(b)})`);
  }, [t.accent]);

  useAppEffect(() => {
    if (t.panelStyle === 'theme') {
      document.documentElement.style.setProperty('--panel-bg', t.theme === 'dark' ? '#1F1F23' : '#FFFFFF');
      document.documentElement.style.setProperty('--panel-text', t.theme === 'dark' ? '#ECECEE' : '#0A0A0A');
      document.documentElement.style.setProperty('--panel-text-secondary', t.theme === 'dark' ? '#A1A1A8' : '#6B6B72');
      document.documentElement.style.setProperty('--panel-bg-hover', t.theme === 'dark' ? '#2A2A30' : '#F7F7F8');
      document.documentElement.style.setProperty('--panel-border', t.theme === 'dark' ? 'rgba(255,255,255,0.05)' : '#E8E8EB');
    } else {
      ['--panel-bg', '--panel-text', '--panel-text-secondary', '--panel-bg-hover', '--panel-border'].forEach(p => document.documentElement.style.removeProperty(p));
    }
  }, [t.panelStyle, t.theme]);

  useAppEffect(() => {
    if (!userMenuOpen) return;
    const onDown = (e) => { if (!userMenuRef.current?.contains(e.target)) setUserMenuOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [userMenuOpen]);

  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 1800);
  };

  const toggleTheme = () => setTweak('theme', t.theme === 'light' ? 'dark' : 'light');

  const requestJoin = (space, opts = {}) => {
    setActiveSpace(space);
    if (opts.keepSettings && deviceSettings) {
      setKeepSettingsPrompt(true);
      setPendingJoin(space);
      setView('device-setup');
    } else {
      setKeepSettingsPrompt(!!opts.keepSettings);
      setPendingJoin(space);
      setView('device-setup');
    }
  };

  const completeJoin = (settings) => {
    setDeviceSettings(settings);
    setPendingJoin(null);
    setKeepSettingsPrompt(false);
    if (activeSpace?.stage) setView('stage');
    else { setUseSpatialRoom(true); setView('room'); }
  };

  const handleEnterRoom = (space) => {
    setActiveSpace(space);
    requestJoin(space);
  };

  const handleLogin = (u) => { setUser(u); setView('dashboard'); };

  if (!authReady) return null;

  if (!user) {
    return (
      <>
        <LoginScreen onLogin={handleLogin}/>
        <TweaksUI tweaks={t} setTweak={setTweak}/>
      </>
    );
  }

  if (view === 'device-setup') {
    return (
      <>
        <DeviceSetupScreen
          spaceName={pendingJoin?.name || activeSpace?.name}
          spaceBg={SPACE_BGS[pendingJoin?.id || activeSpace?.id]}
          keepSettings={keepSettingsPrompt && deviceSettings}
          onKeepSettings={(skip) => {
            if (skip === false) setKeepSettingsPrompt(false);
            else completeJoin(deviceSettings);
          }}
          onJoin={(settings) => completeJoin(settings)}
          onCancel={() => { setPendingJoin(null); setView('dashboard'); }}
        />
        <TweaksUI tweaks={t} setTweak={setTweak}/>
      </>
    );
  }

  if (view === 'dashboard') {
    return (
      <>
        <PlatformDashboard
          dashMode={dashMode}
          onDashModeChange={setDashMode}
          user={user}
          onEnterRoom={handleEnterRoom}
          theme={t.theme}
          onToggleTheme={toggleTheme}
        />
        <TweaksUI tweaks={t} setTweak={setTweak}/>
      </>
    );
  }

  if (view === 'stage') {
    return (
      <>
        <StageRoom
          theme={t.theme}
          onToggleTheme={toggleTheme}
          onLeave={() => setView('dashboard')}
          onRequestJoin={(space) => requestJoin(space || activeSpace, { keepSettings: true })}
        />
        <TweaksUI tweaks={t} setTweak={setTweak}/>
      </>
    );
  }

  if (view === 'room' && useSpatialRoom) {
    return (
      <>
        <SpatialRoom
          space={activeSpace}
          isDemo={activeSpace?.isDemo || activeSpace?.id === 'demo'}
          theme={t.theme}
          onToggleTheme={toggleTheme}
          camOn={deviceSettings?.camOn}
          micOn={deviceSettings?.micOn}
          onLeave={() => setView('dashboard')}
          onEnterStage={() => setView('stage')}
          onToast={showToast}
          hatsEnabled={activeSpace?.isDemo || activeSpace?.id === 'demo'}
        />
        {toast && <div className="toast">{toast}</div>}
        <TweaksUI tweaks={t} setTweak={setTweak}/>
      </>
    );
  }

  return (
    <div className={`app ${sidePanelOpen ? '' : 'panel-closed'} ${menuDrawerOpen ? 'menu-open' : ''}`}>
      <div className="room-canvas" data-screen-label="Main room" data-scene={t.scene}>
        <div className="room-bg"/><div className="room-podium"/><RoomDecor/>
        {t.scene === 'stage' && <><div className="stage-neon stage-neon-1"/><div className="stage-neon stage-neon-2"/><div className="stage-neon stage-neon-3"/></>}
        {!gridOn && t.scene !== 'empty' && (
          <div className="room-avatar-wrap">
            <div className="room-avatar">R<div className={`room-avatar-mic ${micOn ? '' : 'muted'}`}>{micOn ? <Icon.mic size={12}/> : <Icon.micOff size={12}/>}</div></div>
            <div className="room-avatar-name">Riddhik</div>
          </div>
        )}
        {gridOn && (
          <div className="grid-view">
            {GRID_PARTICIPANTS.map((p, i) => (
              <div key={p.name} className={`grid-tile ${i === 0 ? 'you' : ''}`}>
                <div className="grid-tile-bg" style={{ backgroundImage: `url('${p.photo}')` }}/>
                <div className="grid-tile-name">{p.name}{i === 0 ? ' (you)' : ''}</div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="topbar">
        <div className="topbar-cluster">
          <button className="menu-btn" onClick={() => setMenuDrawerOpen(o => !o)}><Icon.menu size={16}/> MENU</button>
          <div className="space-tag">
            <span className="space-tag-avatar"><img src="assets/spatialchat-logo.png" alt=""/></span>
            <span className="space-tag-name"><img src="assets/spatialchat-wordmark.png" alt="SpatialChat"/></span>
            <span className="space-tag-room">{activeSpace?.name || "Riddhik's Space"}</span>
          </div>
        </div>
        <div className="topbar-cluster">
          <button className="icon-btn" onClick={toggleTheme}>{t.theme === 'light' ? <Icon.moon size={18}/> : <Icon.sun size={18}/>}</button>
          <button className="icon-btn" onClick={() => setView('dashboard')}><Icon.grid size={18}/></button>
        </div>
      </div>
      <SidePanel
        open={sidePanelOpen}
        activeTab={sidePanelTab}
        onTabChange={tab => { setSidePanelTab(tab); setSidePanelOpen(true); }}
        onClose={() => setSidePanelOpen(false)}
      />
      <BottomBar camOn={camOn} micOn={micOn} gridOn={gridOn}
        onToggleCam={() => { setCamOn(c => !c); showToast(camOn ? 'Camera off' : 'Camera on'); }}
        onToggleMic={() => { setMicOn(m => !m); showToast(micOn ? 'Mic muted' : 'Mic on'); }}
        onToggleGrid={() => setGridOn(g => !g)}
        onLeave={() => { showToast('Left space'); setTimeout(() => setView('dashboard'), 400); }}
        onOpenChat={() => { setSidePanelTab('chat'); setSidePanelOpen(true); }}
        onToast={showToast}/>
      {toast && <div className="toast">{toast}</div>}
      <TweaksUI tweaks={t} setTweak={setTweak}/>
    </div>
  );
}

function RoomDecor() {
  return (
    <svg className="room-decor" viewBox="0 0 120 100" preserveAspectRatio="none">
      <path d="M30 20 Q30 10 40 10 L80 10 Q90 10 90 20 L90 55 Q90 60 85 60 L35 60 Q30 60 30 55 Z" fill="rgba(0,0,0,0.04)" stroke="rgba(0,0,0,0.08)" strokeWidth="0.5"/>
    </svg>
  );
}

function TweaksUI({ tweaks, setTweak }) {
  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Theme"/>
      <TweakRadio label="Mode" value={tweaks.theme} options={['light', 'dark']} onChange={v => setTweak('theme', v)}/>
      <TweakColor label="Accent" value={tweaks.accent} options={['#5B5BF5', '#7C3AED', '#0EA5E9', '#16A34A', '#F97316']} onChange={v => setTweak('accent', v)}/>
      <TweakSection label="Room scene"/>
      <TweakRadio label="Scene" value={tweaks.scene} options={SCENES.map(s => s.id)} onChange={v => setTweak('scene', v)}/>
    </TweaksPanel>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
