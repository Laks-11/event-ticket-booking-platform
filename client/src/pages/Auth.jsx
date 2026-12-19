import { useState } from 'react';
import { api } from '../api';

export default function Auth({ onSignIn }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.target));
    setBusy(true);
    try {
      if (isNew) await api('/auth/register', { body });
      onSignIn((await api('/auth/login', { body })).token);
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  }

  return (
    <div className="bg-lavender px-4 py-16">
      <form onSubmit={submit} className="card mx-auto max-w-sm space-y-4">
        <h1 className="text-3xl font-extrabold">{isNew ? 'Create your account' : 'Welcome back'}</h1>
        <label className="block font-semibold">Email
          <input className="field mt-1" name="email" type="email" autoComplete="email" required />
        </label>
        <label className="block font-semibold">Password
          <input className="field mt-1" name="password" type="password" minLength={isNew ? 8 : undefined}
            autoComplete={isNew ? 'new-password' : 'current-password'} required />
          {isNew && <span className="text-sm font-normal text-navy/60">At least 8 characters</span>}
        </label>
        {error && <p role="alert" className="font-medium text-red-600">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : isNew ? 'Sign up' : 'Log in'}</button>
        <button type="button" className="w-full font-semibold text-electric" onClick={() => { setIsNew(!isNew); setError(''); }}>
          {isNew ? 'I already have an account' : 'New here? Create an account'}
        </button>
      </form>
    </div>
  );
}
