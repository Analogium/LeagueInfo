import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function AuthForm({ mode, title, subtitle, submitLabel, onSubmit, footer }) {
  const isRegister = mode === 'register';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Only complain once there is something to compare, so the hint doesn't flash
  // while the second field is still being typed.
  const mismatch = isRegister && confirmation.length > 0 && confirmation !== password;

  async function handleSubmit(event) {
    event.preventDefault();

    if (isRegister && password !== confirmation) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-full items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-hextech-700 bg-hextech-900 p-8 shadow-2xl">
        <h1 className="text-2xl font-semibold text-gold-400">{title}</h1>
        <p className="mt-1 text-sm text-gold-300/60">{subtitle}</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm text-gold-300/80">Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-hextech-700 bg-hextech-950 px-3 py-2 text-gold-300 outline-none focus:border-gold-400"
            />
          </label>

          <label className="block">
            <span className="text-sm text-gold-300/80">Mot de passe</span>
            <input
              type="password"
              required
              minLength={8}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-hextech-700 bg-hextech-950 px-3 py-2 text-gold-300 outline-none focus:border-gold-400"
            />
          </label>

          {isRegister && (
            <label className="block">
              <span className="text-sm text-gold-300/80">Confirmer le mot de passe</span>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                aria-invalid={mismatch}
                aria-describedby={mismatch ? 'password-mismatch' : undefined}
                className={`mt-1 w-full rounded-lg border bg-hextech-950 px-3 py-2 text-gold-300 outline-none ${
                  mismatch ? 'border-red-500' : 'border-hextech-700 focus:border-gold-400'
                }`}
              />
              {mismatch && (
                <span id="password-mismatch" className="mt-1 block text-sm text-red-300">
                  Les deux mots de passe ne correspondent pas.
                </span>
              )}
            </label>
          )}

          {error && (
            <p role="alert" className="rounded-lg bg-red-950/60 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || mismatch}
            className="w-full rounded-lg bg-gold-400 px-4 py-2 font-semibold text-hextech-950 transition hover:brightness-110 disabled:opacity-50"
          >
            {submitting ? 'Un instant…' : submitLabel}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gold-300/60">
          {footer.text}{' '}
          <Link to={footer.to} className="text-gold-400 underline underline-offset-4">
            {footer.linkLabel}
          </Link>
        </p>
      </div>
    </div>
  );
}
