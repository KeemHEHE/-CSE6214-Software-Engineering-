import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api, ApiError } from '../api';
import type { Role, UserPage } from '../api';
import { useAuth } from '../auth/AuthContext';
import { titleCase } from '../format';

// Wireframe 10 (UC-04): User management, administrator only.
const ROLE_TEXT: Record<Role, string> = {
  STUDENT_STAFF: 'Student/Staff',
  WORKER: 'Worker',
  OFFICER: 'Officer',
  ADMIN: 'Admin',
};
const STAFF_ROLES: { value: Role; text: string }[] = [
  { value: 'WORKER', text: 'Collection Worker' },
  { value: 'OFFICER', text: 'Sustainability Officer' },
  { value: 'ADMIN', text: 'Administrator' },
];
const STATUSES = ['ACTIVE', 'INACTIVE', 'PENDING', 'LOCKED'];

export function AdminDashboard() {
  const { user: me } = useAuth();
  const [data, setData] = useState<UserPage | null>(null);
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('WORKER');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Search runs shortly after typing stops.
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    try {
      setData(await api.getUsers({ q, role: roleFilter, status: statusFilter, page, pageSize: 10 }));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load users');
    }
  }, [q, roleFilter, statusFilter, page]);

  useEffect(() => {
    void load();
  }, [load]);

  async function act(fn: () => Promise<unknown>, done?: string) {
    setError(null);
    setNotice(null);
    try {
      await fn();
      if (done) setNotice(done);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    }
    await load();
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setNotice(null);
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Enter the full name.';
    if (!/^[^\s@]+@(student\.)?mmu\.edu\.my$/i.test(email.trim())) next.email = 'Use an @mmu.edu.my address.';
    setFormErrors(next);
    if (Object.keys(next).length) return;
    try {
      await api.createUser({ name: name.trim(), email: email.trim(), role });
      setNotice(`Account created. ${email.trim()} will get an email link to set a password.`);
      setName('');
      setEmail('');
      setPage(1);
      await load();
    } catch (err) {
      const field = err instanceof ApiError && typeof err.body.field === 'string' ? err.body.field : 'form';
      setFormErrors({ [field]: err instanceof Error ? err.message : 'Failed to create account' });
    }
  }

  const from = data && data.total ? (data.page - 1) * data.pageSize + 1 : 0;
  const to = data ? from + data.users.length - (data.total ? 1 : 0) : 0;

  return (
    <div>
      <h1>User management</h1>
      {error && <p className="error">{error}</p>}
      {notice && <p className="success">{notice}</p>}

      <div className="split" style={{ gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)" }}>
        <div>
          <div className="toolbar">
            <input placeholder="Search name or email" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search users" />
            <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }} aria-label="Filter by role">
              <option value="">All roles</option>
              {(Object.keys(ROLE_TEXT) as Role[]).map((r) => (
                <option key={r} value={r}>
                  {ROLE_TEXT[r]}
                </option>
              ))}
            </select>
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} aria-label="Filter by status">
              <option value="">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {titleCase(s)}
                </option>
              ))}
            </select>
          </div>

          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data && data.users.length === 0 && (
                <tr>
                  <td colSpan={5}>No users match these filters.</td>
                </tr>
              )}
              {data?.users.map((u) => {
                const self = u.user_id === me?.id;
                const inactive = u.status === 'INACTIVE';
                return (
                  <tr key={u.user_id} className={inactive ? 'dim' : undefined}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <select
                        value={u.role}
                        disabled={self}
                        title={self ? 'You cannot change your own role' : undefined}
                        aria-label={`Role for ${u.name}`}
                        style={{ minWidth: 130, width: "auto" }}
                        onChange={(e) => act(() => api.setUserRole(u.user_id, e.target.value as Role), `${u.name} is now ${ROLE_TEXT[e.target.value as Role]}.`)}
                      >
                        {(Object.keys(ROLE_TEXT) as Role[]).map((r) => (
                          <option key={r} value={r}>
                            {ROLE_TEXT[r]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <span className={`badge ${u.status === 'ACTIVE' ? '' : u.status === 'INACTIVE' ? 'muted' : 'warn'}`}>{u.status}</span>
                    </td>
                    <td>
                      <button
                        disabled={self || u.status === 'PENDING'}
                        title={self ? 'You cannot deactivate your own account' : u.status === 'PENDING' ? 'Waiting for the user to verify their email' : undefined}
                        onClick={() =>
                          act(
                            () => api.setUserStatus(u.user_id, inactive || u.status === 'LOCKED' ? 'ACTIVE' : 'INACTIVE'),
                            inactive || u.status === 'LOCKED' ? `${u.name} can log in again.` : `${u.name} was deactivated and can no longer log in.`
                          )
                        }
                      >
                        {inactive || u.status === 'LOCKED' ? 'Activate' : 'Deactivate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {data && (
            <div className="toolbar">
              <span className="hint">
                {data.total === 0 ? '0 users' : `${from}–${to} of ${data.total} users · page ${data.page} of ${data.pages}`}
              </span>
              <button disabled={data.page <= 1} onClick={() => setPage(data.page - 1)}>
                ‹ Previous
              </button>
              <button disabled={data.page >= data.pages} onClick={() => setPage(data.page + 1)}>
                Next ›
              </button>
            </div>
          )}
        </div>

        <aside className="panel">
          <h2>Create staff account</h2>
          {formErrors.form && <p className="error">{formErrors.form}</p>}
          <form onSubmit={handleCreate} noValidate>
            <label>
              Full name
              <input value={name} className={formErrors.name ? 'field-error' : undefined} onChange={(e) => setName(e.target.value)} />
              {formErrors.name && <span className="error">{formErrors.name}</span>}
            </label>
            <label>
              MMU email
              <input type="email" value={email} className={formErrors.email ? 'field-error' : undefined} onChange={(e) => setEmail(e.target.value)} />
              {formErrors.email && <span className="error">{formErrors.email}</span>}
            </label>
            <label>
              Role
              <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
                {STAFF_ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.text}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit">Create account</button>
          </form>
          <p className="hint">Students and staff register themselves. The new user sets a password through the emailed link.</p>
        </aside>
      </div>
    </div>
  );
}
