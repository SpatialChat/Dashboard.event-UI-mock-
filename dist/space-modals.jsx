/* global React, Icon */
const { useState } = React;

const PERMISSIONS = [
  { id: 'screen', label: 'Can share screen' },
  { id: 'elements', label: 'Can add canvas elements' },
  { id: 'mic', label: 'Can use microphone' },
  { id: 'cam', label: 'Can use camera' },
  { id: 'chat', label: 'Can use chat' },
  { id: 'move', label: 'Can move freely (Spatial rooms only)' },
];
const ROLES = ['Admin', 'Member', 'Guest'];

function SpaceSettingsModal({ onClose, onSave, onToast }) {
  const [name, setName] = useState("My Space");
  const [link] = useState('https://app.spatial.chat/s/my-space-abc123');
  const [theme, setTheme] = useState('#5B5BF5');
  const [toggles, setToggles] = useState({
    hats: false, soundNotif: true, ownersPrivate: false, privateSpace: false,
    welcomeRequired: false, whiteLabel: false, spaceStart: false, requireEmail: false,
    roomClosure: false, disableDM: false, pushNotif: true, hideCount: false,
    bringToFront: true, hideNewFeatures: false,
  });
  const flip = (k) => setToggles(t => ({ ...t, [k]: !t[k] }));

  return (
    <div className="plat-overlay" onClick={onClose}>
      <div className="plat-modal plat-modal-mid space-settings-modal" onClick={e => e.stopPropagation()}>
        <div className="plat-modal-head"><h2>Space Settings</h2><button onClick={onClose}><Icon.close size={16}/></button></div>
        <div className="plat-modal-body space-settings-body">
          <Toggle label="🎩 Hats" value={toggles.hats} onChange={() => flip('hats')}/>
          <label className="ss-label">Space name</label>
          <input className="ss-input" value={name} onChange={e => setName(e.target.value)}/>
          <label className="ss-label">Space link</label>
          <div className="ss-link-row"><input className="ss-input" readOnly value={link}/><button className="ss-copy" onClick={() => onToast('Link copied')}>Copy link</button></div>
          <label className="ss-label">Theme colour</label>
          <input type="color" value={theme} onChange={e => setTheme(e.target.value)} className="ss-color"/>
          <Toggle label="Sound notifications in Space" value={toggles.soundNotif} onChange={() => flip('soundNotif')}/>
          <Toggle label="Only owners can open/close private areas from within" value={toggles.ownersPrivate} onChange={() => flip('ownersPrivate')}/>
          <h4 className="ss-section">Entrance settings</h4>
          <Toggle label="Private Space" desc="Anyone can enter your space via link unless the space is private" value={toggles.privateSpace} onChange={() => flip('privateSpace')}/>
          <Toggle label="Required Welcome page" desc="Set the user About field on Welcome page as required" value={toggles.welcomeRequired} onChange={() => flip('welcomeRequired')}/>
          <Toggle label="White labeling on Login screen" desc="Shows your space logo and custom background on Login screen" value={toggles.whiteLabel} onChange={() => flip('whiteLabel')}/>
          <Toggle label="Space start time" desc="Scheduled start, room auto-opens at set time" value={toggles.spaceStart} onChange={() => flip('spaceStart')}/>
          <Toggle label="Require an email address for unregistered users" value={toggles.requireEmail} onChange={() => flip('requireEmail')}/>
          <Toggle label="Enable room closure upon admin exit" value={toggles.roomClosure} onChange={() => flip('roomClosure')}/>
          <Toggle label="Disable Direct Chat" value={toggles.disableDM} onChange={() => flip('disableDM')}/>
          <Toggle label="Push Notifications" value={toggles.pushNotif} onChange={() => flip('pushNotif')}/>
          <label className="ss-label">Hide Rooms from Guests</label>
          <select className="ss-input"><option>Select rooms to hide</option></select>
          <Toggle label="Hide attendee count from guests" value={toggles.hideCount} onChange={() => flip('hideCount')}/>
          <Toggle label="Enable Bring to Front" value={toggles.bringToFront} onChange={() => flip('bringToFront')}/>
          <Toggle label='Hide "New features" callout' value={toggles.hideNewFeatures} onChange={() => flip('hideNewFeatures')}/>
        </div>
        <div className="plat-modal-foot"><button className="plat-cta full" onClick={() => { onSave?.(toggles); onToast('Space settings saved'); onClose(); }}>Save</button></div>
      </div>
    </div>
  );
}

