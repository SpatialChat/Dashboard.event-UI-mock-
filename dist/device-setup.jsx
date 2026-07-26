/* global React, Icon */
const { useState, useEffect, useRef } = React;

const PREVIEW_PHOTO = './assets/jake-thompson.jpg';

const VB_PRESETS = [
  { id: 'office', label: 'Office', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&q=80' },
  { id: 'nature', label: 'Nature', url: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400&q=80' },
  { id: 'abstract', label: 'Abstract', url: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=400&q=80' },
  { id: 'branded', label: 'Branded', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80' },
];

function VirtualBackgroundPanel({ selected, onSelect, onClose }) {
  return (
    <div className="ds-vb-panel">
      <div className="ds-vb-head">
        <span>Virtual background</span>
        <button className="icon-btn" onClick={onClose}><Icon.close size={14}/></button>
      </div>
      <button className={`ds-vb-opt ${selected === 'none' ? 'active' : ''}`} onClick={() => onSelect('none')}>None</button>
      <button className={`ds-vb-opt ${selected === 'blur' ? 'active' : ''}`} onClick={() => onSelect('blur')}>Blur</button>
      <div className="ds-vb-grid">
        {VB_PRESETS.map(p => (
          <button key={p.id} className={`ds-vb-thumb ${selected === p.id ? 'active' : ''}`}
            style={{ backgroundImage: `url('${p.url}')` }} onClick={() => onSelect(p.id)} title={p.label}/>
        ))}
      </div>
      <button className="ds-vb-upload" onClick={() => onSelect('upload')}>
        <Icon.upload size={14}/> Upload custom
      </button>
    </div>
  );
}

function DeviceSetupScreen({ spaceName, spaceBg, keepSettings, onKeepSettings, onJoin, onCancel }) {
  const [camOn, setCamOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [vb, setVb] = useState('none');
  const [vbOpen, setVbOpen] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [testingSpeaker, setTestingSpeaker] = useState(false);
  const animRef = useRef(null);

  useEffect(() => {
    if (!micOn) { setMicLevel(0); return; }
    const tick = () => {
      setMicLevel(0.2 + Math.random() * 0.8);
      animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, [micOn]);

  const handleJoin = () => onJoin({ camOn, micOn, vb });

  if (keepSettings) {
    return (
      <div className="ds-overlay" style={{ backgroundImage: spaceBg ? `url('${spaceBg}')` : undefined }}>
        <div className="ds-keep-card">
          <h2>Join {spaceName || 'Space'}</h2>
          <p>Use your current camera and microphone settings?</p>
          <button className="ds-join-btn" onClick={() => onKeepSettings()}>Keep current settings &amp; join</button>
          <button className="ds-keep-alt" onClick={() => onKeepSettings(false)}>Change settings</button>
          {onCancel && <button className="ds-keep-cancel" onClick={onCancel}>Cancel</button>}
        </div>
      </div>
    );
  }

  const previewStyle = {};
  if (vb === 'blur') previewStyle.filter = 'blur(12px)';
  else if (vb !== 'none' && vb !== 'upload') {
    const preset = VB_PRESETS.find(p => p.id === vb);
    if (preset) previewStyle.backgroundImage = `url('${preset.url}')`;
  }

  return (
    <div className="ds-overlay" style={{ backgroundImage: spaceBg ? `url('${spaceBg}')` : undefined }} data-screen-label="Device Setup">
      <div className="ds-modal">
        <div className="ds-preview-wrap">
          <div className={`ds-preview ${!camOn ? 'off' : ''}`} style={camOn ? previewStyle : undefined}>
            {camOn ? (
              <div className="ds-preview-feed" style={previewStyle}>
                <img src={PREVIEW_PHOTO} alt="Front-facing camera preview" style={{ objectPosition: 'center 22%' }}/>
              </div>
            ) : (
              <span>Your camera is off</span>
            )}
          </div>
          <div className="ds-preview-controls">
            <button className={`ds-ctrl ${!camOn ? 'off' : ''}`} onClick={() => setCamOn(c => !c)} title="Camera">
              {camOn ? <Icon.cam size={18}/> : <Icon.camOff size={18}/>}
            </button>
            <button className={`ds-ctrl ${!micOn ? 'off' : ''}`} onClick={() => setMicOn(m => !m)} title="Microphone">
              {micOn ? <Icon.mic size={18}/> : <Icon.micOff size={18}/>}
            </button>
            <button className={`ds-ctrl ${vbOpen ? 'active' : ''}`} onClick={() => setVbOpen(o => !o)} title="Virtual background"><Icon.customize size={18}/></button>
          </div>
          {vbOpen && <VirtualBackgroundPanel selected={vb} onSelect={setVb} onClose={() => setVbOpen(false)}/>}
        </div>

        <div className="ds-settings">
          <h2 className="ds-settings-title">Device settings</h2>
          <div className="ds-field">
            <Icon.cam size={14}/>
            <select className="ds-select"><option>FaceTime HD Camera</option><option>External Webcam</option></select>
          </div>
          <div className="ds-field">
            <Icon.mic size={14}/>
            <select className="ds-select"><option>Default - MacBook Air Microphone</option><option>AirPods Pro</option></select>
          </div>
          <div className="ds-mic-viz">
            {Array.from({ length: 12 }).map((_, i) => (
              <span key={i} className="ds-mic-bar" style={{ height: `${8 + micLevel * 20 * (0.5 + Math.sin(i) * 0.5)}px`, opacity: micOn ? 1 : 0.2 }}/>
            ))}
          </div>
          <div className="ds-field ds-speaker">
            <span>Default system device</span>
            <button className="ds-test-btn" onClick={() => { setTestingSpeaker(true); setTimeout(() => setTestingSpeaker(false), 800); }}>
              {testingSpeaker ? 'Playing…' : 'Test'}
            </button>
          </div>
          <a className="ds-help-link" href="#">My cam and mic don't work</a>
          <button className="ds-join-btn" onClick={handleJoin}>Join Space</button>
        </div>
      </div>

      <div className="ds-space-label">{spaceName || 'My Space'}</div>
      <footer className="ds-footer">
        <a href="#">Help Center</a>
        <a href="#">Privacy Policy</a>
        <a href="#">Terms of Service</a>
        <img src="assets/spatialchat-logo.png" alt="SpatialChat" className="ds-footer-logo"/>
      </footer>
    </div>
  );
}

Object.assign(window, { DeviceSetupScreen, VB_PRESETS });
