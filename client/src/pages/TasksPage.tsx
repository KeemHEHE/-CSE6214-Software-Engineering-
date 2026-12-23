import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import type { CollectionTask } from '../api';
import { label, prettyDate, taskCode, titleCase, todayIso } from '../format';

interface Worker {
  user_id: number;
  name: string;
}

const LOCKED = ['IN_PROGRESS', 'COMPLETED'];

// UC-10 (Wireframe 6): unassigned tasks, assigned tasks and active workers for one day.
export function TasksPage() {
  const [date, setDate] = useState(todayIso());
  const [tasks, setTasks] = useState<CollectionTask[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [workerId, setWorkerId] = useState<number | ''>('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const [t, w] = await Promise.all([api.getTasks(), api.getWorkers()]);
    setTasks(t);
    setWorkers(w);
  }, []);

  useEffect(() => {
    refresh().catch((err) => setError(err.message));
  }, [refresh]);

  // Selection belongs to the visible day.
  useEffect(() => setSelected([]), [date]);

  const dayTasks = useMemo(() => tasks.filter((t) => t.scheduled_date === date), [tasks, date]);
  const unassigned = dayTasks.filter((t) => t.status === 'UNASSIGNED');
  const assigned = dayTasks.filter((t) => t.status !== 'UNASSIGNED' && t.status !== 'MISSED');
  const countFor = (id: number) => assigned.filter((t) => t.worker_id === id).length;
  const workerName = workers.find((w) => w.user_id === workerId)?.name;

  const source = (t: CollectionTask) => (t.report_id ? `Report #${t.report_id}` : 'Schedule');
  const priorityClass = (p: string) => p.toLowerCase();

  function toggle(id: number) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  async function assign(ids: number[], worker: number) {
    setError(null);
    setMessage(null);
    const results = await Promise.allSettled(ids.map((id) => api.assignTask(id, worker)));
    const failed = results.filter((r): r is PromiseRejectedResult => r.status === 'rejected');
    const name = workers.find((w) => w.user_id === worker)?.name ?? 'the worker';
    if (failed.length) setError(failed[0].reason instanceof Error ? failed[0].reason.message : 'Assignment failed');
    if (results.length > failed.length) {
      setMessage(`Assigned ${results.length - failed.length} task${results.length - failed.length === 1 ? '' : 's'} to ${name}.`);
    }
    setSelected([]);
    await refresh();
  }

  async function handleGenerate() {
    setError(null);
    setMessage(null);
    try {
      const result = await api.generateTasks(date);
      setMessage(
        result.generated > 0
          ? `Generated ${result.generated} task${result.generated === 1 ? '' : 's'} for ${result.date}.`
          : `No new tasks for ${result.date}: no active schedule is due that day, or the tasks already exist.`
      );
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate tasks');
    }
  }

  return (
    <div>
      <div className="page-head">
        <h1>Task assignment</h1>
        <div className="toolbar">
          <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
          <button onClick={handleGenerate} title="Tasks are generated automatically at 06:00; this runs the job now">
            Generate tasks for this day
          </button>
        </div>
      </div>
      <p className="hint">{prettyDate(date)}</p>
      {error && <p className="error">{error}</p>}
      {message && <p>{message}</p>}

      <section className="panel">
        <h2>Unassigned tasks ({unassigned.length})</h2>
        <table>
          <thead>
            <tr>
              <th />
              <th>Task</th>
              <th>Point</th>
              <th>Waste</th>
              <th>Time</th>
              <th>Source</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>
            {unassigned.length === 0 && (
              <tr>
                <td colSpan={7}>No unassigned tasks for this day.</td>
              </tr>
            )}
            {unassigned.map((t) => (
              <tr key={t.task_id} className={selected.includes(t.task_id) ? 'selected' : undefined}>
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Select ${taskCode(t.task_id)}`}
                    checked={selected.includes(t.task_id)}
                    onChange={() => toggle(t.task_id)}
                  />
                </td>
                <td>{taskCode(t.task_id)}</td>
                <td>{t.point_name}</td>
                <td>{t.waste_type ? titleCase(t.waste_type) : 'All'}</td>
                <td>{t.time_slot ?? '–'}</td>
                <td>{source(t)}</td>
                <td>
                  <span className={`badge ${priorityClass(t.priority)}`}>{t.priority}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="toolbar">
          <select value={workerId} onChange={(e) => setWorkerId(Number(e.target.value) || '')}>
            <option value="">Choose a worker</option>
            {workers.map((w) => (
              <option key={w.user_id} value={w.user_id}>
                {w.name} ({countFor(w.user_id)} today)
              </option>
            ))}
          </select>
          <button disabled={selected.length === 0 || !workerId} onClick={() => workerId && assign(selected, workerId)}>
            Assign {selected.length} task{selected.length === 1 ? '' : 's'}
            {workerName ? ` to ${workerName}` : ''}
          </button>
        </div>
      </section>

      <section className="panel">
        <h2>Assigned tasks</h2>
        <table>
          <thead>
            <tr>
              <th>Task</th>
              <th>Point</th>
              <th>Worker</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {assigned.length === 0 && (
              <tr>
                <td colSpan={5}>No assigned tasks for this day.</td>
              </tr>
            )}
            {assigned.map((t) => (
              <tr key={t.task_id}>
                <td>{taskCode(t.task_id)}</td>
                <td>{t.point_name}</td>
                <td>{t.worker_name ?? '–'}</td>
                <td>
                  <span className="badge">{label(t.status)}</span>
                </td>
                <td>
                  {LOCKED.includes(t.status) ? (
                    <span className="hint">🔒 Locked</span>
                  ) : (
                    <select
                      aria-label={`Reassign ${taskCode(t.task_id)}`}
                      value=""
                      onChange={(e) => e.target.value && assign([t.task_id], Number(e.target.value))}
                    >
                      <option value="">Reassign…</option>
                      {workers
                        .filter((w) => w.user_id !== t.worker_id)
                        .map((w) => (
                          <option key={w.user_id} value={w.user_id}>
                            {w.name}
                          </option>
                        ))}
                    </select>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h2>Active workers</h2>
        {workers.length === 0 && <p>No active workers.</p>}
        <ul>
          {workers.map((w) => (
            <li key={w.user_id}>
              {w.name} <span className="hint">· {countFor(w.user_id)} task{countFor(w.user_id) === 1 ? '' : 's'} today</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
