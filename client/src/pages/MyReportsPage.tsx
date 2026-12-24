import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api, photoUrl } from '../api';
import type { LeaderboardResponse, ReportDetail, StatusLogEntry, WasteReport } from '../api';
import { useAuth } from '../auth/AuthContext';
import { binCode, label, reportCode, shortDateTime, titleCase } from '../format';

// Wireframe 7 (UC-08, OPT-01): My Reports and Report Detail.
const OPEN = ['SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED'];
const CLOSED = ['RESOLVED', 'REJECTED', 'DUPLICATE'];
const NEXT_STEP: Record<string, string> = {
  SUBMITTED: 'Under Review',
  UNDER_REVIEW: 'Assigned',
  ASSIGNED: 'Resolved · Waiting for collection',
};

export function MyReportsPage() {
  const { id } = useParams();
  const selectedId = id ? Number(id) : null;
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [reports, setReports] = useState<WasteReport[]>([]);
  const [summary, setSummary] = useState<LeaderboardResponse['me']>(null);
  const [filter, setFilter] = useState('ALL');
  const [detail, setDetail] = useState<ReportDetail | null>(null);
  const [history, setHistory] = useState<StatusLogEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const submitted = (location.state as { submitted?: number } | null)?.submitted;

  useEffect(() => {
    api.getReports().then(setReports).catch((e) => setError(e.message));
    api.getLeaderboard('all').then((l) => setSummary(l.me)).catch(() => undefined);
  }, []);

  useEffect(() => {
    setDetail(null);
    setHistory([]);
    if (selectedId === null) return;
    Promise.all([api.getReport(selectedId), api.getReportHistory(selectedId)])
      .then(([d, h]) => {
        setDetail(d);
        setHistory(h);
      })
      .catch((e) => setError(e.message));
  }, [selectedId]);

  const visible = reports.filter((r) =>
    filter === 'ALL' ? true : filter === 'OPEN' ? OPEN.includes(r.status) : filter === 'CLOSED' ? CLOSED.includes(r.status) : r.status === filter
  );

  return (
    <div>
      <div className="page-head">
        <h1>My reports</h1>
        <Link to="/report">
          <button type="button">+ Report a Problem</button>
        </Link>
      </div>
      {error && <p className="error">{error}</p>}
      {submitted && <p className="success">Report #{reportCode(submitted)} submitted. The sustainability office has been notified.</p>}

      <div className="panel">
        ⭐ <strong>{summary?.total_points ?? 0} reward points</strong>
        <div className="hint">
          {summary ? `Rank #${summary.rank} on campus` : 'No rank yet'} · <Link to="/leaderboard">View leaderboard ›</Link>
        </div>
      </div>

      <div className="toolbar">
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
          <option value="ALL">All statuses</option>
          <option value="OPEN">Open (submitted, under review, assigned)</option>
          <option value="CLOSED">Closed (resolved, rejected, duplicate)</option>
          {[...OPEN, ...CLOSED].map((s) => (
            <option key={s} value={s}>
              {titleCase(label(s))}
            </option>
          ))}
        </select>
      </div>

      <div className="split">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Point</th>
              <th>Category</th>
              <th>Status</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td colSpan={5}>{reports.length === 0 ? 'You have not reported anything yet.' : 'No reports match this filter.'}</td>
              </tr>
            )}
            {visible.map((r) => (
              <tr
                key={r.report_id}
                className={`selectable${r.report_id === selectedId ? ' selected' : ''}`}
                onClick={() => navigate(`/my-reports/${r.report_id}`)}
              >
                <td>#{reportCode(r.report_id)}</td>
                <td>{r.point_name}</td>
                <td>{titleCase(label(r.category))}</td>
                <td>{label(r.status)}</td>
                <td>{r.points_earned ? `+${r.points_earned}` : '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {detail && (
          <aside className="panel">
            <h2>
              Report #{reportCode(detail.report_id)} <span className="badge">{label(detail.status)}</span>
            </h2>
            <p className="hint">
              {detail.point_name}
              {detail.bin_id ? ` · Bin ${binCode(detail.bin_id)}${detail.bin_waste_type ? ` ${titleCase(detail.bin_waste_type)}` : ''}` : ''} ·{' '}
              {titleCase(label(detail.category))}
            </p>
            <div className="panel" style={{ textAlign: 'center' }}>
              {detail.photo_path ? (
                <img src={photoUrl(detail.photo_path)} alt="Report" style={{ maxWidth: '100%', maxHeight: 200 }} />
              ) : (
                '[ no photo ]'
              )}
            </div>
            {detail.description && <p>“{detail.description}”</p>}
            {detail.duplicate_of_id && <p className="hint">Duplicate of report #{reportCode(detail.duplicate_of_id)}</p>}

            <h3>Status history</h3>
            <ol style={{ paddingLeft: 18 }}>
              {history.map((h) => (
                <li key={h.log_id}>
                  <strong>{titleCase(label(h.new_status))}</strong> · {shortDateTime(h.changed_at)}
                  <div className="hint">{h.changed_by === user?.id ? 'You' : (h.changed_by_name ?? 'System')}</div>
                </li>
              ))}
              {NEXT_STEP[detail.status] && (
                <li style={{ color: 'var(--text-muted)', opacity: 0.6 }}>
                  {NEXT_STEP[detail.status]}
                </li>
              )}
            </ol>
          </aside>
        )}
      </div>
    </div>
  );
}
