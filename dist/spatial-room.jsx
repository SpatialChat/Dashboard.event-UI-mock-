/* global React, Icon */
// Spatial / breakout rooms — stage-matching chrome (side panel + bottom bar)
// Side panel: Chat (group + direct + @mentions) + People only — no Polls / Q&A / captions
// Exactly 4 high-quality portraits (never stage-speaker assets)

const { useState, useEffect, useRef, useCallback } = React;

/** High-res portraits with face-safe crops — not stage speakers */
const ROOM_PORTRAITS = [
  { name: 'Aisha Rahman', photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&h=1200&q=90&crop=faces', role: 'Attendee', focus: 'center 22%' },
  { name: 'Noah Kim', photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&h=1200&q=90&crop=faces', role: 'Host', focus: 'center 18%' },
  { name: 'Sofia Alvarez', photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=1200&h=1200&q=90&crop=faces', role: 'Moderator', focus: 'center 20%' },
  { name: 'Jordan Blake', photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1200&h=1200&q=90&crop=faces', role: 'Attendee', focus: 'center 16%' },
];

const PROXIMITY_LAYOUT = [
  { x: 42, y: 46 },
  { x: 58, y: 44 },
  { x: 40, y: 62 },
  { x: 60, y: 60 },
];

const ROOM_CHAT_SEED = [
  { who: 'Aisha Rahman', time: '3:18pm', photo: ROOM_PORTRAITS[0].photo, text: 'Anyone else heading to the Emerald garden after this?' },
  { who: 'Noah Kim', time: '3:19pm', photo: ROOM_PORTRAITS[1].photo, text: 'Yes — grab me if you want to pair on the workshop exercise.' },
  { who: 'Sofia Alvarez', time: '3:19pm', photo: ROOM_PORTRAITS[2].photo, emoji: '👋' },
  { who: 'Jordan Blake', time: '3:20pm', photo: ROOM_PORTRAITS[3].photo, text: 'Welcome Nest has proximity audio if you want a quieter huddle.' },
];

const ROOM_DM = [
  {
    name: 'Aisha Rahman', photo: ROOM_PORTRAITS[0].photo, last: 'See you in the lounge?', unread: 1,
    thread: [
      { who: 'Aisha Rahman', time: '3:10pm', photo: ROOM_PORTRAITS[0].photo, text: 'See you in the lounge?' },
      { who: 'You', time: '3:11pm', photo: ROOM_PORTRAITS[1].photo, text: 'On my way!' },
    ],
  },
  {
    name: 'Sofia Alvarez', photo: ROOM_PORTRAITS[2].photo, last: 'Can you join Table A?', unread: 1,
    thread: [
      { who: 'Sofia Alvarez', time: '3:05pm', photo: ROOM_PORTRAITS[2].photo, text: 'Can you join Table A for 10 mins?' },
    ],
  },
];

function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

function fourPeople(people) {
  const src = (people && people.length ? people : ROOM_PORTRAITS).slice(0, 4);
  while (src.length < 4) src.push(ROOM_PORTRAITS[src.length % ROOM_PORTRAITS.length]);
  return src.slice(0, 4);
}

function buildAvatars(people, mode) {
  const list = fourPeople(people);
  return list.map((p, i) => ({
    id: i === 0 ? 'you' : `p${i}`,
    name: i === 0 ? 'You' : p.name,
    displayName: i === 0 ? 'You' : p.name,
    photo: p.photo,
    focus: p.focus || 'center 20%',
    role: i === 0 ? 'You' : (p.role || 'Attendee'),
    isYou: i === 0,
    x: PROXIMITY_LAYOUT[i].x,
    y: PROXIMITY_LAYOUT[i].y,
    speaking: i === 1,
  }));
}

function SpatialRoom({
  space, theme, onToggleTheme, onLeave, onEnterStage,
  camOn: camOnProp, micOn: micOnProp, onToast,
}) {
  const roomMode = space?.roomMode || (space?.isDemo ? 'spatial' : 'meeting');
  const isProximity = roomMode === 'proximity';
  const isSpatialFloor = roomMode === 'proximity' || roomMode === 'spatial';

  const [sideOpen, setSideOpen] = useState(true);
  const [tab, setTab] = useState('Chat');
  const [camOn, setCamOn] = useState(camOnProp ?? true);
  const [micOn, setMicOn] = useState(micOnProp ?? true);
  const [raiseHand, setRaiseHand] = useState(false);
  const [toast, setToast] = useState(null);
  const [avatars, setAvatars] = useState(() => buildAvatars(space?.people, roomMode));
  const canvasRef = useRef(null);
  const moveRef = useRef(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    setAvatars(buildAvatars(space?.people, roomMode));
  }, [space?.id, space?.name, roomMode]);

  const showToast = (msg) => {
    setToast(msg);
    onToast?.(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1800);
  };

  const handleCanvasClick = useCallback((e) => {
    if (!isSpatialFloor) return;
    if (e.target.closest('.stage-brand-frame')) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setAvatars(av => av.map(a => a.isYou ? { ...a, x, y, moving: true } : a));
    clearTimeout(moveRef.current);
    moveRef.current = setTimeout(() => setAvatars(av => av.map(a => ({ ...a, moving: false }))), 500);
  }, [isSpatialFloor]);

  const proximityPairs = [];
  const you = avatars.find(a => a.isYou);
  if (isSpatialFloor) {
    const range = isProximity ? 20 : 16;
    for (let i = 0; i < avatars.length; i++) {
      for (let j = i + 1; j < avatars.length; j++) {
        if (dist(avatars[i], avatars[j]) < range) proximityPairs.push([avatars[i].id, avatars[j].id]);
      }
    }
  }

  const hearingCount = you
    ? avatars.filter(a => !a.isYou && dist(you, a) < (isProximity ? 20 : 16)).length
    : 0;

  return (
    <div className={`stage-room room-shell ${sideOpen ? 'panel-open' : 'panel-closed'} ${isProximity ? 'is-proximity-room' : ''}`} data-screen-label="Breakout room">
      <div className="stage-nav">
        <div className="stage-nav-logo">
          <img className="mark" src="assets/spatialchat-logo.png" alt=""/>
          <img className="word" src="assets/spatialchat-wordmark.png" alt="SpatialChat"/>
        </div>
        <div className="stage-nav-tabs">
          <button type="button" className="stage-nav-tab" onClick={() => onEnterStage?.()}>Stage</button>
          <button type="button" className="stage-nav-tab active">{space?.name || 'Room'}</button>
          <button type="button" className="stage-nav-tab" onClick={() => onEnterStage?.()}>Rooms</button>
        </div>
        <div className="stage-nav-spacer"/>
        <div className="stage-nav-actions">
          <button
            type="button"
            className={`stage-chat-toggle ${sideOpen && tab === 'Chat' ? 'active' : ''}`}
            onClick={() => {
              if (sideOpen && tab === 'Chat') setSideOpen(false);
              else { setTab('Chat'); setSideOpen(true); }
            }}
            title={sideOpen && tab === 'Chat' ? 'Close chat' : 'Open chat'}
            aria-label={sideOpen && tab === 'Chat' ? 'Close chat panel' : 'Open chat panel'}
            aria-pressed={sideOpen && tab === 'Chat'}
          >
            <Icon.chat size={18}/>
            <span className="stage-chat-unread" aria-label="3 unread messages">3</span>
          </button>
          <span className="stage-attendee-pill"><Icon.user size={13}/> {avatars.length} here</span>
          <button className="icon-btn" onClick={onToggleTheme} title="Toggle theme">
            {theme === 'light' ? <Icon.moon size={18}/> : <Icon.sun size={18}/>}
          </button>
        </div>
      </div>

      <div className="stage-body">
        <div className="stage-stage-area">
          <div
            className={`room-avatar-area ${isProximity ? 'proximity' : roomMode}`}
            ref={canvasRef}
            onClick={handleCanvasClick}
          >
            {isProximity && (
              <div className="room-prox-banner">
                <Icon.megaphone size={14}/>
                Proximity audio — move closer to hear others · {hearingCount} in range
              </div>
            )}

            {isSpatialFloor ? (
              <div className={`room-floor-layer ${isProximity ? 'proximity-floor' : 'spatial-floor'}`}>
                {isProximity && you && (
                  <div className="room-audio-ring" style={{ left: `${you.x}%`, top: `${you.y}%` }} title="People inside this ring can hear you"/>
                )}
                {avatars.map(av => {
                  const near = proximityPairs.some(([a, b]) => a === av.id || b === av.id);
                  const inRange = you && !av.isYou && dist(you, av) < (isProximity ? 20 : 16);
                  return (
                    <div
                      key={av.id}
                      className={`room-person ${av.moving ? 'moving' : ''} ${av.speaking ? 'speaking' : ''} ${near || inRange ? 'proximity' : ''} ${av.isYou ? 'is-you' : ''}`}
                      style={{ left: `${av.x}%`, top: `${av.y}%` }}
                      title={inRange ? 'Within hearing range' : av.displayName}
                    >
                      <img src={av.photo} alt={av.displayName} style={{ objectPosition: av.focus }}/>
                      <span className="room-person-name">{av.isYou ? 'You' : av.name.split(' ')[0]}</span>
                    </div>
                  );
                })}
                {isProximity && (
                  <div className="room-prox-hint">Click anywhere to walk · huddle with nearby people</div>
                )}
              </div>
            ) : (
              <div className="room-face-grid">
                {avatars.map(av => (
                  <div key={av.id} className={`room-face-tile ${av.speaking ? 'speaking' : ''} ${av.isYou ? 'you' : ''}`}>
                    <img className="room-face-img" src={av.photo} alt={av.displayName} style={{ objectPosition: av.focus }}/>
                    <span className="room-face-name">
                      <span className={`mic-ico ${av.isYou && !micOn ? 'muted' : ''}`}>
                        {(av.isYou ? micOn : true) ? <Icon.mic size={12}/> : <Icon.micOff size={12}/>}
                      </span>
                      {av.isYou ? 'You' : av.name}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {sideOpen && (
          <div className="stage-side">
            <div className="stage-side-tabs">
              {['Chat', 'People'].map(t => (
                <button key={t} type="button" className={`stage-side-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                  {t}
                  {t === 'Chat' && <span className="tab-badge">3</span>}
                  {t === 'People' && <span className="tab-badge">{avatars.length}</span>}
                </button>
              ))}
              <button type="button" className="stage-side-close" onClick={() => setSideOpen(false)} title="Close panel" aria-label="Close side panel">
                <Icon.caretRight size={16}/>
              </button>
            </div>
            <div className="stage-side-body">
              {tab === 'Chat' && <RoomChat showToast={showToast} people={avatars.filter(a => !a.isYou)}/>}
              {tab === 'People' && <RoomPeople people={avatars} showToast={showToast}/>}
            </div>
          </div>
        )}
      </div>

      <div className="stage-controls">
        <span className="stage-timer">{isProximity ? 'Proximity' : 'Breakout'}</span>
        <div className="stage-controls-cluster">
          <button type="button" className={`stage-cbtn ${micOn ? 'on' : ''}`} onClick={() => { setMicOn(m => !m); showToast(micOn ? 'Mic muted' : 'Mic on'); }}>
            <span className="stage-cbtn-ico">{micOn ? <Icon.mic size={18}/> : <Icon.micOff size={18}/>}</span>
            <span className="stage-cbtn-label">Mic</span>
          </button>
          <button type="button" className={`stage-cbtn ${camOn ? 'on' : ''}`} onClick={() => { setCamOn(c => !c); showToast(camOn ? 'Camera off' : 'Camera on'); }}>
            <span className="stage-cbtn-ico">{camOn ? <Icon.cam size={18}/> : <Icon.camOff size={18}/>}</span>
            <span className="stage-cbtn-label">Camera</span>
          </button>
          <button type="button" className="stage-cbtn" onClick={() => showToast('Sharing your screen…')}>
            <span className="stage-cbtn-ico"><Icon.screenShare size={18}/></span>
            <span className="stage-cbtn-label">Share</span>
          </button>
          <button type="button" className={`stage-cbtn stage-raise ${raiseHand ? 'on' : ''}`} onClick={() => { setRaiseHand(r => !r); showToast(raiseHand ? 'Hand lowered' : 'Hand raised'); }}>
            <span className="stage-cbtn-ico">✋</span>
            <span className="stage-cbtn-label">Hand</span>
          </button>
          <button type="button" className="stage-cbtn" onClick={() => { setTab('Chat'); setSideOpen(true); }}>
            <span className="stage-cbtn-ico"><Icon.chat size={18}/></span>
            <span className="stage-cbtn-label">Chat</span>
          </button>
          <button type="button" className="stage-cbtn danger" onClick={onLeave}>
            <span className="stage-cbtn-ico"><Icon.power size={18}/></span>
            <span className="stage-cbtn-label">Leave</span>
          </button>
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function RoomChat({ showToast, people }) {
  const [draft, setDraft] = useState('');
  const [mode, setMode] = useState('group');
  const [dmTo, setDmTo] = useState(null);
  const [msgs, setMsgs] = useState(ROOM_CHAT_SEED);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [picker, setPicker] = useState(null);
  const threadRef = useRef(null);
  useEffect(() => { if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight; }, [msgs]);

  const EMOJIS = ['👍', '❤️', '🔥', '🎉', '😮', '😂', '👏', '🙌'];
  const mentionables = (people || []).map(p => ({ name: p.name, photo: p.photo }));
  const youPhoto = ROOM_PORTRAITS[1].photo;

  const send = () => {
    if (!draft.trim()) return;
    setMsgs(m => [...m, { who: 'You', time: 'now', photo: youPhoto, text: draft.trim() }]);
    setDraft('');
    setMentionOpen(false);
  };

  const insertMention = (name) => {
    const base = draft.replace(/@[\w]*$/, '').trimEnd();
    setDraft(`${base ? `${base} ` : ''}@${name.split(' ')[0]} `);
    setMentionOpen(false);
  };

  return (
    <>
      <div className="stage-chat-seg">
        <button type="button" className={`stage-chat-seg-btn ${mode === 'group' ? 'active' : ''}`} onClick={() => { setMode('group'); setDmTo(null); }}>Group chat</button>
        <button type="button" className={`stage-chat-seg-btn ${mode === 'direct' ? 'active' : ''}`} onClick={() => setMode('direct')}>
          Direct <span className="stage-chat-seg-badge">2</span>
        </button>
      </div>
      {mode === 'direct' && !dmTo ? (
        <div className="stage-chat-thread">
          {ROOM_DM.map(p => (
            <button key={p.name} type="button" className="stage-dm-row" onClick={() => setDmTo(p)}>
              <span className="stage-msg-av" style={{ backgroundImage: `url('${p.photo}')` }}/>
              <span className="stage-dm-info">
                <span className="stage-dm-name">{p.name}</span>
                <span className="stage-dm-last">{p.last}</span>
              </span>
              {p.unread > 0 && <span className="stage-chat-seg-badge">{p.unread}</span>}
            </button>
          ))}
        </div>
      ) : (
        <div className="stage-chat-thread" ref={threadRef}>
          {mode === 'direct' && dmTo && (
            <button type="button" className="stage-dm-back" onClick={() => setDmTo(null)}>
              <Icon.caretRight size={13} style={{ transform: 'rotate(180deg)' }}/> {dmTo.name}
            </button>
          )}
          {(mode === 'direct' && dmTo ? dmTo.thread : msgs).map((m, i) => (
            <div key={i} className="stage-msg">
              <span className="stage-msg-av" style={{ backgroundImage: `url('${m.photo}')` }}/>
              <div className="stage-msg-body">
                <div className="stage-msg-head"><span className="stage-msg-name">{m.who}</span><span className="stage-msg-time">{m.time}</span></div>
                {m.text && <div className="stage-msg-text">{m.text}</div>}
                {m.emoji && <div className="stage-msg-emoji">{m.emoji}</div>}
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="stage-composer">
        {mentionOpen && (
          <div className="stage-picker room-mention-picker">
            {mentionables.slice(0, 4).map(p => (
              <button key={p.name} type="button" className="room-mention-row" onClick={() => insertMention(p.name)}>
                <img src={p.photo} alt=""/>
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        )}
        {picker === 'emoji' && (
          <div className="stage-picker">
            {EMOJIS.map(e => (
              <button key={e} type="button" className="stage-picker-emoji" onClick={() => {
                setMsgs(m => [...m, { who: 'You', time: 'now', photo: youPhoto, emoji: e }]);
                setPicker(null);
              }}>{e}</button>
            ))}
          </div>
        )}
        <div className="stage-composer-box">
          <input
            placeholder={mode === 'direct' && dmTo ? `Message ${dmTo.name}…` : 'Contribute to the discussion!'}
            value={draft}
            onChange={e => {
              const v = e.target.value;
              setDraft(v);
              setMentionOpen(/@[\w]*$/.test(v));
            }}
            onKeyDown={e => { if (e.key === 'Enter') send(); }}
          />
          <div className="stage-composer-tools">
            <button
              type="button"
              className={`stage-composer-tool ${mentionOpen ? 'on' : ''}`}
              title="Mention"
              onClick={() => setMentionOpen(o => !o)}
            ><span style={{ fontWeight: 700 }}>@</span></button>
            <button type="button" className={`stage-composer-tool ${picker === 'emoji' ? 'on' : ''}`} title="Emoji" onClick={() => setPicker(picker === 'emoji' ? null : 'emoji')}><Icon.emoji size={16}/></button>
          </div>
          <button type="button" className="stage-composer-send" onClick={send}><Icon.send size={15}/></button>
        </div>
      </div>
    </>
  );
}

function RoomPeople({ people, showToast }) {
  return (
    <div className="people-panel">
      <div className="people-panel-count"><Icon.user size={13}/> {people.length} in this room</div>
      {people.map(p => (
        <div key={p.id} className="people-prow">
          <span className="people-pava" style={{ backgroundImage: `url('${p.photo}')` }}/>
          <div className="people-pinfo">
            <div className="people-pname">{p.isYou ? 'You' : p.name}</div>
            <div className="people-prole">{p.role || (p.isYou ? 'You' : 'Attendee')}</div>
          </div>
          {!p.isYou && (
            <button type="button" className="people-pdm" title="Direct message" onClick={() => showToast(`Direct message to ${p.name}`)}><Icon.send size={14}/></button>
          )}
        </div>
      ))}
    </div>
  );
}

Object.assign(window, { SpatialRoom, ROOM_PORTRAITS });
