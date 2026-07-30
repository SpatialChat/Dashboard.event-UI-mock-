/* global React, ReactDOM, Icon */
// Stage Room — live broadcast experience (Goldcast / 6sense / Livestorm style)
// Speaker tiles, side panel (Chat/Messages/Q&A/Poll/Media/Docs), live captions
// with language, on-stage Q&A + polls, recording w/ quality + clips + share,
// and brand background switching.

const { useState: useStageState, useEffect: useStageFx, useRef: useStageRef } = React;

const PREVIEW_PHOTO = './assets/jake-thompson.jpg';

const SPEAKERS = [
  { name: 'Jake Thompson', role: 'Host', photo: PREVIEW_PHOTO, focus: 'center 20%', muted: false },
  { name: 'Emily Parker', role: 'Speaker', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800&q=80', focus: 'center 22%', muted: false },
  { name: 'Chris Walker', role: 'Speaker', photo: './assets/chris-meeting-attendee.jpg', focus: 'center center', muted: false },
  { name: 'Natalie Brooks', role: 'Speaker', photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&q=80', focus: 'center 18%', muted: false },
];

const STAGE_BGS = [
  {
    id: 'spatial',
    name: 'SpatialChat',
    swatch: 'linear-gradient(145deg,#0E5F6B 0%,#0A3A44 55%,#072830 100%)',
    logo: 'assets/brands/spatialchat-wordmark-white.png',
    logoColor: 'assets/brands/spatialchat-wordmark.png',
    watermarkH: 30,
  },
  {
    id: 'hp',
    name: 'HP',
    swatch: '#0096D6',
    logo: 'assets/brands/hp-white.svg',
    logoColor: 'assets/brands/hp.svg',
    watermarkH: 38,
  },
  {
    id: 'sony',
    name: 'Sony',
    swatch: '#0A0A0A',
    logo: 'assets/brands/sony-white.svg',
    logoColor: 'assets/brands/sony.svg',
    watermarkH: 28,
  },
  {
    id: 'stanford',
    name: 'Stanford',
    swatch: '#8C1515',
    logo: 'assets/brands/stanford-white.svg',
    logoColor: 'assets/brands/stanford.svg',
    watermarkH: 34,
  },
  {
    id: 'accenture',
    name: 'Accenture',
    swatch: '#000000',
    logo: 'assets/brands/accenture-white.svg',
    logoColor: 'assets/brands/accenture.svg',
    watermarkH: 34,
  },
];

const CANVAS_BACKGROUNDS = [
  { id: 'ocean', name: 'Ocean', value: 'linear-gradient(145deg,#0F7885 0%,#0B4C59 48%,#072D37 100%)' },
  { id: 'midnight', name: 'Midnight', value: 'linear-gradient(145deg,#18233A 0%,#0C1220 58%,#070A11 100%)' },
  { id: 'cobalt', name: 'Cobalt', value: 'linear-gradient(145deg,#3156D9 0%,#17388D 52%,#0D1E53 100%)' },
  { id: 'aurora', name: 'Aurora', value: 'linear-gradient(135deg,#075E54 0%,#087F8C 42%,#4338A8 100%)' },
  { id: 'violet', name: 'Violet', value: 'linear-gradient(145deg,#7C3AED 0%,#4C1D95 52%,#25104E 100%)' },
  { id: 'sunset', name: 'Sunset', value: 'linear-gradient(135deg,#EA580C 0%,#BE185D 52%,#5B174B 100%)' },
  { id: 'crimson', name: 'Crimson', value: 'linear-gradient(145deg,#B42336 0%,#781A2A 55%,#390C17 100%)' },
  { id: 'forest', name: 'Forest', value: 'linear-gradient(145deg,#35715B 0%,#1C493B 52%,#0C241D 100%)' },
  { id: 'graphite', name: 'Graphite', value: 'linear-gradient(145deg,#343840 0%,#1B1E24 55%,#0C0E12 100%)' },
  { id: 'indigo', name: 'Indigo', value: 'linear-gradient(145deg,#4F46E5 0%,#312E81 52%,#17133F 100%)' },
  { id: 'bronze', name: 'Bronze', value: 'linear-gradient(145deg,#8A6741 0%,#4F3824 54%,#21170F 100%)' },
  { id: 'electric', name: 'Electric', value: 'radial-gradient(circle at 20% 15%,#116E8A 0%,transparent 38%),radial-gradient(circle at 82% 78%,#4938A8 0%,transparent 42%),#0A1724' },
];

const LANGUAGES = [
  { id: 'en', name: 'English', native: 'English' },
  { id: 'es', name: 'Spanish', native: 'Español' },
  { id: 'fr', name: 'French', native: 'Français' },
  { id: 'de', name: 'German', native: 'Deutsch' },
  { id: 'ja', name: 'Japanese', native: '日本語' },
  { id: 'pt', name: 'Portuguese', native: 'Português' },
];

const CAPTION_LINES = {
  en: [
    { who: 'Jake Thompson', text: "So the biggest shift we've seen this year is teams treating events as a channel, not a one-off." },
    { who: 'Emily Parker', text: "Exactly — and the data backs it up. Repeat attendance is up almost forty percent." },
    { who: 'Jake Thompson', text: "Right. And that's where the engagement tooling really starts to pay off." },
    { who: 'Emily Parker', text: "Polls, Q&A, breakout rooms — every interaction becomes a signal you can act on." },
  ],
  es: [
    { who: 'Jake Thompson', text: "El mayor cambio este año es que los equipos tratan los eventos como un canal, no algo único." },
    { who: 'Emily Parker', text: "Exacto, y los datos lo confirman. La asistencia recurrente subió casi cuarenta por ciento." },
  ],
};

const QUALITIES = [
  { id: '720', name: '720p', sub: 'HD · smaller files', badge: 'HD' },
  { id: '1080', name: '1080p', sub: 'Full HD · recommended', badge: 'HD' },
  { id: '4k', name: '2160p', sub: 'Ultra HD · 4K master', badge: '4K' },
];

const SHARE_DESTS = [
  { id: 'youtube', name: 'YouTube', sub: 'Upload as Short', color: '#FF0000', mark: '▶' },
  { id: 'x', name: 'X', sub: 'Post to timeline', color: '#111', mark: '𝕏' },
  { id: 'download', name: 'Download', sub: 'MP4 to your device', color: '#5B5BF5', mark: '↓' },
];

const SIDE_TABS = ['Chat', 'People', 'Q&A', 'Polls'];

const AGENDA = [
  { time: '2:30pm', dur: '15 min', title: 'Doors open & networking', speaker: 'Lounge', tag: 'Pre-show', done: true },
  { time: '2:45pm', dur: '15 min', title: 'Welcome & housekeeping', speaker: 'Jake Thompson', tag: 'Opening', done: true },
  { time: '3:00pm', dur: '30 min', title: 'Keynote — Events as a channel, not a one-off', speaker: 'Emily Parker', tag: 'Keynote', live: true },
  { time: '3:30pm', dur: '25 min', title: 'Panel — Turning dwell into participation', speaker: 'Chris Walker, Natalie Brooks', tag: 'Panel' },
  { time: '3:55pm', dur: '20 min', title: 'Live Q&A with the speakers', speaker: 'All speakers', tag: 'Q&A' },
  { time: '4:15pm', dur: '15 min', title: 'Sponsor spotlight — HP Studio', speaker: 'HP', tag: 'Sponsor' },
  { time: '4:30pm', dur: '30 min', title: 'Breakouts — Pick a room', speaker: 'Self-serve', tag: 'Breakout' },
];

const SPONSORS = [
  { name: 'HP', tier: 'Title sponsor', logo: 'assets/brands/hp.svg', color: '#0096D6', blurb: 'Powering the studio behind every broadcast.' },
  { name: 'Sony', tier: 'Stage sponsor', logo: 'assets/brands/sony.svg', color: '#0A0A0A', blurb: 'Cinema-grade audio for hybrid events.' },
  { name: 'Stanford', tier: 'Academic partner', logo: 'assets/brands/stanford.svg', color: '#8C1515', blurb: 'Research and learning community sponsor.' },
];

const DM_PEOPLE = [
  { name: 'Emily Parker', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&q=80', last: 'Great session — let\u2019s sync after', unread: 1,
    thread: [
      { who: 'Emily Parker', time: '3:02pm', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&q=80', text: 'Loved your point on dwell time!' },
      { who: 'You', time: '3:04pm', photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&q=80', text: 'Thanks Emily — slides coming your way.' },
    ] },
  { name: 'David Carter', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&q=80', last: 'Can you share the recording?', unread: 1,
    thread: [
      { who: 'David Carter', time: '2:58pm', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&q=80', text: 'Can you share the recording afterwards?' },
    ] },
  { name: 'Sarah Johnson', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&q=80', last: 'Voted 👍', unread: 0,
    thread: [
      { who: 'Sarah Johnson', time: '2:50pm', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&q=80', text: 'Voted 👍' },
    ] },
];

const CHAT_SEED = [
  { who: 'Lauren Mitchell', time: '3:13pm', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&q=80', emoji: '😮' },
  { who: 'Brian Foster', time: '3:13pm', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&q=80', text: 'Excellent presentation guys. Really am going to walk away feeling like I learned something.' },
  { who: 'Megan Collins', time: '3:14pm', photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&q=80', emoji: '🔥🔥🔥🔥' },
  { who: 'Kevin Morgan', time: '3:14pm', photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&q=80', text: 'What would you recommend for someone just getting into content creation?' },
  { who: 'Rachel Sullivan', time: '3:15pm', photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80&q=80', text: 'Customer testimonials are a great place to start tbh… success always resonates well.' },
];

const QA_SEED = [
  { id: 1, q: 'How do you measure ROI on a virtual event versus an in-person one?', who: 'Kevin Morgan', votes: 24, onstage: false },
  { id: 2, q: 'What integrations do you support for pushing leads into our CRM?', who: 'Ashley Bennett', votes: 18, onstage: false },
  { id: 3, q: 'Can attendees rewatch sessions on demand afterwards?', who: 'Samuel Green', votes: 12, onstage: false },
  { id: 4, q: 'Any tips for keeping energy up in a 3-hour event?', who: 'Megan Collins', votes: 7, onstage: false },
];

const POLL = {
  q: 'What marketing channel is most effective for your business?',
  opts: [
    { id: 'a', label: 'Video marketing', votes: 142 },
    { id: 'b', label: 'Webinars', votes: 98 },
    { id: 'c', label: 'Content marketing', votes: 76 },
    { id: 'd', label: 'Partner marketing', votes: 54 },
    { id: 'e', label: 'Paid search / SEO', votes: 41 },
    { id: 'f', label: 'Other', votes: 12 },
  ],
};

function StageFloatingPop({ anchorRef, className, children, onClose }) {
  const popElRef = useStageRef(null);
  const [pos, setPos] = useStageState({ left: 12, bottom: 80 });

  useStageFx(() => {
    const place = () => {
      const r = anchorRef.current?.getBoundingClientRect();
      if (!r) return;
      const width = Math.min(280, window.innerWidth - 24);
      const left = Math.min(window.innerWidth - width - 12, Math.max(12, r.left + r.width / 2 - width / 2));
      setPos({ left, bottom: Math.max(12, window.innerHeight - r.top + 10), width });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, []);

  useStageFx(() => {
    const onDown = (e) => {
      if (popElRef.current?.contains(e.target)) return;
      if (anchorRef.current?.contains(e.target)) return;
      onClose?.();
    };
    const id = setTimeout(() => document.addEventListener('mousedown', onDown), 0);
    return () => { clearTimeout(id); document.removeEventListener('mousedown', onDown); };
  }, [onClose]);

  return ReactDOM.createPortal(
    <div
      ref={popElRef}
      className={`stage-pop stage-pop-fixed ${className || ''}`}
      style={{ left: pos.left, bottom: pos.bottom, width: pos.width }}
      role="menu"
    >
      {children}
    </div>,
    document.body
  );
}

function StageRoom({ theme, onToggleTheme, onLeave, onRequestJoin }) {
  const [tab, setTab] = useStageState('Chat');
  const [micOn, setMicOn] = useStageState(true);
  const [camOn, setCamOn] = useStageState(true);
  const [raiseHand, setRaiseHand] = useStageState(false);
  const [captionsOn, setCaptionsOn] = useStageState(true);
  const [lang, setLang] = useStageState('en');
  const [capIdx, setCapIdx] = useStageState(0);
  const [logoSize, setLogoSize] = useStageState(30);
  const [sideOpen, setSideOpen] = useStageState(true);
  const [bg, setBg] = useStageState('spatial');
  const [canvasBg, setCanvasBg] = useStageState('ocean');
  const langBtnRef = useStageRef(null);
  const recBtnRef = useStageRef(null);
  const [stageFont, setStageFont] = useStageState('Geist');
  const [logoImg, setLogoImg] = useStageState(null);
  const [onStage, setOnStage] = useStageState('none'); // 'none' | 'poll' | 'qa'
  const [recording, setRecording] = useStageState(false);
  const [recTime, setRecTime] = useStageState(0);
  const [transcribing, setTranscribing] = useStageState(false);
  const [quality, setQuality] = useStageState('1080');
  const [elapsed, setElapsed] = useStageState(2589); // 43:09
  const [pop, setPop] = useStageState(null); // 'bg' | 'rec' | 'lang' | null
  const [modal, setModal] = useStageState(null); // 'clip' | 'share'
  const [pollVote, setPollVote] = useStageState(null);
  const [qa, setQa] = useStageState(QA_SEED);
  const [qaVotes, setQaVotes] = useStageState({});
  const [presentedQa, setPresentedQa] = useStageState(null);
  const [toast, setToast] = useStageState(null);
  const toastT = useStageRef(null);

  const showToast = (m) => { setToast(m); clearTimeout(toastT.current); toastT.current = setTimeout(() => setToast(null), 1900); };

  // event timer
  useStageFx(() => { const t = setInterval(() => setElapsed(e => e + 1), 1000); return () => clearInterval(t); }, []);
  // recording timer
  useStageFx(() => { if (!recording) return; const t = setInterval(() => setRecTime(s => s + 1), 1000); return () => clearInterval(t); }, [recording]);
  // captions ticker
  useStageFx(() => {
    if (!captionsOn) return;
    const lines = CAPTION_LINES[lang] || CAPTION_LINES.en;
    const t = setInterval(() => setCapIdx(i => (i + 1) % lines.length), 3800);
    return () => clearInterval(t);
  }, [captionsOn, lang]);

  const fmt = (s) => {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    const mm = String(m).padStart(2, '0'), ss = String(sec).padStart(2, '0');
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  };

  const lines = CAPTION_LINES[lang] || CAPTION_LINES.en;
  const caption = lines[capIdx % lines.length];

  const pollTotal = POLL.opts.reduce((s, o) => s + o.votes, 0) + (pollVote ? 1 : 0);
  const votePoll = (id) => { if (pollVote) return; setPollVote(id); showToast('Vote counted'); };

  const upvoteQa = (id) => {
    setQaVotes(v => ({ ...v, [id]: !v[id] }));
  };
  const presentQa = (item) => { setPresentedQa(item); setOnStage('qa'); setPop(null); showToast('Question on stage'); };

  return (
    <div className={`stage-room ${sideOpen ? 'panel-open' : 'panel-closed'}`} data-screen-label="Stage room">
      <div className="stage-nav">
        <div className="stage-nav-logo">
          <img className="mark" src="assets/spatialchat-logo.png" alt=""/>
          <img className="word" src="assets/spatialchat-wordmark.png" alt="SpatialChat"/>
        </div>
        <div className="stage-nav-tabs">
          {['Stage', 'Rooms', 'Agenda', 'Sponsors'].map((t) => {
            const activeTab = modal === 'rooms' ? 'Rooms' : modal === 'agenda' ? 'Agenda' : modal === 'sponsors' ? 'Sponsors' : 'Stage';
            return (
              <button key={t} className={`stage-nav-tab ${activeTab === t ? 'active' : ''}`}
                onClick={() => { if (t === 'Stage') setModal(null); else if (t === 'Rooms') setModal('rooms'); else if (t === 'Agenda') setModal('agenda'); else if (t === 'Sponsors') setModal('sponsors'); }}>{t}</button>
            );
          })}
        </div>
        <div className="stage-nav-spacer"/>
        <div className="stage-nav-actions">
          <button
            type="button"
            className={`stage-chat-toggle ${sideOpen && tab === 'Chat' ? 'active' : ''}`}
            onClick={() => {
              if (sideOpen && tab === 'Chat') setSideOpen(false);
              else {
                setTab('Chat');
                setSideOpen(true);
              }
            }}
            title={sideOpen && tab === 'Chat' ? 'Close chat' : 'Open chat'}
            aria-label={sideOpen && tab === 'Chat' ? 'Close chat panel' : 'Open chat panel'}
            aria-pressed={sideOpen && tab === 'Chat'}
          >
            <Icon.chat size={18}/>
            <span className="stage-chat-unread" aria-label="9 unread messages">9</span>
          </button>
          <span className="stage-attendee-pill"><Icon.user size={13}/> 482 watching</span>
          <button className="stage-golive" onClick={() => setModal('destination')}><span className="stage-golive-dot"/> Go Live</button>
          <button className="icon-btn" onClick={onToggleTheme} title="Toggle theme">
            {theme === 'light' ? <Icon.moon size={18}/> : <Icon.sun size={18}/>}
          </button>
        </div>
      </div>

      <div className="stage-body">
        <div className="stage-stage-area">
          <div
            className="stage-canvas"
            data-bg={bg}
            style={{
              fontFamily: `'${stageFont}', sans-serif`,
              '--stage-bg': (CANVAS_BACKGROUNDS.find(x => x.id === canvasBg) || CANVAS_BACKGROUNDS[0]).value,
            }}
          >
            {(() => {
              const brand = STAGE_BGS.find(b => b.id === bg) || STAGE_BGS[0];
              const custom = !!logoImg;
              const frameLogoH = Math.min(Math.max(logoSize, 20), 44);
              return (
                <div
                  className={`stage-brand-frame brand-${brand.id}${custom ? ' is-custom' : ''}`}
                  style={{ ['--stage-logo-user-h']: `${frameLogoH}px` }}
                >
                  <img
                    className="stage-brand-logo"
                    src={logoImg || brand.logo}
                    alt={custom ? 'Custom logo' : brand.name}
                  />
                  <span className="stage-hd-badge">HD</span>
                </div>
              );
            })()}

            {(onStage === 'poll' || onStage === 'qa') ? (
              <div className="stage-overlay">
                <div className="stage-overlay-speakers">
                  {SPEAKERS.map((s, i) => (
                    <div
                      key={i}
                      className="speaker-tile"
                      style={{ '--speaker-photo': `url('${s.photo}')`, '--speaker-focus': s.focus || 'center 20%' }}
                    >
                      <span className="speaker-photo"/>
                    </div>
                  ))}
                </div>
                {onStage === 'poll' ? (
                <div className="stage-poll-card">
                  <div className="stage-poll-q">{POLL.q}</div>
                  <div className="stage-poll-opts">
                    {POLL.opts.map(o => {
                      const pct = Math.round(((o.votes + (pollVote === o.id ? 1 : 0)) / pollTotal) * 100);
                      const voted = pollVote === o.id;
                      return (
                        <div key={o.id} className={`stage-poll-opt ${voted ? 'voted' : ''}`} onClick={() => votePoll(o.id)}>
                          {pollVote && <span className="stage-poll-opt-fill" style={{ width: `${pct}%`, position: 'absolute' }}/>}
                          <span className="stage-poll-opt-label">{o.label}</span>
                          {pollVote && <span className="stage-poll-opt-pct">{pct}%</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
                ) : presentedQa && (
                <div className="stage-poll-card stage-qa-card">
                  <span className="stage-qa-card-tag"><Icon.help size={13}/> Q&amp;A · Live question</span>
                  <div className="stage-qa-card-who">{presentedQa.who} asked</div>
                  <div className="stage-qa-card-q">{presentedQa.q}</div>
                </div>
                )}
              </div>
            ) : (
              <div className={`stage-tiles count-${SPEAKERS.length}`}>
                {SPEAKERS.map((s, i) => (
                  <div
                    key={i}
                    className={`speaker-tile ${i === 0 ? 'speaking' : ''}`}
                    style={{ '--speaker-photo': `url('${s.photo}')`, '--speaker-focus': s.focus || 'center 20%' }}
                  >
                    <span className="speaker-photo"/>
                    <span className="speaker-name">
                      <span className={`mic-ico ${i === 1 && !micOn ? 'muted' : ''}`}>
                        {(i === 0 || micOn) ? <Icon.mic size={12}/> : <Icon.micOff size={12}/>}
                      </span>
                      {s.name}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {captionsOn && caption && (
              <div className="stage-captions" key={`${lang}-${capIdx}`}>
                <div className="stage-caption-name">{caption.who}</div>
                <div className="stage-caption-text">{caption.text}</div>
              </div>
            )}
          </div>

        </div>

        {sideOpen && (
          <div className="stage-side">
            <div className="stage-side-tabs">
              {SIDE_TABS.map(t => (
                <button key={t} className={`stage-side-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                  {t}
                  {t === 'Q&A' && <span className="tab-badge">{qa.length}</span>}
                  {t === 'Chat' && <span className="tab-badge">9+</span>}
                </button>
              ))}
              <button type="button" className="stage-side-close" onClick={() => setSideOpen(false)} title="Close panel" aria-label="Close side panel">
                <Icon.caretRight size={16}/>
              </button>
            </div>
            <div className="stage-side-body">
              {tab === 'Chat' && <StageChat showToast={showToast}/>}
              {tab === 'People' && <StagePeople showToast={showToast}/>}
              {tab === 'Q&A' && <StageQa qa={qa} qaVotes={qaVotes} onUpvote={upvoteQa} onPresent={presentQa} presentedId={onStage === 'qa' ? presentedQa?.id : null}/>}
              {tab === 'Polls' && <StagePoll pollVote={pollVote} onVote={votePoll} onShowStage={() => { setOnStage('poll'); showToast('Poll on stage'); }}/>}
              {tab === 'Media' && <StageMedia showToast={showToast}/>}
              {tab === 'Docs' && <StageDocs showToast={showToast}/>}
            </div>
          </div>
        )}
      </div>

      <div className="stage-controls">
        <span className="stage-timer">{fmt(elapsed)}</span>
        <div className="stage-controls-cluster">
          <button className={`stage-cbtn ${micOn ? 'on' : ''}`} onClick={() => { setMicOn(m => !m); showToast(micOn ? 'Mic muted' : 'Mic on'); }}>
            <span className="stage-cbtn-ico">{micOn ? <Icon.mic size={18}/> : <Icon.micOff size={18}/>}</span>
            <span className="stage-cbtn-label">Mic</span>
          </button>
          <button className={`stage-cbtn ${camOn ? 'on' : ''}`} onClick={() => { setCamOn(c => !c); showToast(camOn ? 'Camera off' : 'Camera on'); }}>
            <span className="stage-cbtn-ico">{camOn ? <Icon.cam size={18}/> : <Icon.camOff size={18}/>}</span>
            <span className="stage-cbtn-label">Camera</span>
          </button>
          <button className={`stage-cbtn ${captionsOn ? 'on' : ''}`} onClick={() => setCaptionsOn(c => !c)}>
            <span className="stage-cbtn-ico"><Icon.text size={18}/></span>
            <span className="stage-cbtn-label">Captions</span>
          </button>
          <button className="stage-cbtn" onClick={() => setModal('summary')}>
            <span className="stage-cbtn-ico"><Icon.doc size={18}/></span>
            <span className="stage-cbtn-label">Summary</span>
          </button>
          <button className="stage-cbtn" onClick={() => showToast('Sharing your screen…')}>
            <span className="stage-cbtn-ico"><Icon.screenShare size={18}/></span>
            <span className="stage-cbtn-label">Share</span>
          </button>

          <div className="stage-pop-anchor" ref={langBtnRef}>
            <button
              type="button"
              className={`stage-cbtn ${pop === 'lang' ? 'on' : ''}`}
              onClick={(e) => { e.stopPropagation(); setPop(pop === 'lang' ? null : 'lang'); }}
            >
              <span className="stage-cbtn-ico"><Icon.globe size={18}/></span>
              <span className="stage-cbtn-label">{(LANGUAGES.find(l => l.id === lang) || LANGUAGES[0]).id.toUpperCase()}</span>
            </button>
            {pop === 'lang' && (
              <StageFloatingPop anchorRef={langBtnRef} className="stage-pop-lang" onClose={() => setPop(null)}>
                <div className="stage-pop-title">Caption language</div>
                {LANGUAGES.map(l => (
                  <button
                    key={l.id}
                    type="button"
                    className={`stage-pop-item ${lang === l.id ? 'active' : ''}`}
                    onClick={() => { setLang(l.id); setCapIdx(0); setPop(null); showToast(`Captions: ${l.name}`); }}
                  >
                    <span className="stage-pop-lang-native">{l.native}</span>
                    <span className="stage-pop-lang-en">{l.name}</span>
                    <span className="stage-pop-radio"/>
                  </button>
                ))}
              </StageFloatingPop>
            )}
          </div>

          <button type="button" className="stage-cbtn" onClick={() => setModal('customize')}>
            <span className="stage-cbtn-ico"><Icon.customize size={18}/></span>
            <span className="stage-cbtn-label">Brand</span>
          </button>

          <button type="button" className={`stage-cbtn stage-raise ${raiseHand ? 'on' : ''}`} onClick={() => { setRaiseHand(r => !r); showToast(raiseHand ? 'Hand lowered' : 'Hand raised'); }}>
            <span className="stage-cbtn-ico">✋</span>
            <span className="stage-cbtn-label">Hand</span>
          </button>

          <div className="stage-pop-anchor" ref={recBtnRef}>
            <button
              type="button"
              className={`stage-cbtn stage-record-btn ${recording ? 'recording' : ''} ${pop === 'rec' ? 'on' : ''}`}
              onClick={(e) => { e.stopPropagation(); setPop(pop === 'rec' ? null : 'rec'); }}
            >
              <span className="stage-cbtn-ico"><span className={`stage-record-dot ${recording ? 'on' : ''}`}/></span>
              <span className="stage-cbtn-label">{recording ? fmt(recTime) : 'Record'}</span>
            </button>
            {pop === 'rec' && (
              <StageFloatingPop anchorRef={recBtnRef} className="stage-pop-rec" onClose={() => setPop(null)}>
                <div className="stage-pop-title">Recording quality</div>
                {QUALITIES.map(q => (
                  <button key={q.id} type="button" className={`stage-pop-item stage-pop-quality ${quality === q.id ? 'active' : ''}`} onClick={() => { setQuality(q.id); showToast(`Quality: ${q.name}`); }}>
                    <span>
                      {q.name}
                      <span className="q-badge">{q.badge}</span>
                      <div className="stage-pop-sub">{q.sub}</div>
                    </span>
                    <span className="stage-pop-radio"/>
                  </button>
                ))}
                <div className="stage-pop-divider"/>
                <button type="button" className="stage-pop-item" onClick={() => { setRecording(r => !r); setPop(null); showToast(recording ? 'Recording stopped' : 'Recording started'); }}>
                  <span className={recording ? 'stage-pop-danger' : ''}>{recording ? 'Stop recording' : 'Start recording'}</span>
                </button>
                <button type="button" className="stage-pop-item" onClick={() => { setTranscribing(t => !t); setPop(null); showToast(transcribing ? 'Transcription stopped' : 'Transcription started'); }}>
                  <span className={transcribing ? 'stage-pop-danger' : ''}>{transcribing ? 'Stop transcription' : 'Start transcription'}</span>
                </button>
              </StageFloatingPop>
            )}
          </div>

          <button type="button" className={`stage-cbtn ${transcribing ? 'on' : ''}`} onClick={() => { setTranscribing(t => !t); showToast(transcribing ? 'Transcription stopped' : 'Transcribing live'); }}>
            <span className="stage-cbtn-ico"><Icon.text size={18}/></span>
            <span className="stage-cbtn-label">{transcribing ? 'Live' : 'Transcribe'}</span>
          </button>

          <button type="button" className="stage-cbtn danger" onClick={onLeave}>
            <span className="stage-cbtn-ico"><Icon.power size={18}/></span>
            <span className="stage-cbtn-label">Leave</span>
          </button>
        </div>
      </div>

      {modal === 'clip' && <ClipModal speaker={SPEAKERS[0]} onClose={() => setModal(null)} onShare={() => setModal('share')} showToast={showToast}/>}
      {modal === 'share' && <ShareModal onClose={() => setModal(null)} showToast={showToast}/>}
      {modal === 'destination' && <DestinationModal onClose={() => setModal(null)} showToast={showToast}/>}
      {modal === 'summary' && <SummaryModal onClose={() => setModal(null)} showToast={showToast}/>}
      {modal === 'rooms' && <RoomsModal onClose={() => setModal(null)} showToast={showToast} onRequestJoin={onRequestJoin}/>}
      {modal === 'agenda' && <AgendaModal onClose={() => setModal(null)} showToast={showToast} onRequestJoin={onRequestJoin}/>}
      {modal === 'sponsors' && <SponsorsModal onClose={() => setModal(null)} showToast={showToast}/>}
      {modal === 'customize' && <StageCustomizeModal
        bg={bg} setBg={setBg} logoSize={logoSize} setLogoSize={setLogoSize}
        font={stageFont} setFont={setStageFont} logoImg={logoImg} setLogoImg={setLogoImg}
        canvasBg={canvasBg} setCanvasBg={setCanvasBg}
        onClose={() => setModal(null)} showToast={showToast}/>}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

/* ---- Side panels ---- */
function StageChat({ showToast }) {
  const [draft, setDraft] = useStageState('');
  const [mode, setMode] = useStageState('group'); // 'group' | 'direct'
  const [dmTo, setDmTo] = useStageState(null);
  const [msgs, setMsgs] = useStageState(CHAT_SEED);
  const [picker, setPicker] = useStageState(null); // 'emoji' | 'gif'
  const threadRef = useStageRef(null);
  useStageFx(() => { if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight; }, [msgs]);
  const EMOJIS = ['👍','❤️','🔥','🎉','😮','😂','👏','🙌','🙏','💡','🚀','💯'];
  const GIFS = [
    { t: 'Big applause', bg: "linear-gradient(0deg,rgba(0,0,0,.18),rgba(0,0,0,.05)),url('https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif') center/cover" },
    { t: 'Mind blown', bg: "linear-gradient(0deg,rgba(0,0,0,.18),rgba(0,0,0,.05)),url('https://media.giphy.com/media/26ufdipQqU2lhNA4g/giphy.gif') center/cover" },
    { t: 'That was good', bg: "linear-gradient(0deg,rgba(0,0,0,.22),rgba(0,0,0,.02)),url('https://media.giphy.com/media/111ebonMs90YLu/giphy.gif') center/cover" },
    { t: 'Wow', bg: "linear-gradient(0deg,rgba(0,0,0,.2),rgba(0,0,0,.02)),url('https://media.giphy.com/media/26BRv0ThflsHCqDrG/giphy.gif') center/cover" },
    { t: 'Let’s go!', bg: "linear-gradient(0deg,rgba(0,0,0,.2),rgba(0,0,0,.02)),url('https://media.giphy.com/media/xT0xeJpnrWC4XWblEk/giphy.gif') center/cover" },
    { t: 'Thank you', bg: "linear-gradient(0deg,rgba(0,0,0,.22),rgba(0,0,0,.02)),url('https://media.giphy.com/media/3oEdva9BUHPIs2SkGk/giphy.gif') center/cover" },
  ];
  const sendEmoji = (e) => { setMsgs(m => [...m, { who: 'You', time: 'now', photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&q=80', emoji: e }]); setPicker(null); };
  const sendGif = (g) => { setMsgs(m => [...m, { who: 'You', time: 'now', photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&q=80', gif: g }]); setPicker(null); showToast(`GIF: ${g.t}`); };
  const send = () => {
    if (!draft.trim()) return;
    setMsgs(m => [...m, { who: 'You', time: 'now', photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&q=80', text: draft.trim() }]);
    setDraft('');
  };
  return (
    <>
      <div className="stage-chat-seg">
        <button className={`stage-chat-seg-btn ${mode === 'group' ? 'active' : ''}`} onClick={() => { setMode('group'); setDmTo(null); }}>Group chat</button>
        <button className={`stage-chat-seg-btn ${mode === 'direct' ? 'active' : ''}`} onClick={() => setMode('direct')}>Direct <span className="stage-chat-seg-badge">2</span></button>
      </div>
      {mode === 'direct' && !dmTo ? (
        <div className="stage-chat-thread">
          {DM_PEOPLE.map(p => (
            <button key={p.name} className="stage-dm-row" onClick={() => setDmTo(p)}>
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
          <button className="stage-dm-back" onClick={() => setDmTo(null)}><Icon.caretRight size={13} style={{ transform: 'rotate(180deg)' }}/> {dmTo.name}</button>
        )}
        {(mode === 'direct' && dmTo ? dmTo.thread : msgs).map((m, i) => (
          <div key={i} className="stage-msg">
            <span className="stage-msg-av" style={{ backgroundImage: `url('${m.photo}')` }}/>
            <div className="stage-msg-body">
              <div className="stage-msg-head"><span className="stage-msg-name">{m.who}</span><span className="stage-msg-time">{m.time}</span></div>
              {m.text && <div className="stage-msg-text">{m.text}</div>}
              {m.emoji && <div className="stage-msg-emoji">{m.emoji}</div>}
              {m.gif && <div className="stage-msg-gif" style={{ background: m.gif.bg }}>{m.gif.t} <span className="stage-msg-gif-tag">GIF</span></div>}
            </div>
          </div>
        ))}
      </div>
      )}
      <div className="stage-composer">
        {picker === 'emoji' && (
          <div className="stage-picker">
            {EMOJIS.map(e => <button key={e} className="stage-picker-emoji" onClick={() => sendEmoji(e)}>{e}</button>)}
          </div>
        )}
        {picker === 'gif' && (
          <div className="stage-picker gif">
            {GIFS.map(g => <button key={g.t} className="stage-picker-gif" style={{ background: g.bg }} onClick={() => sendGif(g)}>{g.t}<span className="stage-msg-gif-tag">GIF</span></button>)}
          </div>
        )}
        <div className="stage-composer-box">
          <input placeholder={mode === 'direct' && dmTo ? `Message ${dmTo.name}…` : 'Contribute to the discussion!'} value={draft}
            onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send(); }}/>
          <div className="stage-composer-tools">
            <button className="stage-composer-tool" title="Mention"><span style={{ fontWeight: 700 }}>@</span></button>
            <button className={`stage-composer-tool gif ${picker === 'gif' ? 'on' : ''}`} title="GIF" onClick={() => setPicker(picker === 'gif' ? null : 'gif')}>GIF</button>
            <button className={`stage-composer-tool ${picker === 'emoji' ? 'on' : ''}`} title="Emoji" onClick={() => setPicker(picker === 'emoji' ? null : 'emoji')}><Icon.emoji size={16}/></button>
          </div>
          <button className="stage-composer-send" onClick={send}><Icon.send size={15}/></button>
        </div>
      </div>
    </>
  );
}

function StagePeople({ showToast }) {
  const people = [
    { name: 'Jake Thompson', role: 'Host', photo: PREVIEW_PHOTO, live: true },
    { name: 'Emily Parker', role: 'Speaker', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&q=80', live: true },
    { name: 'David Carter', role: 'Moderator', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&q=80', live: true },
    { name: 'Sarah Johnson', role: 'Attendee', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&q=80' },
    { name: 'Tyler Scott', role: 'Attendee', photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&q=80' },
    { name: 'Amy Stone', role: 'Attendee', photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80&q=80' },
  ];
  return (
    <div className="people-panel">
      <div className="people-panel-count"><Icon.user size={13}/> 482 in this room</div>
      {people.map((p, i) => (
        <div key={i} className="people-prow">
          <span className="people-pava" style={{ backgroundImage: `url('${p.photo}')` }}>{p.live && <span className="people-plive"/>}</span>
          <div className="people-pinfo">
            <div className="people-pname">{p.name}</div>
            <div className="people-prole">{p.role}</div>
          </div>
          <button className="people-pdm" title="Direct message" onClick={() => showToast(`Direct message to ${p.name}`)}><Icon.send size={14}/></button>
        </div>
      ))}
    </div>
  );
}

function StageMessages() {
  return (
    <div className="qa-panel">
      {[
        { who: 'Event Team', text: 'Welcome! Drop your questions in Q&A and we\'ll get to them live.', time: '2:55pm' },
        { who: 'Emily Parker', text: 'Slides are in the chat if you want to follow along.', time: '3:01pm' },
      ].map((m, i) => (
        <div key={i} className="qa-item">
          <div className="qa-item-q">{m.text}</div>
          <div className="qa-item-meta"><span className="qa-item-who">{m.who} · {m.time}</span></div>
        </div>
      ))}
    </div>
  );
}

function StageQa({ qa, qaVotes, onUpvote, onPresent, presentedId }) {
  const sorted = [...qa].sort((a, b) => (b.votes + (qaVotes[b.id] ? 1 : 0)) - (a.votes + (qaVotes[a.id] ? 1 : 0)));
  return (
    <div className="qa-panel">
      {sorted.map(item => {
        const voted = qaVotes[item.id];
        const live = presentedId === item.id;
        return (
          <div key={item.id} className={`qa-item ${live ? 'onstage' : ''}`}>
            {live && <div className="qa-onstage-tag" style={{ marginBottom: 6 }}>● On stage now</div>}
            <div className="qa-item-q">{item.q}</div>
            <div className="qa-item-meta">
              <span className="qa-item-who">{item.who}</span>
              <button className={`qa-upvote ${voted ? 'voted' : ''}`} onClick={() => onUpvote(item.id)}>
                ▲ {item.votes + (voted ? 1 : 0)}
              </button>
              <button className="qa-present" onClick={() => onPresent(item)}>Present</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function StagePoll({ pollVote, onVote, onShowStage }) {
  const total = POLL.opts.reduce((s, o) => s + o.votes, 0) + (pollVote ? 1 : 0);
  return (
    <div className="pollp">
      <div className="pollp-q">{POLL.q}</div>
      <div className="pollp-opts">
        {POLL.opts.map(o => {
          const sel = pollVote === o.id;
          const pct = Math.round(((o.votes + (sel ? 1 : 0)) / total) * 100);
          return (
            <div key={o.id} className={`pollp-opt ${sel ? 'sel' : ''}`} onClick={() => onVote(o.id)}>
              {pollVote && <span className="stage-poll-opt-fill" style={{ width: `${pct}%` }}/>}
              <span>{o.label}{pollVote ? ` · ${pct}%` : ''}</span>
            </div>
          );
        })}
      </div>
      <button className="btn btn-secondary" style={{ width: '100%', marginTop: 16, justifyContent: 'center' }} onClick={onShowStage}>
        <Icon.broadcast size={14}/> Show on stage
      </button>
    </div>
  );
}

function StageMedia({ showToast }) {
  const items = [
    { cap: 'Keynote intro reel', thumb: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400&q=80' },
    { cap: 'Product demo', thumb: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=400&q=80' },
    { cap: 'Customer story', thumb: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=400&q=80' },
    { cap: 'Sponsor spotlight', thumb: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=400&q=80' },
  ];
  return (
    <div className="media-grid">
      {items.map((m, i) => (
        <div key={i} className="media-card" onClick={() => showToast(`Playing: ${m.cap}`)}>
          <div className="media-thumb" style={{ backgroundImage: `url('${m.thumb}')` }}>
            <span className="media-play"><Icon.video size={16}/></span>
          </div>
          <div className="media-cap">{m.cap}</div>
        </div>
      ))}
    </div>
  );
}

function StageDocs({ showToast }) {
  const docs = [
    { name: 'Event deck — Q2 Launch.pdf', meta: 'PDF · 4.2 MB', ico: Icon.doc },
    { name: 'Speaker bios.pdf', meta: 'PDF · 820 KB', ico: Icon.doc },
    { name: 'Benchmark report 2026.xlsx', meta: 'Sheet · 1.1 MB', ico: Icon.chart },
    { name: 'Session agenda.pdf', meta: 'PDF · 340 KB', ico: Icon.calendar },
  ];
  return (
    <div className="docs-list">
      {docs.map((d, i) => (
        <div key={i} className="doc-row" onClick={() => showToast(`Opening ${d.name}`)}>
          <span className="doc-ico"><d.ico size={17}/></span>
          <div style={{ flex: 1 }}>
            <div className="doc-name">{d.name}</div>
            <div className="doc-meta">{d.meta}</div>
          </div>
          <Icon.upload size={15} style={{ color: 'var(--text-tertiary)', transform: 'rotate(180deg)' }}/>
        </div>
      ))}
    </div>
  );
}

/* ---- Clip & Share modals (reuse platform modal shell) ---- */
function ClipModal({ speaker, onClose, onShare, showToast }) {
  return (
    <div className="plat-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="plat-modal mid">
        <div className="plat-modal-head">
          <div>
            <div className="plat-modal-title">Create clip</div>
            <div className="plat-modal-sub">Trim a highlight and turn it into a shareable Short</div>
          </div>
          <button className="plat-modal-close" onClick={onClose}><Icon.close size={18}/></button>
        </div>
        <div className="plat-modal-body">
          <div className="clip-shot" style={{ backgroundImage: `url('${speaker.photo}')` }}>
            <span className="clip-shot-badge">● REC · 4K master</span>
          </div>
          <div className="clip-range">
            <span className="clip-time">12:04</span>
            <span className="clip-track"><span className="clip-track-sel"/></span>
            <span className="clip-time">12:38</span>
          </div>
          <div className="wiz-field">
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 7 }}>Clip title</label>
            <input className="wiz-input" defaultValue="The shift to events as a channel"/>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {['9:16 Short', '1:1 Square', '16:9 Wide'].map((r, i) => (
              <button key={r} className={`plan-tab ${i === 0 ? 'active' : ''}`} style={{ flex: 1 }}>{r}</button>
            ))}
          </div>
        </div>
        <div className="plat-modal-foot">
          <button className="plat-cta ghost" onClick={onClose}>Cancel</button>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
            <button className="plat-cta ghost" onClick={() => showToast('Clip saved to Recordings')}>Save clip</button>
            <button className="plat-cta" onClick={onShare}><Icon.share size={14}/> Share</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ShareModal({ onClose, showToast }) {
  const [sel, setSel] = useStageState(['youtube']);
  const toggle = (id) => setSel(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  return (
    <div className="plat-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="plat-modal mid">
        <div className="plat-modal-head">
          <div>
            <div className="plat-modal-title">Share clip</div>
            <div className="plat-modal-sub">Push your Short straight to social — pick destinations</div>
          </div>
          <button className="plat-modal-close" onClick={onClose}><Icon.close size={18}/></button>
        </div>
        <div className="plat-modal-body">
          <div className="share-dests">
            {SHARE_DESTS.map(d => (
              <button key={d.id} className={`share-dest ${sel.includes(d.id) ? 'sel' : ''}`} onClick={() => toggle(d.id)}>
                <span className="share-dest-ico" style={{ background: d.color }}>{d.mark}</span>
                <div style={{ flex: 1 }}>
                  <div className="share-dest-name">{d.name}</div>
                  <div className="share-dest-sub">{d.sub}</div>
                </div>
                {sel.includes(d.id) && <Icon.check size={17} style={{ color: 'var(--brand-indigo)' }}/>}
              </button>
            ))}
          </div>
          <div className="wiz-field" style={{ marginTop: 18 }}>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 7 }}>Caption</label>
            <textarea className="wiz-textarea" defaultValue="Big takeaway from today's session: treat events as a channel, not a one-off. 🎥 #events #marketing"/>
          </div>
        </div>
        <div className="plat-modal-foot">
          <button className="plat-cta ghost" onClick={onClose}>Cancel</button>
          <button className="plat-cta" style={{ marginLeft: 'auto' }} disabled={!sel.length}
            onClick={() => { showToast(`Shared to ${sel.length} destination${sel.length > 1 ? 's' : ''}`); onClose(); }}>
            <Icon.share size={14}/> Share to {sel.length || 0}
          </button>
        </div>
      </div>
    </div>
  );
}

function DestinationModal({ onClose, showToast }) {
  const iconCdn = 'https://cdn.jsdelivr.net/npm/simple-icons@11.14.0/icons';
  const PLATFORMS = [
    { id: 'youtube', name: 'YouTube', file: 'youtube', color: '#FF0000', server: 'Primary YouTube ingest', detail: 'Channel or scheduled live' },
    { id: 'facebook', name: 'Facebook', file: 'facebook', color: '#1877F2', server: 'Facebook Live RTMP', detail: 'Page, profile or group' },
    { id: 'x', name: 'X', file: 'x', color: '#111111', server: 'X Media Studio RTMP', detail: 'Media Studio broadcast' },
    { id: 'custom', name: 'Custom RTMP', color: '#4B5563', server: 'Custom RTMP endpoint', detail: 'Any RTMP-compatible service' },
  ];
  const [plat, setPlat] = useStageState('youtube');
  const [showKey, setShowKey] = useStageState(false);
  const p = PLATFORMS.find(x => x.id === plat);
  return (
    <div className="plat-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="plat-modal mid dest-modal">
        <div className="plat-modal-head dest-head">
          <div>
            <div className="dest-eyebrow"><span className="dest-live-dot"/> Live distribution</div>
            <div className="plat-modal-title">Add a streaming destination</div>
            <div className="plat-modal-sub">Send this stage to your audience without leaving SpatialChat.</div>
          </div>
          <button className="plat-modal-close" onClick={onClose}><Icon.close size={18}/></button>
        </div>
        <div className="plat-modal-body dest-body">
          <div className="dest-section-head">
            <div>
              <div className="dest-label">Destination</div>
              <div className="dest-hint">Choose where this broadcast should appear.</div>
            </div>
            <span className="dest-step">1 of 2</span>
          </div>
          <div className="dest-platforms">
            {PLATFORMS.map(x => (
              <button
                key={x.id}
                type="button"
                aria-pressed={plat === x.id}
                className={`dest-plat ${plat === x.id ? 'sel' : ''}`}
                onClick={() => setPlat(x.id)}
              >
                <span className="dest-plat-mark" style={{ '--dest-color': x.color }}>
                  {x.file ? (
                    <span
                      className="dest-brand-mask"
                      style={{
                        backgroundColor: x.color,
                        WebkitMaskImage: `url('${iconCdn}/${x.file}.svg')`,
                        maskImage: `url('${iconCdn}/${x.file}.svg')`,
                      }}
                    />
                  ) : <Icon.settings size={19}/>}
                </span>
                <span className="dest-plat-copy">
                  <span className="dest-plat-name">{x.name}</span>
                  <span className="dest-plat-detail">{x.detail}</span>
                </span>
                <span className="dest-radio">{plat === x.id && <Icon.check size={11}/>}</span>
              </button>
            ))}
          </div>

          <div className="dest-connection">
            <div className="dest-section-head">
              <div>
                <div className="dest-label">Connection</div>
                <div className="dest-hint">Paste the credentials supplied by {p.name}.</div>
              </div>
              <span className="dest-step">2 of 2</span>
            </div>
            <div className="dest-form-grid">
              <label className="dest-control">
                <span>Ingest server</span>
                {plat === 'custom' ? (
                  <input className="dest-input" type="url" placeholder="rtmps://live.example.com/app"/>
                ) : (
                  <button type="button" className="dest-input dest-select">
                    <span>{p.server}</span><Icon.caretDown size={14}/>
                  </button>
                )}
              </label>
              <label className="dest-control">
                <span className="dest-control-label">
                  Stream key
                  <button type="button" className="dest-help" onClick={() => showToast(`Opening ${p.name} setup guide…`)}>Setup guide <Icon.expand size={11}/></button>
                </span>
                <span className="dest-secret">
                  <input
                    className="dest-input"
                    type={showKey ? 'text' : 'password'}
                    value="live_882-4kx9-22ab-71zq"
                    readOnly
                    spellCheck="false"
                  />
                  <button type="button" onClick={() => setShowKey(v => !v)}>{showKey ? 'Hide' : 'Reveal'}</button>
                </span>
              </label>
            </div>
            <div className="dest-security">
              <span className="dest-security-icon"><Icon.check size={12}/></span>
              Credentials are encrypted and only used when this destination is live.
            </div>
          </div>
        </div>
        <div className="plat-modal-foot dest-foot">
          <button className="plat-cta ghost" onClick={onClose}>Cancel</button>
          <button className="plat-cta dest-primary" onClick={() => { showToast(`${p.name} destination added — you're live`); onClose(); }}>
            <Icon.broadcast size={14}/> Add destination
          </button>
        </div>
      </div>
    </div>
  );
}

const ROOM_FACES = [
  { name: 'Aisha Rahman', photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&h=400&q=90&crop=faces' },
  { name: 'Noah Kim', photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&h=400&q=90&crop=faces' },
  { name: 'Sofia Alvarez', photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&h=400&q=90&crop=faces' },
  { name: 'Jordan Blake', photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&h=400&q=90&crop=faces' },
];

function roomFaces() {
  return ROOM_FACES.slice(0, 4);
}

function RoomsModal({ onClose, showToast, onRequestJoin }) {
  const rooms = [
    { name: 'Main Stage', type: 'Stage', here: 482, live: true, stage: true },
    { name: 'Keynote Room', type: 'Stage', here: 0, stage: true },
    { name: 'Emerald Idea Garden', type: 'Spatial', here: 4, mode: 'spatial', people: roomFaces() },
    { name: 'Sapphire Idea Garden', type: 'Spatial', here: 4, mode: 'spatial', people: roomFaces() },
    { name: 'Workshop Table A', type: 'Breakout', here: 4, mode: 'meeting', people: roomFaces() },
    { name: 'Workshop Table B', type: 'Breakout', here: 4, mode: 'meeting', people: roomFaces() },
    { name: 'Networking Lounge', type: 'Networking', here: 4, mode: 'spatial', people: roomFaces() },
    { name: 'Welcome Nest', type: 'Proximity breakout', here: 4, mode: 'proximity', people: roomFaces() },
  ];
  return (
    <div className="plat-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="plat-modal mid">
        <div className="plat-modal-head">
          <div>
            <div className="plat-modal-title">Rooms</div>
            <div className="plat-modal-sub">{rooms.length} rooms in this event — jump to any one</div>
          </div>
          <button className="plat-modal-close" onClick={onClose}><Icon.close size={18}/></button>
        </div>
        <div className="plat-modal-body">
          <div className="sr-rooms">
            {rooms.map(r => (
              <button key={r.name} className={`sr-room ${r.mode === 'proximity' ? 'is-proximity' : ''}`} onClick={() => {
                if (onRequestJoin) {
                  onRequestJoin({
                    name: r.name,
                    id: r.name.toLowerCase().replace(/\s/g, '-'),
                    stage: !!r.stage,
                    roomMode: r.mode || (r.stage ? 'stage' : 'spatial'),
                    people: r.people || [],
                  });
                } else showToast(`Joining ${r.name}…`);
                onClose();
              }}>
                {r.stage ? (
                  <span className="sr-room-ico"><Icon.broadcast size={16}/></span>
                ) : (
                  <span className="sr-room-faces" aria-hidden="true">
                    {(r.people || []).slice(0, 4).map((p, i) => (
                      <img key={`${r.name}-${p.name}-${i}`} src={p.photo} alt="" style={{ zIndex: 4 - i }}/>
                    ))}
                  </span>
                )}
                <span className="sr-room-info">
                  <span className="sr-room-name">
                    {r.name}
                    {r.live && <span className="sr-room-live">● Live</span>}
                    {r.mode === 'proximity' && <span className="sr-room-prox">Proximity audio</span>}
                  </span>
                  <span className="sr-room-type">{r.type} room</span>
                </span>
                <span className="sr-room-here"><Icon.user size={12}/> {r.here}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StageCustomizeModal({ bg, setBg, canvasBg, setCanvasBg, logoSize, setLogoSize, font, setFont, logoImg, setLogoImg, onClose, showToast }) {
  const brand = STAGE_BGS.find(b => b.id === bg) || STAGE_BGS[0];
  const canvas = CANVAS_BACKGROUNDS.find(b => b.id === canvasBg) || CANVAS_BACKGROUNDS[0];
  const onPick = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { setLogoImg(r.result); showToast('Custom logo applied'); };
    r.readAsDataURL(f);
  };
  const selectBrand = (id) => {
    setBg(id);
    setLogoImg(null);
    const next = STAGE_BGS.find(b => b.id === id);
    if (next) setLogoSize(next.watermarkH);
  };
  return (
    <div className="plat-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="plat-modal wide sc-modal">
        <div className="plat-modal-head sc-modal-head">
          <div>
            <div className="sc-eyebrow"><Icon.customize size={13}/> Brand studio</div>
            <div className="plat-modal-title">Make the stage unmistakably yours</div>
            <div className="plat-modal-sub">Build a polished visual system for the live room and every recording.</div>
          </div>
          <button className="plat-modal-close" onClick={onClose}><Icon.close size={18}/></button>
        </div>
        <div className="plat-modal-body sc-modal-body">
          <div className="sc-studio">
            <aside className="sc-preview-pane">
              <div className="sc-preview-label">
                <span><span className="sc-preview-dot"/> Live preview</span>
                <span>16:9</span>
              </div>
              <div className="sc-stage-preview" style={{ background: canvas.value, fontFamily: `'${font}', sans-serif` }}>
                <div className="sc-stage-preview-top">
                  <img src={logoImg || brand.logo} alt="" style={{ maxHeight: Math.min(Math.max(logoSize, 20), 44) }}/>
                  <span>HD</span>
                </div>
                <div className="sc-preview-tiles">
                  {SPEAKERS.map(s => (
                    <span
                      key={s.name}
                      className="sc-preview-tile"
                      style={{ backgroundImage: `url('${s.photo}')`, backgroundPosition: s.focus || 'center' }}
                    >
                      <span>{s.name.split(' ')[0]}</span>
                    </span>
                  ))}
                </div>
              </div>
              <div className="sc-preview-note">
                <Icon.check size={13}/>
                Changes appear instantly for hosts and attendees.
              </div>
            </aside>

            <div className="sc-editor">
              <section className="sc-section">
                <div className="sc-section-head">
                  <div>
                    <div className="sc-label">Background</div>
                    <p>Set the atmosphere around your speakers.</p>
                  </div>
                  <span>{CANVAS_BACKGROUNDS.length} presets</span>
                </div>
                <div className="sc-backgrounds">
                  {CANVAS_BACKGROUNDS.map(b => (
                    <button
                      key={b.id}
                      type="button"
                      title={b.name}
                      aria-label={`${b.name} background`}
                      aria-pressed={canvasBg === b.id}
                      className={`sc-background ${canvasBg === b.id ? 'sel' : ''}`}
                      onClick={() => setCanvasBg(b.id)}
                    >
                      <span style={{ background: b.value }}/>
                      <small>{b.name}</small>
                      {canvasBg === b.id && <i><Icon.check size={10}/></i>}
                    </button>
                  ))}
                </div>
              </section>

              <section className="sc-section">
                <div className="sc-section-head">
                  <div>
                    <div className="sc-label">Brand kit</div>
                    <p>Switch approved logos without rebuilding the scene.</p>
                  </div>
                </div>
                <div className="sc-brands">
                  {STAGE_BGS.map(b => (
                    <button
                      key={b.id}
                      type="button"
                      aria-pressed={bg === b.id}
                      className={`sc-brand ${bg === b.id ? 'sel' : ''}`}
                      onClick={() => selectBrand(b.id)}
                    >
                      <span className={`sc-brand-swatch brand-${b.id}`} style={{ background: b.swatch }}>
                        <img src={b.logo} alt="" />
                      </span>
                      <span className="sc-brand-name">{b.name}</span>
                      {bg === b.id && <span className="sc-brand-check"><Icon.check size={10}/></span>}
                    </button>
                  ))}
                </div>
              </section>

              <section className="sc-section sc-compact-section">
                <div className="sc-logo-row">
                  <div className="sc-logo-copy">
                    <div className="sc-label">Stage logo</div>
                    <p>PNG, JPG or SVG. Transparent files work best.</p>
                  </div>
                  <label className="sc-upload">
                    <Icon.upload size={14}/> Replace logo
                    <input type="file" accept="image/*" onChange={onPick} hidden/>
                  </label>
                  {logoImg && (
                    <button type="button" className="sc-clear" onClick={() => { setLogoImg(null); setLogoSize(brand.watermarkH); showToast('Brand logo restored'); }}>
                      Restore
                    </button>
                  )}
                </div>
                <div className="sc-size-row">
                  <span className="sc-size-label">Logo size</span>
                  <input className="sc-slider" type="range" min="20" max="44" value={Math.min(Math.max(logoSize, 20), 44)} onChange={e => setLogoSize(Number(e.target.value))}/>
                  <span className="sc-size-val">{Math.min(Math.max(logoSize, 20), 44)}px</span>
                </div>
                <div className="sc-type-row">
                  <span className="sc-size-label">Type</span>
                  <div className="sc-fonts">
                    {['Geist', 'Inter', 'Manrope'].map(f => (
                      <button type="button" key={f} className={font === f ? 'sel' : ''} onClick={() => setFont(f)} style={{ fontFamily: `'${f}', sans-serif` }}>{f}</button>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
        <div className="plat-modal-foot sc-modal-foot">
          <span><span className="sc-saved-dot"/> All changes saved</span>
          <button className="plat-cta ghost" onClick={onClose}>Close</button>
          <button className="plat-cta sc-done" onClick={() => { showToast('Stage branding saved'); onClose(); }}>Apply to stage</button>
        </div>
      </div>
    </div>
  );
}

function SummaryModal({ onClose, showToast }) {
  const points = [
    'Teams are treating events as an ongoing channel, not one-off moments.',
    'Repeat attendance is up nearly 40% year over year.',
    'Engagement tooling (polls, Q&A, breakouts) turns dwell time into measurable signals.',
    'Recording + replay distribution extends reach well beyond the live audience.',
  ];
  const actions = [
    'Share the recording and Shorts within 24 hours.',
    'Follow up with the 12 attendees who asked questions.',
    'Turn the top poll result into a follow-up social post.',
  ];
  return (
    <div className="plat-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="plat-modal mid">
        <div className="plat-modal-head">
          <div>
            <div className="plat-modal-title">Transcription summary</div>
            <div className="plat-modal-sub">AI-generated from the live transcript · 43:09 captured</div>
          </div>
          <button className="plat-modal-close" onClick={onClose}><Icon.close size={18}/></button>
        </div>
        <div className="plat-modal-body">
          <div className="sum-tag"><Icon.megaphone size={13}/> Key points</div>
          <ul className="sum-list">
            {points.map((p, i) => <li key={i}><span className="sum-dot"/>{p}</li>)}
          </ul>
          <div className="sum-tag" style={{ marginTop: 20 }}><Icon.check size={13}/> Suggested follow-ups</div>
          <ul className="sum-list">
            {actions.map((a, i) => <li key={i}><span className="sum-dot" style={{ background: '#16A34A' }}/>{a}</li>)}
          </ul>
        </div>
        <div className="plat-modal-foot">
          <button className="plat-cta ghost" onClick={onClose}>Close</button>
          <button className="plat-cta" style={{ marginLeft: 'auto' }} onClick={() => { showToast('Summary copied'); onClose(); }}><Icon.doc size={14}/> Copy summary</button>
        </div>
      </div>
    </div>
  );
}

function AgendaModal({ onClose, showToast, onRequestJoin }) {
  return (
    <div className="plat-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="plat-modal mid">
        <div className="plat-modal-head">
          <div>
            <div className="plat-modal-title">Event agenda</div>
            <div className="plat-modal-sub">Live broadcast — May 20, 2026</div>
          </div>
          <button className="plat-modal-close" onClick={onClose}><Icon.close size={18}/></button>
        </div>
        <div className="plat-modal-body">
          <div className="sr-rooms" style={{ padding: 0, gap: 0, border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', overflow: 'hidden' }}>
            {AGENDA.map((a, i) => (
              <div key={i} className="sr-room" style={{
                border: 'none', borderRadius: 0,
                borderBottom: i === AGENDA.length - 1 ? 'none' : '1px solid var(--border)',
                background: a.live ? 'rgba(91, 91, 245, 0.08)' : 'var(--surface)',
                opacity: a.done ? 0.55 : 1,
              }}>
                <span className="sr-room-ico" style={{ background: a.live ? 'var(--brand-red)' : 'var(--bg-elevated)', color: a.live ? '#fff' : 'var(--text-secondary)' }}>
                  {a.done ? <Icon.check size={16}/> : <Icon.clock size={16}/>}
                </span>
                <span className="sr-room-info">
                  <span className="sr-room-name">{a.time} · {a.title}{a.live && <span className="sr-room-live">● On now</span>}</span>
                  <span className="sr-room-type">{a.dur} · {a.speaker} · {a.tag}</span>
                </span>
                <button className="plat-cta" style={{ padding: '6px 12px', fontSize: 12 }}
                  disabled={a.done}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (a.done) { showToast && showToast('Session ended'); return; }
                    if (onRequestJoin) onRequestJoin({ name: a.title, id: `agenda-${i}` });
                    else showToast && showToast(`Entering ${a.title}…`);
                    onClose();
                  }}>
                  <Icon.door size={13}/> {a.done ? 'Ended' : 'Enter space'}
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="plat-modal-foot">
          <button className="plat-cta ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}


function SponsorsModal({ onClose, showToast }) {
  return (
    <div className="plat-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="plat-modal mid">
        <div className="plat-modal-head">
          <div>
            <div className="plat-modal-title">Event sponsors</div>
            <div className="plat-modal-sub">Brought to you by these partners</div>
          </div>
          <button className="plat-modal-close" onClick={onClose}><Icon.close size={18}/></button>
        </div>
        <div className="plat-modal-body">
          <div className="sr-rooms" style={{ padding: 0, gap: 12, border: 'none', background: 'transparent' }}>
            {SPONSORS.map(s => (
              <button key={s.name} className="sr-room sr-sponsor" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }} onClick={() => showToast(`Opening ${s.name} booth…`)}>
                <span className="sr-sponsor-logo" style={{ background: s.name === 'Sony' ? '#F3F3F4' : `${s.color}14` }}>
                  <img src={s.logo} alt=""/>
                </span>
                <span className="sr-room-info">
                  <span className="sr-room-name">{s.name}<span className="sr-room-type" style={{ marginLeft: 8 }}>{s.tier}</span></span>
                  <span className="sr-room-type">{s.blurb}</span>
                </span>
                <span className="sr-room-here"><Icon.caretRight size={14}/></span>
              </button>
            ))}
          </div>
        </div>
        <div className="plat-modal-foot">
          <button className="plat-cta ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}


Object.assign(window, { StageRoom, ClipModal, ShareModal, AgendaModal, SponsorsModal });