function RoomPermissionsModal({ onClose, onToast }) {
  const [perms, setPerms] = useState(() => {
    const init = {};
    PERMISSIONS.forEach(p => { init[p.id] = { Admin: true, Member: true, Guest: p.id === 'chat' || p.id === 'move' }; });
    return init;
  });
  const toggle = (pid, role) => setPerms(p => ({ ...p, [pid]: { ...p[pid], [role]: !p[pid][role] } }));

  return (
    <div className="plat-overlay" onClick={onClose}>
      <div className="plat-modal plat-modal-mid" onClick={e => e.stopPropagation()}>
        <div className="plat-modal-head"><h2>Room Permissions</h2><button onClick={onClose}><Icon.close size={16}/></button></div>
        <div className="plat-modal-body">
          <table className="rp-table">
            <thead><tr><th>Permission</th>{ROLES.map(r => <th key={r}>{r}</th>)}</tr></thead>
            <tbody>
              {PERMISSIONS.map(p => (
                <tr key={p.id}>
                  <td>{p.label}</td>
                  {ROLES.map(r => (
                    <td key={r}><button className={`rp-check ${perms[p.id][r] ? 'on' : ''}`} onClick={() => toggle(p.id, r)}/></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="plat-modal-foot"><button className="plat-cta" onClick={() => { onToast('Permissions saved'); onClose(); }}>Save</button></div>
      </div>
    </div>
  );
}

function InviteModal({ onClose, onToast, spaceName }) {
  const link = 'https://app.spatial.chat/s/my-space-abc123';
  const [requireReg, setRequireReg] = useState(false);
  return (
    <div className="plat-overlay" onClick={onClose}>
      <div className="plat-modal plat-modal-mid" onClick={e => e.stopPropagation()}>
        <div className="plat-modal-head"><h2>Invite to {spaceName || 'Space'}</h2><button onClick={onClose}><Icon.close size={16}/></button></div>
        <div className="plat-modal-body">
          <label className="ss-label">Shareable link</label>
          <div className="ss-link-row"><input className="ss-input" readOnly value={link}/><button className="ss-copy" onClick={() => onToast('Link copied')}>Copy link</button></div>
          <label className="ss-label">Send email invite</label>
          <input className="ss-input" placeholder="email@company.com"/>
          <div className="invite-qr">
            <div className="invite-qr-box">QR</div>
            <span>Scan to join</span>
          </div>
          <Toggle label="Require registration before entering" value={requireReg} onChange={() => setRequireReg(r => !r)}/>
        </div>
        <div className="plat-modal-foot"><button className="plat-cta" onClick={() => { onToast('Invite sent'); onClose(); }}>Send invite</button></div>
      </div>
    </div>
  );
}

function MeetModal({ onClose, onStart, onToast }) {
  const link = 'https://app.spatial.chat/meet/instant-xyz';
  return (
    <div className="plat-overlay" onClick={onClose}>
      <div className="plat-modal plat-modal-mid" onClick={e => e.stopPropagation()}>
        <div className="plat-modal-head"><h2>Start an instant meeting</h2><button onClick={onClose}><Icon.close size={16}/></button></div>
        <div className="plat-modal-body">
          <p>Spin up a meeting in your Meeting-type room.</p>
          <div className="ss-link-row"><input className="ss-input" readOnly value={link}/><button className="ss-copy" onClick={() => onToast('Link copied')}>Copy</button></div>
        </div>
        <div className="plat-modal-foot"><button className="plat-cta" onClick={() => { onClose(); onStart?.(); }}>Start now</button></div>
      </div>
    </div>
  );
}

function Toggle({ label, desc, value, onChange }) {
  return (
    <div className="ss-toggle-row">
      <div><div className="ss-toggle-lbl">{label}</div>{desc && <div className="ss-toggle-desc">{desc}</div>}</div>
      <button className={`spaces-toggle ${value ? 'on' : ''}`} onClick={onChange}/>
    </div>
  );
}

Object.assign(window, { SpaceSettingsModal, RoomPermissionsModal, InviteModal, MeetModal });
