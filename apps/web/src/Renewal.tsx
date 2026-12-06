import { useEffect, useState } from 'react';
interface Pending { wak: string; token: string }
export function Renewal({ username, onCommitted }: { username: string; onCommitted: () => void }) {
  const [password, setPassword] = useState('');
  const [wak, setWak] = useState('');
  const [pending, setPending] = useState<Pending | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => {
      setPending(null); setSaved(false);
      setMessage('Renewal expired. Your old key remains valid unless a confirmation already succeeded.');
    }, 120_000);
    return () => clearTimeout(timer);
  }, [pending]);
  async function send(confirm: boolean) {
    setBusy(true); setMessage('');
    try {
      const response = await fetch(`/api/auth/${confirm ? 'renew-confirm' : 'renew'}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(confirm && pending ? { token: pending.token, wak: pending.wak, saved } : { username, password, wak }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Renewal failed');
      if (confirm) { setPending(null); onCommitted(); }
      else { setPending({ wak: data.wak, token: data.token }); setSaved(false); }
    } catch (error) {
      setMessage(`${error instanceof Error ? error.message : 'Service unavailable'}.${confirm ? ' If the response was lost, the change may have committed. Keep the saved new key and try signing in with it before starting again.' : ''}`);
    } finally { setPassword(''); setWak(''); setBusy(false); }
  }
  return <section aria-label="Renew authentication key">
    <h2>Renew your WAK</h2>
    <p>Renewal signs out all sessions. Your communication identity keys stay the same. There is no conventional recovery if you lose your credentials.</p>
    {pending ? <>
      <h3>Save this new key now</h3><code>{pending.wak}</code>
      <p>Your old key works until you confirm. Confirm within up to two minutes while your session remains valid. This new key will not be shown again after leaving this screen.</p>
      <p><label><input type="checkbox" checked={saved} disabled={busy} onChange={event => setSaved(event.target.checked)} /> I saved the new WAK.</label></p>
      <button disabled={!saved || busy} onClick={() => void send(true)}>{busy ? 'Confirming…' : 'Confirm renewal and sign out'}</button>
      <button disabled={busy} onClick={() => { setPending(null); setSaved(false); setMessage('Pending key dismissed. If you already sent confirmation, keep the saved new key and try signing in with it; the change may have committed.'); }}>Cancel renewal</button>
    </> : <form onSubmit={event => { event.preventDefault(); void send(false); }}>
      <p><label>Current password <input required type="password" autoComplete="current-password" minLength={12} maxLength={128} value={password} onChange={event => setPassword(event.target.value)} /></label></p>
      <p><label>Current WAK <input required type="password" autoComplete="off" minLength={43} maxLength={43} value={wak} onChange={event => setWak(event.target.value)} /></label></p>
      <button disabled={busy}>{busy ? 'Verifying…' : 'Generate replacement WAK'}</button>
    </form>}
    <p role="status">{message}</p>
  </section>;
}
