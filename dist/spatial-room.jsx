/* global React, Icon, SidePanel, PanelOpenButton, SpaceSettingsModal, RoomPermissionsModal, InviteModal, MeetModal */
const { useState, useEffect, useRef, useCallback } = React;

const ROOM_TYPES = [
  { id: 'stage', name: 'Stage', icon: '🎤', type: 'stage', cap: 12, count: 1 },
  { id: 'spatial', name: 'Spatial', icon: '🔀', type: 'spatial', cap: 50, count: 3 },
  { id: 'workplace', name: 'Workplace', icon: '🖥', type: 'workplace', cap: 25, count: 0 },
  { id: 'meeting', name: 'Meeting', icon: '⊞', type: 'meeting', cap: 25, count: 0 },
];

const MOCK_AVATARS = [
  { id: 'you', name: 'Ethan', x: 50, y: 55, photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&q=80', isYou: true, isOwner: true, speaking: false },
  { id: 'p1', name: 'Priya', x: 35, y: 40, photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&q=80', speaking: true },
  { id: 'p2', name: 'Marco', x: 62, y: 48, photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&q=80' },
  { id: 'p3', name: 'Sarah', x: 45, y: 65, photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&q=80' },
];

const HATS = ['🎉', '👑', '🎓', '🤠', '👨‍🍳', '⛑️'];
const ADD_CONTENT = [
  { id: 'upload', label: 'Upload file', icon: 'upload' },
  { id: 'text', label: 'Text and Link (Beta)', icon: 'text' },
  { id: 'note', label: 'Note', icon: 'doc' },
  { id: 'video', label: 'Video', icon: 'video' },
  { id: 'embed', label: 'Embed iFrame', icon: 'code' },
  { id: 'miro', label: 'Miro whiteboard', icon: 'whiteboard' },
  { id: 'gdocs', label: 'Google Documents', icon: 'globe' },
  { id: 'private', label: 'Private area (Beta)', icon: 'door' },
];

const DEMO_ELEMENTS = [
  { id: 'note1', type: 'note', label: 'Welcome note', x: 25, y: 30, w: 120, h: 80 },
  { id: 'miro1', type: 'miro', label: 'Miro board', x: 70, y: 25, w: 140, h: 90 },
  { id: 'vid1', type: 'video', label: 'Product demo', x: 55, y: 70, w: 160, h: 90 },
];

function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

function SpatialRoom({
  space, roomType = 'spatial', isDemo, theme, onToggleTheme, onLeave, onEnterStage,
  camOn: camOnProp, micOn: micOnProp, onToast, hatsEnabled = false,
}) {
  const [activeRoom, setActiveRoom] = useState(roomType === 'stage' ? 'stage' : 'spatial');
  const [roomsExpanded, setRoomsExpanded] = useState({ [activeRoom]: true });
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const [sidePanelTab, setSidePanelTab] = useState('rooms');
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [camOn, setCamOn] = useState(camOnProp ?? true);
  const [micOn, setMicOn] = useState(micOnProp ?? true);
  const [gridOn, setGridOn] = useState(false);
  const [megaphoneOn, setMegaphoneOn] = useState(false);
  const [broadcastOn, setBroadcastOn] = useState(false);
  const [zoom, setZoom] = useState(73);
  const [zoomPop, setZoomPop] = useState(false);
  const [addPop, setAddPop] = useState(false);
  const [timerOpen, setTimerOpen] = useState(false);
  const [timerMode, setTimerMode] = useState('countdown');
  const [timerVisible, setTimerVisible] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerVal, setTimerVal] = useState(300);
  const [timerInput, setTimerInput] = useState('5:00');
  const [avatars, setAvatars] = useState(isDemo ? MOCK_AVATARS : MOCK_AVATARS.slice(0, 1));
  const [elements, setElements] = useState(isDemo ? DEMO_ELEMENTS : []);
  const [privateAreas, setPrivateAreas] = useState([]);
  const [selectedEl, setSelectedEl] = useState(null);
  const [yourHat, setYourHat] = useState(null);
  const [hatPicker, setHatPicker] = useState(false);
  const [sessionMins, setSessionMins] = useState(120);
  const [searchOpen, setSearchOpen] = useState(false);
  const canvasRef = useRef(null);
  const moveRef = useRef(null);

  const currentRoom = ROOM_TYPES.find(r => r.id === activeRoom) || ROOM_TYPES[1];
  const isSpatial = currentRoom.type === 'spatial' && !gridOn;
  const isStageRoom = currentRoom.type === 'stage';

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setTimerVal(v => timerMode === 'countdown' ? Math.max(0, v - 1) : v + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, timerMode]);

  useEffect(() => {
    const id = setInterval(() => {
      setSessionMins(m => {
        if (m <= 5.17 && m > 5) onToast?.('Your session ends in 5 minutes.');
        return Math.max(0, m - 1/60);
      });
    }, 60000);
    return () => clearInterval(id);
  }, []);

  const handleCanvasClick = useCallback((e) => {
    if (!isSpatial || gridOn) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setAvatars(av => av.map(a => a.isYou ? { ...a, x, y, moving: true } : a));
    clearTimeout(moveRef.current);
    moveRef.current = setTimeout(() => setAvatars(av => av.map(a => ({ ...a, moving: false }))), 600);
  }, [isSpatial, gridOn]);

  const toggleMegaphone = () => {
    setMegaphoneOn(m => {
      if (!m) onToast?.('You are using the Megaphone — everyone can hear you');
      return !m;
    });
  };

  const toggleBroadcast = () => {
    setBroadcastOn(b => !b);
  };

  const addPrivateArea = () => {
    setPrivateAreas(areas => [...areas, { id: Date.now(), x: 40, y: 40, w: 18, h: 14 }]);
    setAddPop(false);
    onToast?.('Private area placed');
  };

  const addElement = (type) => {
    setElements(els => [...els, { id: Date.now(), type, label: type, x: 30 + Math.random() * 40, y: 30 + Math.random() * 30, w: 100, h: 70 }]);
    setAddPop(false);
  };

  const bringToFront = (id) => {
    setElements(els => { const i = els.findIndex(e => e.id === id); if (i < 0) return els; const copy = [...els]; const [el] = copy.splice(i, 1); copy.push(el); return copy; });
    onToast?.('Brought to front');
  };

  const proximityPairs = [];
  if (isSpatial) {
    for (let i = 0; i < avatars.length; i++) {
      for (let j = i + 1; j < avatars.length; j++) {
        if (dist(avatars[i], avatars[j]) < 18) proximityPairs.push([avatars[i].id, avatars[j].id]);
      }
    }
  }

  const formatTimer = (s) => `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;
  const sessionClass = sessionMins <= 5 ? 'critical' : sessionMins <= 10 ? 'warn' : '';

  return (
    <div className={`spatial-room ${sidePanelOpen ? '' : 'panel-closed'} ${menuOpen ? 'menu-open' : ''}`} data-screen-label="Space Room">
      {isDemo && <div className="sr-demo-banner">This is a live demo space — explore freely</div>}
      {broadcastOn && <div className="sr-broadcast-banner">You are broadcasting to all rooms</div>}
      {gridOn && isSpatial && <div className="sr-grid-banner">Grid View — spatial audio paused</div>}

      <div className="sr-topbar">
        <div className="sr-top-left">
          <button className="menu-btn" onClick={() => setMenuOpen(o => !o)}><Icon.menu size={16}/> MENU</button>
          <img src="assets/spatialchat-logo.png" alt="" className="sr-logo-sm"/>
          <span className="sr-plan-pill">Free</span>
          <span className="sr-space-name">{space?.name || 'My Space'} <Icon.user size={10}/> {avatars.length}</span>
        </div>
        <div className="sr-top-right">
          <button className="top-action" onClick={() => setModal('invite')}><Icon.invite size={16}/> INVITE</button>
          <button className="top-action primary" onClick={() => setModal('meet')}><Icon.meet size={16}/> MEET</button>
          <button className="icon-btn" title="Devices"><Icon.cam size={16}/></button>
          <button className="icon-btn sr-avatar-btn" onClick={() => setHatPicker(h => !h)}>A</button>
          <button className="icon-btn" onClick={() => setSearchOpen(s => !s)} title="Search"><Icon.search size={16}/></button>
          <button className="icon-btn" onClick={() => { setSidePanelTab('rooms'); setSidePanelOpen(true); }} title="Hide Rooms"><Icon.user size={16}/></button>
          <button className="icon-btn" onClick={() => { setSidePanelTab('chat'); setSidePanelOpen(true); }} title="Show Chat"><Icon.chat size={16}/></button>
          <button className="icon-btn" onClick={() => { setSidePanelTab('calendar'); setSidePanelOpen(true); }} title="Show Calendar"><Icon.calendar size={16}/></button>
          <button className="icon-btn" onClick={onToggleTheme}>{theme === 'light' ? <Icon.moon size={16}/> : <Icon.sun size={16}/>}</button>
        </div>
      </div>

      {menuOpen && (
        <div className="menu-drawer">
          <div className="menu-drawer-header"><span>Space</span><button onClick={() => setMenuOpen(false)}><Icon.close size={16}/></button></div>
          <button className="menu-drawer-item" onClick={() => { setModal('settings'); setMenuOpen(false); }}><Icon.settings size={16}/> Space Settings</button>
          <button className="menu-drawer-item" onClick={() => { setModal('permissions'); setMenuOpen(false); }}><Icon.shield size={16}/> Room Permissions</button>
          <button className="menu-drawer-item" onClick={() => { setMenuOpen(false); onEnterStage?.(); }} style={{ color: 'var(--brand-indigo)', fontWeight: 600 }}><Icon.broadcast size={16}/> Enter Stage Room</button>
          <button className="menu-drawer-item" onClick={() => { setMenuOpen(false); onLeave?.(); }}><Icon.receipt size={16}/> Plan Details</button>
          <button className="menu-drawer-item danger" onClick={() => { setMenuOpen(false); onLeave?.(); }}><Icon.power size={16}/> Leave Space</button>
        </div>
      )}

      <div className="sr-left-strip">
        {[
          { icon: 'T', tip: 'Stage Title and Description', action: () => onToast?.('Title overlay') },
          { icon: '▦', tip: 'Change Background', action: () => onToast?.('Background picker') },
          { icon: '▶', tip: 'Add Video to Background', action: () => onToast?.('Video background') },
          { icon: '☰', tip: 'Room audio/visual settings', action: () => onToast?.('Room settings') },
          { icon: '👥', tip: 'Queue', action: () => onToast?.('Speaker queue') },
          { icon: <Icon.clock size={16}/>, tip: 'Space Timer', action: () => setTimerOpen(true) },
        ].map((item, i) => (
          <button key={i} className="sr-rail-btn" title={item.tip} onClick={item.action}>{item.icon}</button>
        ))}
      </div>

      <div className="sr-canvas-wrap" ref={canvasRef} onClick={handleCanvasClick}
        style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'center center' }}>
        <div className={`sr-canvas ${currentRoom.type}`}>
          {isSpatial && !gridOn && (
            <>
              {elements.map(el => (
                <div key={el.id} className={`sr-element ${selectedEl === el.id ? 'selected' : ''}`}
                  style={{ left: `${el.x}%`, top: `${el.y}%`, width: el.w, height: el.h }}
                  onClick={e => { e.stopPropagation(); setSelectedEl(el.id); }}
                  onContextMenu={e => { e.preventDefault(); bringToFront(el.id); }}>
                  <span className="sr-el-label">{el.label}</span>
                  {selectedEl === el.id && <button className="sr-bring-front" onClick={() => bringToFront(el.id)}>Bring to Front</button>}
                </div>
              ))}
              {privateAreas.map(pa => (
                <div key={pa.id} className="sr-private-area" style={{ left: `${pa.x}%`, top: `${pa.y}%`, width: `${pa.w}%`, height: `${pa.h}%` }}>
                  <span>🔒 Private Area</span>
                </div>
              ))}
              {avatars.map(av => {
                const near = proximityPairs.some(([a,b]) => a === av.id || b === av.id);
                return (
                  <div key={av.id} className={`sr-avatar ${av.moving ? 'moving' : ''} ${av.speaking ? 'speaking' : ''} ${near ? 'proximity' : ''}`}
                    style={{ left: `${av.x}%`, top: `${av.y}%` }} title={near ? 'Users within this radius can hear each other.' : ''}>
                    {av.isYou && yourHat && hatsEnabled && <span className="sr-hat">{yourHat}</span>}
                    <img src={av.photo} alt={av.name}/>
                    {av.isOwner && <span className="sr-owner-badge">★</span>}
                    <span className="sr-av-name">{av.name}{av.isYou ? ' (you)' : ''}</span>
                  </div>
                );
              })}
            </>
          )}
          {gridOn && (
            <div className="grid-view sr-grid-view">
              {avatars.map(av => (
                <div key={av.id} className={`grid-tile ${av.isYou ? 'you' : ''}`}>
                  <div className="grid-tile-bg" style={{ backgroundImage: `url('${av.photo}')` }}/>
                  <div className="grid-tile-name">{av.name}</div>
                </div>
              ))}
            </div>
          )}
          {isStageRoom && !gridOn && (
            <div className="sr-stage-placeholder">
              <p>Stage room — presentation view</p>
              <button className="sr-become-speaker" onClick={() => onToast?.('Request to speak')}>Become a speaker</button>
            </div>
          )}
        </div>
      </div>

      {timerVisible && timerRunning && (
        <div className="sr-timer-badge">{formatTimer(timerVal)}</div>
      )}

      <SidePanel
        open={sidePanelOpen}
        activeTab={sidePanelTab || 'rooms'}
        onTabChange={tab => { setSidePanelTab(tab); setSidePanelOpen(true); }}
        onClose={() => setSidePanelOpen(false)}
      />

      {isStageRoom ? (
        <div className="sr-bottom-bar stage-mode">
          <button className="sr-speaker-btn" onClick={() => onToast?.('Request to speak')}>Become a speaker</button>
          <button className="sr-bb-btn" onClick={() => onToast?.('Recording')}><Icon.recording size={16}/> Record</button>
          <button className="sr-bb-btn" onClick={() => { setSidePanelTab('chat'); setSidePanelOpen(true); }}><Icon.chat size={16}/> Chat</button>
          <div className="sr-reactions">👍 👏 🔥 🎉 😂 😍 <button>•••</button></div>
          <button className="sr-bb-btn danger" onClick={onLeave}><Icon.power size={16}/> Leave</button>
          <button className="sr-bb-btn" onClick={() => setGridOn(g => !g)}><Icon.grid size={16}/></button>
        </div>
      ) : (
        <div className="sr-bottom-bar spatial-mode">
          <div className="sr-add-wrap">
            <button className="sr-bb-btn" onClick={() => setAddPop(p => !p)}><Icon.plus size={18}/></button>
            {addPop && (
              <div className="sr-add-pop">
                {ADD_CONTENT.map(item => (
                  <button key={item.id} onClick={() => item.id === 'private' ? addPrivateArea() : addElement(item.id)}>
                    {(() => { const Ic = Icon[item.icon] || Icon.plus; return <Ic size={14}/>; })()} {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="sr-bb-btn" onClick={() => onToast?.('Draw')}><Icon.pencil size={16}/></button>
          <button className="sr-bb-btn" onClick={() => onToast?.('Sharing screen…')}><Icon.share size={16}/></button>
          <button className="sr-bb-btn" onClick={() => { setSidePanelTab('chat'); setSidePanelOpen(true); }}><Icon.chat size={16}/></button>
          <button className={`sr-bb-btn ${broadcastOn ? 'broadcast-on' : ''}`} onClick={toggleBroadcast}><Icon.broadcast size={16}/></button>
          <button className="sr-bb-btn" onClick={() => setTimerOpen(true)}><Icon.clock size={16}/></button>
          <button className={`sr-bb-btn ${!camOn ? 'off' : ''}`} onClick={() => setCamOn(c => !c)}>{camOn ? <Icon.cam size={16}/> : <Icon.camOff size={16}/>}</button>
          <button className={`sr-bb-btn ${!micOn ? 'off' : ''}`} onClick={() => setMicOn(m => !m)}>{micOn ? <Icon.mic size={16}/> : <Icon.micOff size={16}/>}</button>
          <button className={`sr-bb-btn ${megaphoneOn ? 'mega-on' : ''}`} onClick={toggleMegaphone}><Icon.megaphone size={16}/></button>
          <button className="sr-bb-btn" onClick={() => setGridOn(g => !g)}><Icon.grid size={16}/></button>
          <button className="sr-bb-btn danger" onClick={onLeave}><Icon.power size={16}/></button>
          <button className="sr-zoom-btn" onClick={() => setZoomPop(z => !z)}>{zoom}%</button>
          {zoomPop && (
            <div className="sr-zoom-pop">
              <button onClick={() => setZoom(z => Math.min(200, z + 10))}>+</button>
              <input type="range" min={50} max={200} value={zoom} onChange={e => setZoom(+e.target.value)}/>
              <button onClick={() => setZoom(z => Math.max(50, z - 10))}>−</button>
            </div>
          )}
        </div>
      )}

      <div className={`sr-session-timer ${sessionClass}`} title="Free plan sessions are limited to 2 hours. Upgrade for unlimited.">
        {Math.floor(sessionMins / 60)}h {String(Math.floor(sessionMins % 60)).padStart(2,'0')}m ⓘ
      </div>

      {timerOpen && (
        <div className="sr-timer-panel">
          <div className="sr-timer-head">Space Timer <button onClick={() => setTimerOpen(false)}><Icon.close size={14}/></button></div>
          <div className="sr-timer-tabs">
            <button className={timerMode === 'countdown' ? 'active' : ''} onClick={() => setTimerMode('countdown')}>Countdown</button>
            <button className={timerMode === 'stopwatch' ? 'active' : ''} onClick={() => setTimerMode('stopwatch')}>Stopwatch</button>
          </div>
          {timerMode === 'countdown' && <input className="sr-timer-input" value={timerInput} onChange={e => setTimerInput(e.target.value)}/>}
          <div className="sr-timer-display">{formatTimer(timerVal)}</div>
          <div className="sr-timer-btns">
            <button onClick={() => { setTimerRunning(true); setTimerVisible(true); }}>Start</button>
            <button onClick={() => setTimerRunning(false)}>Pause</button>
            <button onClick={() => { setTimerVal(timerMode === 'countdown' ? 300 : 0); setTimerRunning(false); }}>Reset</button>
          </div>
          <Toggle label="Visible to all" value={timerVisible} onChange={() => setTimerVisible(v => !v)}/>
        </div>
      )}

      {hatPicker && (
        <div className="sr-hat-picker">
          {HATS.map(h => <button key={h} onClick={() => { setYourHat(h); setHatPicker(false); }}>{h}</button>)}
        </div>
      )}

      {modal === 'settings' && <SpaceSettingsModal onClose={() => setModal(null)} onToast={onToast}/>}
      {modal === 'permissions' && <RoomPermissionsModal onClose={() => setModal(null)} onToast={onToast}/>}
      {modal === 'invite' && <InviteModal onClose={() => setModal(null)} onToast={onToast} spaceName={space?.name}/>}
      {modal === 'meet' && <MeetModal onClose={() => setModal(null)} onToast={onToast} onStart={() => onToast?.('Opening device setup…')}/>}
    </div>
  );
}

function Toggle({ label, value, onChange }) {
  return (
    <label className="sr-timer-vis">
      <input type="checkbox" checked={value} onChange={onChange}/> {label}
    </label>
  );
}

Object.assign(window, { SpatialRoom, ROOM_TYPES });
