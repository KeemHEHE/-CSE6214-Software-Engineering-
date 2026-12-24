import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, photoUrl } from '../api';
import type { RecyclingPoint, WasteReport, ReportDetail, StatusLogEntry } from '../api';
import { binCode, label, titleCase } from '../format';

const CLOSED = ['RESOLVED', 'REJECTED', 'DUPLICATE'];
const STATUSES = ['SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED', 'RESOLVED', 'REJECTED', 'DUPLICATE'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'] as const;

const PRIORITY_RANK: Record<string, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };

// WF2 note 1: sorted highest priority first, then newest first.
const sortQueue = (a: WasteReport, b: WasteReport) =>
  (PRIORITY_RANK[a.priority] ?? 3) - (PRIORITY_RANK[b.priority] ?? 3) || b.created_at.localeCompare(a.created_at);

// UC-13: officers review the reports queue, set priority and resolve, reject or close reports.
export function ReportsQueuePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const selectedId = id ? Number(id) : null;

  const [reports, setReports] = useState<WasteReport[]>([]);
  const [points, setPoints] = useState<RecyclingPoint[]>([]);
  const [detail, setDetail] = useState<ReportDetail | null>(null);
  const [history, setHistory] = useState<StatusLogEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState('OPEN');
  const [pointFilter, setPointFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [search, setSearch] = useState('');

  const [duplicateOf, setDuplicateOf] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  const pointName = (pid: number) => points.find((p) => p.point_id === pid)?.name ?? `Point #${pid}`;

  async function refreshList() {
    const [r, p] = await Promise.all([api.getReports(), api.getPoints()]);
    setReports(r);
    setPoints(p);
  }

  async function refreshDetail(reportId: number) {
    const [d, h] = await Promise.all([api.getReport(reportId), api.getReportHistory(reportId)]);
    setDetail(d);
    setHistory(h);
  }

  useEffect(() => {
    refreshList().catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    setDuplicateOf('');
    setRejectReason('');
    if (selectedId === null) {
      setDetail(null);
      setHistory([]);
      return;
    }
    refreshDetail(selectedId).catch((err) => {
      setDetail(null);
      setError(err.message);
    });
  }, [selectedId]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...reports].sort(sortQueue).filter((r) => {
      if (statusFilter === 'OPEN' ? CLOSED.includes(r.status) : statusFilter !== 'ALL' && r.status !== statusFilter) {
        return false;
      }
      if (pointFilter && r.point_id !== Number(pointFilter)) return false;
      if (priorityFilter && r.priority !== priorityFilter) return false;
      if (q && !`${r.report_id} ${r.description} ${r.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [reports, statusFilter, pointFilter, priorityFilter, search]);

  // Run an action on the selected report, then reload the list and detail.
  async function act(fn: () => Promise<unknown>, success: string) {
    if (selectedId === null) return;
    setError(null);
    setMessage(null);
    try {
      await fn();
      setMessage(success);
      await Promise.all([refreshList(), refreshDetail(selectedId)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    }
  }

  const isClosed = detail ? CLOSED.includes(detail.status) : false;

  return (
    <div>
      <h1>Reports queue</h1>
      {error && <p className="error">{error}</p>}
      {message && (
        <p>
          {message} {message.includes('Open Tasks') && <Link to="/tasks">Go to Task assignment ›</Link>}
        </p>
      )}

      <div className="toolbar">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="OPEN">Open</option>
          <option value="ALL">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {label(s)}
            </option>
          ))}
        </select>
        <select value={pointFilter} onChange={(e) => setPointFilter(e.target.value)}>
          <option value="">All points</option>
          {points.map((p) => (
            <option key={p.point_id} value={p.point_id}>
              {p.name}
            </option>
          ))}
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="">Priority</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <input placeholder="Search ID or text" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Point</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Submitted</th>
          </tr>
        </thead>
        <tbody>
          {visible.length === 0 && (
            <tr>
              <td colSpan={6}>No reports match these filters.</td>
            </tr>
          )}
          {visible.map((r) => (
            <tr
              key={r.report_id}
              onClick={() => navigate(`/reports/${r.report_id}`)}
              style={{ cursor: 'pointer', fontWeight: r.report_id === selectedId ? 700 : undefined }}
            >
              <td>#{r.report_id}</td>
              <td>{pointName(r.point_id)}</td>
              <td>{titleCase(r.category).replace(/_/g, ' ')}</td>
              <td>
                <span className={`badge ${r.priority.toLowerCase()}`}>{r.priority}</span>
              </td>
              <td>{label(r.status)}</td>
              <td>{r.created_at}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedId !== null && detail && (
        <section>
          <h2>
            Report #{detail.report_id} <span className="badge">{label(detail.status)}</span>
          </h2>
          <p>
            <strong>Reporter:</strong> {detail.reporter_name} · <strong>Point:</strong> {detail.point_name} ·{' '}
            <strong>Bin:</strong>{' '}
            {detail.bin_id ? `${binCode(detail.bin_id)}${detail.bin_waste_type ? ` ${titleCase(detail.bin_waste_type)}` : ''}` : 'none'}
          </p>
          <p>
            <strong>Category:</strong> {label(detail.category)}
          </p>
          <p>“{detail.description}”</p>
          <div className="panel" style={{ textAlign: 'center' }}>
            {detail.photo_path ? <img src={photoUrl(detail.photo_path)} alt="Report" style={{ maxWidth: '100%', maxHeight: 200 }} /> : '[ no photo ]'}
          </div>
          {detail.duplicate_of_id && <p>Duplicate of report #{detail.duplicate_of_id}</p>}

          <label>
            Priority:{' '}
            <select
              value={detail.priority}
              disabled={detail.status !== 'SUBMITTED'}
              title={detail.status !== 'SUBMITTED' ? 'Priority can only be set on a newly submitted report' : undefined}
              onChange={(e) =>
                act(() => api.setReportPriority(detail.report_id, e.target.value as (typeof PRIORITIES)[number]), 'Priority updated.')
              }
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          {!isClosed && (
            <div className="toolbar">
              <button
                onClick={() =>
                  act(() => api.createTaskFromReport(detail.report_id), 'Collection task created. Open Tasks to assign it to a worker.')
                }
              >
                Create collection task
              </button>
              <button onClick={() => act(() => api.resolveReport(detail.report_id), 'Report resolved.')}>Resolve</button>
            </div>
          )}
          {!isClosed && (
            <div className="toolbar">
              <input
                type="number"
                min={1}
                placeholder="Duplicate of report #"
                value={duplicateOf}
                onChange={(e) => setDuplicateOf(e.target.value)}
              />
              <button
                disabled={!duplicateOf || Number(duplicateOf) === detail.report_id}
                onClick={() => act(() => api.markDuplicate(detail.report_id, Number(duplicateOf)), 'Marked as duplicate.')}
              >
                Mark duplicate
              </button>
            </div>
          )}
          {!isClosed && (
            <div className="toolbar">
              <input
                placeholder="Rejection reason (optional)"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
              <button onClick={() => act(() => api.rejectReport(detail.report_id, rejectReason || undefined), 'Report rejected.')}>
                Reject
              </button>
            </div>
          )}

          <h3>Status history</h3>
          <ul>
            {history.map((h) => (
              <li key={h.log_id}>
                {h.old_status ? `${label(h.old_status)} → ` : ''}
                {label(h.new_status)} · {h.changed_at}
                {h.changed_by_name ? ` (${h.changed_by_name})` : ''}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
