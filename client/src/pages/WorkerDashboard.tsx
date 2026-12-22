import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import type { CollectionTask, Bin } from '../api';

const FILL_STATUSES = ['EMPTY', 'HALF', 'FULL', 'OVERFLOWING', 'DAMAGED'];
const OPEN = ['ASSIGNED', 'IN_PROGRESS'];
const PRIORITY_MARK: Record<string, string> = { HIGH: '🔴', MEDIUM: '🟠', LOW: '⚪' };

interface BinEntry {
  weight_kg: string;
  fill_status_after: string;
}

// The server generates tasks by UTC date, so "today" uses the same date to stay consistent.
const todayIso = () => new Date().toISOString().slice(0, 10);

// UC-11, UC-12: worker views today's tasks and records the collection.
export function WorkerDashboard() {
  const [tasks, setTasks] = useState<CollectionTask[]>([]);
  const [suggestedOrder, setSuggestedOrder] = useState<CollectionTask[]>([]);
  const [binsByTask, setBinsByTask] = useState<Record<number, Bin[]>>({});
  const [entries, setEntries] = useState<Record<string, BinEntry>>({});
  const [remarks, setRemarks] = useState<Record<number, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [errorTask, setErrorTask] = useState<number | null>(null);

  const today = todayIso();

  const refresh = useCallback(async () => {
    const [t, order] = await Promise.all([api.getTasks(), api.getSuggestedOrder()]);
    setTasks(t);
    setSuggestedOrder(order);
  }, []);

  useEffect(() => {
    refresh().catch((err) => setError(err.message));
  }, [refresh]);

  // Load the bins for every in-progress task automatically, limited to the task's waste type if it has one.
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

  function fail(taskId: number | null, err: unknown, fallback: string) {
    setErrorTask(taskId);
    setError(err instanceof Error ? err.message : fallback);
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
      if (entry.weight_kg === '' || Number.isNaN(weight) || weight < 0) {
        return fail(task.task_id, new Error(`Enter a weight (kg) for bin #${b.bin_id} (${b.waste_type})`), '');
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

  const todays = tasks.filter((t) => t.scheduled_date === today);
  const overdue = tasks.filter((t) => t.scheduled_date < today && OPEN.includes(t.status));
  const upcoming = tasks.filter((t) => t.scheduled_date > today);
  const completedToday = todays.filter((t) => t.status === 'COMPLETED').length;

  function renderTask(task: CollectionTask, allowActions: boolean) {
    const bins = binsByTask[task.task_id];
    return (
      <section key={task.task_id}>
        <h3>
          {PRIORITY_MARK[task.priority] ?? ''} {task.point_name ?? `Point #${task.point_id}`}
        </h3>
        <p>
          Task #{task.task_id} · {task.status.replace('_', ' ')} · {task.priority}
          {task.time_slot ? ` · ${task.time_slot}` : ''}
          {task.waste_type ? ` · ${task.waste_type}` : ''}
          {task.report_id ? ` · from report #${task.report_id}` : ' · scheduled'}
          {task.scheduled_date !== today ? ` · ${task.scheduled_date}` : ''}
        </p>
        {errorTask === task.task_id && error && <p className="error">{error}</p>}

        {allowActions && task.status === 'ASSIGNED' && (
          <div>
            <button onClick={() => handleStart(task.task_id)}>Start</button>
          </div>
        )}

        {allowActions && task.status === 'IN_PROGRESS' && (
          <div>
            {!bins && <p>Loading bins…</p>}
            {bins && bins.length === 0 && <p>No active bins at this point.</p>}
            {bins?.map((bin) => (
              <div key={bin.bin_id}>
                <span>
                  Bin #{bin.bin_id} · {bin.waste_type} (now {bin.fill_status}){' '}
                </span>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="Weight (kg)"
                  value={entries[`${task.task_id}-${bin.bin_id}`]?.weight_kg ?? ''}
                  onChange={(e) => setEntry(task.task_id, bin.bin_id, 'weight_kg', e.target.value)}
                />
                <select
                  value={entries[`${task.task_id}-${bin.bin_id}`]?.fill_status_after ?? 'EMPTY'}
                  onChange={(e) => setEntry(task.task_id, bin.bin_id, 'fill_status_after', e.target.value)}
                >
                  {FILL_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      Status after: {s}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            <textarea
              placeholder="Remarks (required if missed)"
              value={remarks[task.task_id] ?? ''}
              onChange={(e) => setRemarks((prev) => ({ ...prev, [task.task_id]: e.target.value }))}
            />
            <div>
              <button onClick={() => handleMissed(task)}>Missed</button>
              {bins && <button onClick={() => handleComplete(task)}>Complete</button>}
            </div>
          </div>
        )}

        {allowActions && task.status === 'ASSIGNED' && (
          <div>
            <textarea
              placeholder="Remarks (required if missed)"
              value={remarks[task.task_id] ?? ''}
              onChange={(e) => setRemarks((prev) => ({ ...prev, [task.task_id]: e.target.value }))}
            />
            <button onClick={() => handleMissed(task)}>Missed</button>
          </div>
        )}

        {task.remarks && (task.status === 'MISSED' || task.status === 'COMPLETED') && <p>Remarks: {task.remarks}</p>}
      </section>
    );
  }

  return (
    <div>
      <h1>Today's Tasks — {today}</h1>
      {error && errorTask === null && <p className="error">{error}</p>}
      <p>
        {todays.length} task{todays.length === 1 ? '' : 's'} · {completedToday} completed
      </p>

      {suggestedOrder.length > 0 && (
        <>
          <h2>Suggested Visiting Order</h2>
          <ol>
            {suggestedOrder.map((t) => (
              <li key={t.task_id}>
                {t.point_name} (Task #{t.task_id}, {t.priority})
              </li>
            ))}
          </ol>
        </>
      )}

      {todays.length === 0 && <p>No tasks assigned for today.</p>}
      {todays.map((t) => renderTask(t, true))}

      {overdue.length > 0 && (
        <>
          <h2>Overdue</h2>
          {overdue.map((t) => renderTask(t, true))}
        </>
      )}

      {upcoming.length > 0 && (
        <>
          <h2>Upcoming Tasks</h2>
          {upcoming.map((t) => renderTask(t, false))}
        </>
      )}
    </div>
  );
}
