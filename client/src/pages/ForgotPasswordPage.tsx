import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

// UC-01 A3 / FR-05: request a password reset token by email.
export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const result = await api.requestReset(email.trim());
      setMessage(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <h1>Forgot Password</h1>
      <p>Enter your MMU email address and we will send you a reset token, valid for 30 minutes.</p>
      <p>
        In this prototype, email sending is stubbed to the server console (no SMTP configured). Check the
        backend's console log for the reset token.
      </p>
      <form onSubmit={handleSubmit}>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        {error && <p className="error">{error}</p>}
        {message && (
          <p>
            {message} <Link to={`/reset-password?email=${encodeURIComponent(email.trim())}`}>Enter your token</Link>
          </p>
        )}
        <button type="submit" disabled={busy}>
          Send reset token
        </button>
      </form>
      <p>
        <Link to="/login">Back to login</Link>
      </p>
    </div>
  );
}
