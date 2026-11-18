'use client';

import { useEffect, useState } from 'react';
import { KeyRound, Loader2 } from 'lucide-react';

const MIN = 10;
const fieldCls =
  'w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-adm-royal focus:ring-2 focus:ring-adm-royal/20 outline-none text-adm-navy';

/** Invite link target: /admin/invite#token=… (the token never leaves the browser except in the POST body). */
export default function AcceptInvite() {
  const [token, setToken] = useState('');
  const [info, setInfo] = useState<{ email: string; name: string } | null>(null);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const t = new URLSearchParams(window.location.hash.slice(1)).get('token') || '';
    history.replaceState(null, '', window.location.pathname);
    // Reading the URL hash is syncing with the browser (an external system), which is what effects are for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToken(t);
    if (!t) {
      setError('This link is incomplete. Open the full invite link you were sent.');
      setChecking(false);
      return;
    }
    fetch('/api/admin/invite', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: t }) })
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (r.ok) setInfo(body);
        else setError(body.error || 'This invite link is invalid or has expired.');
      })
      .catch(() => setError('Could not check the link. Try again.'))
      .finally(() => setChecking(false));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return setError('The two passwords are different.');
    setBusy(true);
    setError('');
    const r = await fetch('/api/admin/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    });
    const body = await r.json().catch(() => ({}));
    if (r.ok) {
      window.location.href = body.role === 'leads' ? '/admin/leads' : '/admin';
      return;
    }
    setBusy(false);
    setError(body.error || 'Could not set the password.');
  }

  return (
    <div className="min-h-screen bg-adm-navy flex flex-col justify-center items-center p-4 font-adm-sans">
      <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-adm-ice text-adm-royal">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-adm-display font-bold text-adm-navy">Set your password</h1>
          {info && (
            <p className="mt-1 text-sm text-gray-500">
              {info.name} · {info.email}
            </p>
          )}
        </div>

        {checking ? (
          <div className="flex justify-center py-6 text-gray-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : info ? (
          <form onSubmit={submit} className="space-y-4">
            <input
              type="password"
              required
              minLength={MIN}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={`New password (${MIN}+ characters)`}
              className={fieldCls}
            />
            <input
              type="password"
              required
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repeat password"
              className={fieldCls}
            />
            {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
            <button
              type="submit"
              disabled={busy || password.length < MIN}
              className="w-full rounded-xl bg-adm-navy py-3 font-bold text-white shadow-md transition-colors hover:bg-adm-royal disabled:opacity-50"
            >
              {busy ? 'Saving…' : 'Save and sign in'}
            </button>
            <p className="text-center text-xs text-gray-400">Sign in later at /admin/login with your email and this password.</p>
          </form>
        ) : (
          <p role="alert" className="text-center text-sm font-medium text-red-700">{error}</p>
        )}
      </div>
    </div>
  );
}
