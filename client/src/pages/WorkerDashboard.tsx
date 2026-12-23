import { useCallback, useEffect, useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { api } from '../api';
import type { CollectionTask, Bin } from '../api';
import { addDaysIso, binCode, label, parseDbTime, prettyDate, taskCode, titleCase, todayIso } from '../format';

const FILL_STATUSES = ['EMPTY', 'HALF', 'FULL', 'OVERFLOWING', 'DAMAGED'];
const PRIORITY_RANK: Record<string, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };

interface BinEntry {
  weight_kg: string;
  fill_status_after: string;
}

const byTimeThenPriority = (a: CollectionTask, b: CollectionTask) =>
  (a.time_slot ?? '99:99').localeCompare(b.time_slot ?? '99:99') ||
  (PRIORITY_RANK[a.priority] ?? 3) - (PRIORITY_RANK[b.priority] ?? 3);

// UC-11, UC-12, OPT-04 (Wireframe 3): Today's tasks and Upcoming (7 days), with the collection form.
export function WorkerDashboard({ view = 'today' }: { view?: 'today' | 'upcoming' }) {
  const [tasks, setTasks] = useState<CollectionTask[]>([]);
  const [suggestedIds, setSuggestedIds] = useState<number[] | null>(null);
  const [binsByTask, setBinsByTask] = useState<Record<number, Bin[]>>({});
  const [entries, setEntries] = useState<Record<string, BinEntry>>({});
  const [remarks, setRemarks] = useState<Record<number, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [errorTask, setErrorTask] = useState<number | null>(null);

  const today = todayIso();
  const weekEnd = addDaysIso(today, 7);

  const refresh = useCallback(async () => {
    setTasks(await api.getTasks());
  }, []);

  useEffect(() => {
    refresh().catch((err) => setError(err.message));
  }, [refresh]);

  // Load the bins of every in-progress task, limited to the task's waste type when it has one.
  useEffect(() => {
    tasks
      .filter((t) => t.status === 'IN_PROGRESS' && !binsByTask[t.task_id])
      .forEach((t) => {
        api
          .getBins(t.point_id)
          .then((bins) => {
            const relevant = bins.filter((b) => b.is_active && (!t.waste_type || b.waste_type === t.waste_type));
            setBinsByTask((prev) => ({ ...prev, [t.task_id]: relevant }));
          })
          .catch((err) => setError(err.message));
      });
  }, [tasks, binsByTask]);

  const todays = useMemo(() => {
    const list = tasks.filter((t) => t.scheduled_date === today).sort(byTimeThenPriority);
    if (!suggestedIds) return list;
    // OPT-04: open tasks in the suggested order first; it is only a view and changes no task.
    const rank = (t: CollectionTask) => {
      const i = suggestedIds.indexOf(t.task_id);
      return i === -1 ? suggestedIds.length : i;
    };
    const open = list.filter((t) => t.status === 'ASSIGNED' || t.status === 'IN_PROGRESS').sort((a, b) => rank(a) - rank(b));
    return [...open, ...list.filter((t) => !open.includes(t))];
  }, [tasks, today, suggestedIds]);

  const upcoming = useMemo(
    () =>
      tasks
        .filter((t) => t.scheduled_date > today && t.scheduled_date <= weekEnd)
        .sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date) || byTimeThenPriority(a, b)),
    [tasks, today, weekEnd]
  );
  const overdue = tasks.filter((t) => t.scheduled_date < today && (t.status === 'ASSIGNED' || t.status === 'IN_PROGRESS'));

  function fail(taskId: number | null, err: unknown, fallback: string) {
    setErrorTask(taskId);
    setError(err instanceof Error ? err.message : fallback);
  }

  async function handleSuggest() {
    setError(null);
    if (suggestedIds) return setSuggestedIds(null);
    try {
      const order = await api.getSuggestedOrder();
      setSuggestedIds(order.map((t) => t.task_id));
    } catch (err) {
      fail(null, err, 'Could not get the suggested order');
    }
  }

  async function handleStart(taskId: number) {
    setError(null);
    try {
      await api.startTask(taskId);
      await refresh();
    } catch (err) {
      fail(taskId, err, 'Failed to start task');
    }
  }

  function setEntry(taskId: number, binId: number, field: keyof BinEntry, value: string) {
    const key = `${taskId}-${binId}`;
    setEntries((prev) => {
      const current: BinEntry = prev[key] ?? { weight_kg: '', fill_status_after: 'EMPTY' };
      return { ...prev, [key]: { ...current, [field]: value } };
    });
  }

  async function handleComplete(task: CollectionTask) {
    const bins = binsByTask[task.task_id] ?? [];
    setError(null);
    const records = [];
    for (const b of bins) {
      const entry = entries[`${task.task_id}-${b.bin_id}`] ?? { weight_kg: '', fill_status_after: 'EMPTY' };
      const weight = Number(entry.weight_kg);
      if (entry.weight_kg === '' || Number.isNaN(weight) || weight < 0 || weight > 500) {
        return fail(task.task_id, new Error(`Enter a weight between 0 and 500 kg for bin ${binCode(b.bin_id)}`), '');
      }
      records.push({ bin_id: b.bin_id, weight_kg: weight, fill_status_after: entry.fill_status_after });
    }
    try {
      await api.completeTask(task.task_id, records, remarks[task.task_id]);
      await refresh();
    } catch (err) {
      fail(task.task_id, err, 'Failed to complete task');
    }
  }

  async function handleMissed(task: CollectionTask) {
    setError(null);
    const reason = remarks[task.task_id]?.trim();
    if (!reason) return fail(task.task_id, new Error('Add remarks explaining why the task was missed'), '');
    try {
      await api.missTask(task.task_id, reason);
      await refresh();
    } catch (err) {
      fail(task.task_id, err, 'Failed to mark task missed');
    }
  }

  const source = (t: CollectionTask) => (t.report_id ? `Report #${t.report_id}` : 'Schedule');
  const completedToday = todays.filter((t) => t.status === 'COMPLETED').length;
  const inProgress = [...overdue, ...todays].filter((t) => t.status === 'IN_PROGRESS');

  function renderCollectionPanel(task: CollectionTask) {
    const bins = binsByTask[task.task_id];
    const damaged = bins?.some((b) => entries[`${task.task_id}-${b.bin_id}`]?.fill_status_after === 'DAMAGED');
    return (
      <section className="panel" key={task.task_id}>
        <h3>
          Task {taskCode(task.task_id)} · {task.point_name} <span className="badge">IN PROGRESS</span>
          {task.started_at && (
            <span className="hint"> · Started {parseDbTime(task.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          )}
        </h3>
        {errorTask === task.task_id && error && <p className="error">{error}</p>}

        {!bins && <p>Loading bins…</p>}
        {bins && bins.length === 0 && <p>No active bins at this point.</p>}
        {bins?.map((bin) => (
          <div key={bin.bin_id} className="toolbar">
            <strong>
              Bin {binCode(bin.bin_id)} · {titleCase(bin.waste_type)}
            </strong>
            <label>
              Weight (kg){' '}
              <input
                type="number"
                step="0.1"
                min="0"
                max="500"
                value={entries[`${task.task_id}-${bin.bin_id}`]?.weight_kg ?? ''}
                onChange={(e) => setEntry(task.task_id, bin.bin_id, 'weight_kg', e.target.value)}
              />
            </label>
            <label>
              Status after{' '}
              <select
                value={entries[`${task.task_id}-${bin.bin_id}`]?.fill_status_after ?? 'EMPTY'}
                onChange={(e) => setEntry(task.task_id, bin.bin_id, 'fill_status_after', e.target.value)}
              >
                {FILL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {titleCase(s)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ))}
        {damaged && <p className="hint">Choosing Damaged raises a High priority report for the officers.</p>}

        <label>
          Remarks
          <textarea
            placeholder="Required if the task is missed"
            value={remarks[task.task_id] ?? ''}
            onChange={(e) => setRemarks((prev) => ({ ...prev, [task.task_id]: e.target.value }))}
          />
        </label>
        <div className="row-actions">
          <button onClick={() => handleMissed(task)}>Missed</button>
          {bins && <button onClick={() => handleComplete(task)}>COMPLETE</button>}
        </div>
      </section>
    );
  }

  const tabs = (
    <div className="toolbar">
      <NavLink to="/worker" end className={({ isActive }) => (isActive ? 'active' : undefined)}>
        Today
      </NavLink>
      <NavLink to="/worker/upcoming" className={({ isActive }) => (isActive ? 'active' : undefined)}>
        Upcoming (7 days)
      </NavLink>
    </div>
  );

  if (view === 'upcoming') {
    return (
      <div>
        <h1>Upcoming tasks</h1>
        {tabs}
        {error && errorTask === null && <p className="error">{error}</p>}
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Point</th>
              <th>Waste</th>
              <th>Time</th>
              <th>Source</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>
            {upcoming.length === 0 && (
              <tr>
                <td colSpan={6}>No tasks for the next 7 days.</td>
              </tr>
            )}
            {upcoming.map((t) => (
              <tr key={t.task_id}>
                <td>{prettyDate(t.scheduled_date)}</td>
                <td>{t.point_name}</td>
                <td>{t.waste_type ? titleCase(t.waste_type) : 'All'}</td>
                <td>{t.time_slot ?? '–'}</td>
                <td>{source(t)}</td>
                <td>
                  <span className={`badge ${t.priority.toLowerCase()}`}>{t.priority}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <h1>Today's tasks · {prettyDate(today)}</h1>
        <button onClick={handleSuggest}>{suggestedIds ? 'Back to time order' : '🧭 Suggest visiting order'}</button>
      </div>
      {tabs}
      {error && errorTask === null && <p className="error">{error}</p>}
      {suggestedIds && (
        <p className="hint">Open tasks are listed nearest first from the facilities office. This is only a suggestion and changes no task.</p>
      )}

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Point</th>
            <th>Waste</th>
            <th>Time</th>
            <th>Source</th>
            <th>Priority</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {[...overdue, ...todays].length === 0 && (
            <tr>
              <td colSpan={7}>No tasks assigned for today.</td>
            </tr>
          )}
          {[...overdue, ...todays].map((t, i) => (
            <tr key={t.task_id} className={t.status === 'COMPLETED' ? 'dim' : undefined}>
              <td>{i + 1}</td>
              <td>
                {t.point_name}
                {t.scheduled_date < today && <span className="badge danger"> overdue</span>}
              </td>
              <td>{t.waste_type ? titleCase(t.waste_type) : 'All'}</td>
              <td>{t.time_slot ?? '–'}</td>
              <td>{source(t)}</td>
              <td>
                <span className={`badge ${t.priority.toLowerCase()}`}>{t.priority}</span>
              </td>
              <td>
                {t.status === 'ASSIGNED' && <button onClick={() => handleStart(t.task_id)}>Start</button>}
                {t.status !== 'ASSIGNED' && <span className="badge muted">{label(t.status)}</span>}
                {errorTask === t.task_id && t.status === 'ASSIGNED' && error && <div className="error">{error}</div>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="hint">
        {todays.length} task{todays.length === 1 ? '' : 's'} · {completedToday} completed
      </p>

      {inProgress.map((t) => renderCollectionPanel(t))}
    </div>
  );
}
