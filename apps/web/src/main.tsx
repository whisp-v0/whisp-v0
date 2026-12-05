import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/main.css';
function App() {
  const [status, setStatus] = useState('Not checked');
  const [busy, setBusy] = useState(false);
  async function check() {
    setBusy(true);
    try {
      const response = await fetch('/api/health', { cache: 'no-store' });
      const body = await response.json();
      if (!response.ok || body.status !== 'ok') throw new Error();
      setStatus('API is healthy');
    } catch { setStatus('API is unavailable. Try again.'); }
    finally { setBusy(false); }
  }
  return (
    <>
     <main>
      <p className="eyebrow">AUTHENTICATE. CONNECT. FORGET.</p>
      <h1>WHISP</h1>
      <p>A quieter way to connect.</p>
      <section aria-label="Service health">
        <h2>Project health demo</h2>
        <p>Communication features are coming in later milestones.</p>
        <button onClick={check} disabled={busy}>
          {busy ? 'Checking…' : 'Check API health'}
          </button>
          <p role="status" aria-live="polite">
            {status}
            </p>
          </section>
            <footer>No accounts, messages, or activity are stored by this demo.</footer>
            </main>
    </>
  );
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
