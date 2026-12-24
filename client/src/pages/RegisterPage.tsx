import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../api';

// Wireframe 9 (UC-02): Create an account, for MMU students and staff only (FR-01, FR-02).
export function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Enter your full name.';
    if (!/^[^\s@]+@(student\.)?mmu\.edu\.my$/i.test(email.trim())) next.email = 'Use your @mmu.edu.my or @student.mmu.edu.my email.';
    if (password.length < 8) next.password = 'Password must be at least 8 characters.';
    if (confirm !== password) next.confirm = 'The two passwords do not match.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const result = await api.register({ name: name.trim(), email: email.trim(), phone: phone.trim() || undefined, password });
      setDone(result.message);
    } catch (err) {
      const field = err instanceof ApiError && typeof err.body.field === 'string' ? err.body.field : 'form';
      setErrors({ [field]: err instanceof Error ? err.message : 'Registration failed' });
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="auth-page">
        <h1>Check your email</h1>
        <p>{done}</p>
        <p>Your account starts working once you open it.</p>
        <p>
          Got a verification token instead? <Link to={`/verify?email=${encodeURIComponent(email.trim())}`}>Verify account</Link>
        </p>
        <p>
          <Link to="/login">Back to log in</Link>
        </p>
      </div>
    );
  }

  const err = (k: string) => (errors[k] ? <span className="error">{errors[k]}</span> : null);
  return (
    <div className="auth-page">
      <h1>Create an account</h1>
      <p>For MMU students and staff.</p>
      {errors.form && <p className="error">{errors.form}</p>}
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Full name
          <input value={name} className={errors.name ? 'field-error' : undefined} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          {err('name')}
        </label>
        <label>
          MMU email
          <input type="email" value={email} className={errors.email ? 'field-error' : undefined} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          <span className="hint">Use your @mmu.edu.my or @student.mmu.edu.my email.</span>
          {err('email')}
        </label>
        <label>
          Phone (optional)
          <input value={phone} className={errors.phone ? 'field-error' : undefined} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
          {err('phone')}
        </label>
        <label>
          Password
          <input type="password" value={password} className={errors.password ? 'field-error' : undefined} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
          {err('password')}
        </label>
        <label>
          Confirm password
          <input type="password" value={confirm} className={errors.confirm ? 'field-error' : undefined} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
          {err('confirm')}
        </label>
        <button type="submit" disabled={busy}>
          Create account
        </button>
      </form>
      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}
