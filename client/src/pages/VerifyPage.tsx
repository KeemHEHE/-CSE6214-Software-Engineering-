import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';

// FR-02: the emailed link opens this page with the email and token filled in.
export function VerifyPage() {
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get('email') ?? '');
  const [token, setToken] = useState(params.get('token') ?? '');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.verify({ email: email.trim(), token: token.trim() });
      navigate('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    }
  }

  return (
    <div className="auth-page">
      <h1>Verify your account</h1>
      <p>Open the link we emailed you, or paste the verification token here.</p>
      <form onSubmit={handleSubmit}>
        <label>
          MMU email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Verification token
          <input value={token} onChange={(e) => setToken(e.target.value)} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit">Verify</button>
      </form>
      <p>
        <Link to="/login">Back to log in</Link>
      </p>
    </div>
  );
}
