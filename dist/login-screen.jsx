/* global React, Icon */
const { useState } = React;

const SESSION_KEY = 'sc-session-v1';

function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}
function setSession(user) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(user)); } catch {}
}
function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch {}
}

function LoginScreen({ onLogin }) {
  const [mode, setMode] = useState('options'); // options | email
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [magicSent, setMagicSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const completeLogin = (method) => {
    setLoading(true);
    setTimeout(() => {
      const user = { name: 'Ethan Carter', email: email || 'ethan@twilightcity.net', initials: 'EC', method };
      setSession(user);
      setLoading(false);
      onLogin(user);
    }, 600);
  };

  return (
    <div className="login-page" data-screen-label="Login">
      <div className="login-logo">
        <img src="assets/spatialchat-logo.png" alt="SpatialChat"/>
        <img src="assets/spatialchat-wordmark.png" alt="SpatialChat" className="login-wordmark"/>
      </div>
      <div className="login-card">
        <h1 className="login-title">Welcome back</h1>
        <p className="login-sub">Sign in to your SpatialChat account</p>

        {magicSent ? (
          <div className="login-magic-sent">
            <Icon.check size={32}/>
            <p>Magic link sent to <strong>{email}</strong></p>
            <button className="login-cta secondary" onClick={() => setMagicSent(false)}>Try another method</button>
          </div>
        ) : mode === 'options' ? (
          <>
            <button className="login-google" onClick={() => completeLogin('google')} disabled={loading}>
              <span className="login-google-g">G</span> Continue with Google
            </button>
            <button className="login-cta outline" onClick={() => {
              if (!email) { setMode('email'); return; }
              setMagicSent(true);
            }} disabled={loading}>
              Send Magic Link
            </button>
            <div className="login-divider"><span>or</span></div>
            <button className="login-cta secondary" onClick={() => setMode('email')}>
              Sign in with email &amp; password
            </button>
          </>
        ) : (
          <>
            <label className="login-label">Email</label>
            <input className="login-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com"/>
            <label className="login-label">Password</label>
            <input className="login-input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••"/>
            <button className="login-cta" onClick={() => completeLogin('email')} disabled={loading || !email}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
            <button className="login-link" onClick={() => setMode('options')}>← Back to all options</button>
          </>
        )}

        <div className="login-footer-links">
          <a href="#">Sign up</a>
          <span>·</span>
          <a href="#">Forgot password</a>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { LoginScreen, getSession, setSession, clearSession, SESSION_KEY });
