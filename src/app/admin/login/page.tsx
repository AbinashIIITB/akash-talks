"use client";

import { useState } from 'react';
import { Lock, AlertTriangle } from 'lucide-react';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notConfigured, setNotConfigured] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setNotConfigured(false);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) {
        // Full navigation so the new cookie is picked up; the proxy sends each role to its own start page.
        window.location.href = '/admin';
        return;
      }
      let message = '';
      try {
        const data = await res.json();
        message = data.message || data.error || '';
      } catch {
        message = '';
      }
      if (res.status === 503) {
        setNotConfigured(true);
        setError(message || 'Admin login is not set up yet. Add ADMIN_PASSWORD to the server environment.');
      } else {
        setError(message || 'Invalid credentials');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fieldCls =
    'w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-adm-royal focus:ring-2 focus:ring-adm-royal/20 outline-none text-adm-navy';

  return (
    <div className="min-h-screen bg-adm-navy flex flex-col justify-center items-center p-4 font-adm-sans">
      <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl">
        <div className="flex flex-col items-center mb-8 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.webp" alt="AkashTalks" className="h-12 w-auto mb-4 object-contain" />
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#142033] bg-[#f6c804] rounded-full px-3 py-1 mb-3">
            <Lock className="w-3 h-3" aria-hidden /> Admin
          </div>
          <h1 className="text-2xl font-adm-display font-bold text-adm-navy">AkashTalks Admin</h1>
          <p className="text-sm text-adm-muted mt-1">Sign in with your team account</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="adm-user" className="block text-sm font-semibold text-adm-navy mb-2">Email</label>
            <input
              id="adm-user"
              type="text"
              required
              autoComplete="username"
              inputMode="email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="you@example.com"
              className={fieldCls}
            />
          </div>
          <div>
            <label htmlFor="adm-pass" className="block text-sm font-semibold text-adm-navy mb-2">Password</label>
            <input
              id="adm-pass"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className={fieldCls}
            />
          </div>

          {error && notConfigured && (
            <div role="alert" className="flex gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" aria-hidden />
              <p>{error}</p>
            </div>
          )}
          {error && !notConfigured && (
            <p role="alert" className="text-red-700 text-sm font-medium">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-adm-navy hover:bg-adm-royal text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50 shadow-md outline-none focus-visible:ring-2 focus-visible:ring-[#f6c804] focus-visible:ring-offset-2"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
