import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/main.css';
import { Renewal } from './Renewal.js';
function App() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [wak, setWak] = useState('');
  const [revealed, setRevealed] = useState('');
  const [user, setUser] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    void fetch('/api/auth/session', { signal: controller.signal, cache: 'no-store' }).then(async response => {
      if (response.ok) { const data = await response.json(); setUser(data.username); }
    }).catch(() => {});
    return () => controller.abort();
  }, []);
  async function submit(action: 'login' | 'signup' | 'logout' | 'delete') {
    setBusy(true); setMessage('');
    try {
      const response = await fetch(`/api/auth/${action}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(action === 'signup' ? { username, password, confirmation } : action === 'logout' ? {} : { username, password, wak }) });
      const data = await response.json();
      if (!response.ok) { if (action === 'delete' && response.status === 401) setUser(''); throw new Error(data.error ?? 'Request failed'); }
      if (action === 'signup') { setRevealed(data.wak); setMode('login'); }
      if (action === 'login') setUser(data.username);
      if (action === 'logout' || action === 'delete') { setUser(''); setMessage(action === 'delete' ? 'Account deleted.' : 'All sessions signed out.'); }
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Service unavailable'); }
    finally { setPassword(''); setConfirmation(''); setWak(''); setBusy(false); }
  }
  return <main>
    <p className="eyebrow">AUTHENTICATE. CONNECT. FORGET.</p><h1>WHISP</h1>
    <p>Pseudonymous accounts. No email or phone required. There is no conventional account recovery.</p>
    {revealed ? <section aria-label="Your authentication key"><h2>Save your WAK now</h2><p>This key is shown once. Keep it somewhere safe; you need it with your username and password to sign in.</p><code>{revealed}</code><p><button onClick={() => setRevealed('')}>I saved my WAK</button></p></section> : <>
      <h2>{user ? `Signed in as ${user}` : mode === 'signup' ? 'Create account' : 'Sign in'}</h2>
      {user && <button disabled={busy} onClick={() => void submit('logout')}>Sign out all sessions</button>}
      {user && <Renewal username={user} onCommitted={() => { setUser(''); setPassword(''); setWak(''); setMessage('WAK renewed. All sessions signed out. Sign in with your new key.'); }} />}
      <form onSubmit={event => { event.preventDefault(); void submit(user ? 'delete' : mode); }}>
        {user && <p>To permanently delete your account, enter all three credentials below. This cannot be undone.</p>}
        <p><label>Username <input required minLength={3} maxLength={32} autoCapitalize="none" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} /></label></p>
        <p><label>Password (12–128 characters) <input required type="password" minLength={12} maxLength={128} autoComplete={mode === 'signup' && !user ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} /></label></p>
        {mode === 'signup' && !user ? <p><label>Confirm password <input required type="password" autoComplete="new-password" value={confirmation} onChange={e => setConfirmation(e.target.value)} /></label></p> : <p><label>WAK <input required type="password" autoComplete="off" maxLength={43} value={wak} onChange={e => setWak(e.target.value)} /></label></p>}
        <button disabled={busy}>{busy ? 'Working…' : user ? 'Permanently delete account' : mode === 'signup' ? 'Create account' : 'Sign in'}</button>
      </form>
      {!user && <button disabled={busy} onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setPassword(''); setWak(''); setConfirmation(''); setMessage(''); }}>{mode === 'login' ? 'Create an account' : 'Back to sign in'}</button>}
    </>}
    <p role="status">{message}</p><footer>Authentication keys are separate from communication keys. Communication features are planned.</footer>
  </main>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
