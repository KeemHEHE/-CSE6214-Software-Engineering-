import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../api';
import type { Profile } from '../api';

const ROLE_LABEL: Record<string, string> = {
  STUDENT_STAFF: 'Student / Staff',
  WORKER: 'Collection Worker',
  OFFICER: 'Sustainability Officer',
  ADMIN: 'Administrator',
};

const PHONE_RE = /^\+?[0-9][0-9 -]{6,14}$/;

// UC-03 / FR-06: view and edit own name and phone, change password.
export function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [emailNotify, setEmailNotify] = useState(true);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  function apply(p: Profile) {
    setProfile(p);
    setName(p.name);
    setPhone(p.phone ?? '');
    setEmailNotify(p.email_notify === 1);
  }

  useEffect(() => {
    api
      .getMe()
      .then(apply)
      .catch((err) => setProfileErr(err.message));
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    if (name.trim() === '') return setProfileErr('Name is required');
    if (phone.trim() !== '' && !PHONE_RE.test(phone.trim())) return setProfileErr('Phone number format is invalid');
    try {
      await api.updateMe({ name: name.trim(), phone: phone.trim() === '' ? null : phone.trim(), email_notify: emailNotify });
      apply(await api.getMe());
      setProfileMsg('Profile saved.');
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : 'Failed to save profile');
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    setPwErr(null);
    if (newPassword.length < 8) return setPwErr('New password must be at least 8 characters');
    if (newPassword !== confirm) return setPwErr('The two new passwords do not match');
    try {
      await api.updateMe({ current_password: currentPassword, password: newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirm('');
      setPwMsg('Password changed.');
    } catch (err) {
      setPwErr(err instanceof Error ? err.message : 'Failed to change password');
    }
  }

  return (
    <div>
      <h1>My Profile</h1>

      {!profile && !profileErr && <p>Loading…</p>}

      {profile && (
        <section>
          <h2>Details</h2>
          <p>
            <strong>Email:</strong> {profile.email} · <strong>Role:</strong> {ROLE_LABEL[profile.role] ?? profile.role}
          </p>
          <form onSubmit={handleSave}>
            <label>
              Name
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required />
            </label>
            <label>
              Phone
              <input
                value={phone}
                placeholder="e.g. 012-3456789"
                onChange={(e) => setPhone(e.target.value)}
                maxLength={20}
              />
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="checkbox"
                style={{ width: 'auto', margin: 0 }}
                checked={emailNotify}
                onChange={(e) => setEmailNotify(e.target.checked)}
              />
              Also email me my notifications
            </label>
            {profileErr && <p className="error">{profileErr}</p>}
            {profileMsg && <p>{profileMsg}</p>}
            <button type="submit">Save</button>
          </form>
        </section>
      )}
      {!profile && profileErr && <p className="error">{profileErr}</p>}

      <section>
        <h2>Change Password</h2>
        <form onSubmit={handleChangePassword}>
          <input
            type="password"
            placeholder="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="New password (min 8 characters)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
          {pwErr && <p className="error">{pwErr}</p>}
          {pwMsg && <p>{pwMsg}</p>}
          <button type="submit">Change password</button>
        </form>
      </section>
    </div>
  );
}
