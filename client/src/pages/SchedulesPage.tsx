import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../api';
import type { RecyclingPoint, Schedule } from '../api';

// Matches the CHECK constraint on SCHEDULE_DAY (no Sunday collections).
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const WASTE_TYPES = ['PAPER', 'PLASTIC', 'METAL', 'GLASS', 'EWASTE', 'GENERAL'];

// UC-09: officers manage recurring collection schedules and generate tasks from them.
export function SchedulesPage() {
  const [points, setPoints] = useState<RecyclingPoint[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [pointId, setPointId] = useState<number | ''>('');
  const [wasteType, setWasteType] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [days, setDays] = useState<string[]>([]);

  async function refresh() {
    const [p, s] = await Promise.all([api.getPoints(), api.getSchedules()]);
    setPoints(p);
    setSchedules(s);
  }

  useEffect(() => {
    refresh().catch((err) => setError(err.message));
  }, []);

  function toggleDay(day: string) {
    setDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!pointId) return setError('Select a recycling point');
    if (days.length === 0) return setError('Select at least one collection day');
    try {
      await api.createSchedule({
        point_id: Number(pointId),
        waste_type: wasteType || undefined,
        time_slot: timeSlot,
        days,
      });
      setDays([]);
      setWasteType('');
      setMessage('Schedule created.');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create schedule');
    }
  }

  async function handleDelete(id: number) {
    setError(null);
    setMessage(null);
    try {
      await api.deleteSchedule(id);
      setMessage('Schedule deactivated.');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to deactivate schedule');
    }
  }

  async function handleGenerate() {
    setError(null);
    setMessage(null);
    try {
      const result = await api.generateTasks();
      setMessage(
        result.generated > 0
          ? `Generated ${result.generated} task(s) for ${result.date}. Assign them on the Officer dashboard.`
          : `No new tasks for ${result.date}: no active schedule is due today, or tasks already exist.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate tasks');
    }
  }

  const pointName = (id: number) => points.find((p) => p.point_id === id)?.name ?? `Point #${id}`;

  return (
    <div>
      <h1>Collection Schedules</h1>
      {error && <p className="error">{error}</p>}
      {message && <p>{message}</p>}

      <section>
        <h2>New Schedule</h2>
        <form onSubmit={handleCreate}>
          <select value={pointId} onChange={(e) => setPointId(Number(e.target.value))} required>
            <option value="">Select a recycling point</option>
            {points.map((p) => (
              <option key={p.point_id} value={p.point_id}>
                {p.name} ({p.building})
              </option>
            ))}
          </select>
          <select value={wasteType} onChange={(e) => setWasteType(e.target.value)}>
            <option value="">All waste types</option>
            {WASTE_TYPES.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
          <input type="time" value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} required />
          <div>
            {DAYS.map((d) => (
              <label key={d} style={{ marginRight: '0.75rem' }}>
                <input type="checkbox" checked={days.includes(d)} onChange={() => toggleDay(d)} /> {d}
              </label>
            ))}
          </div>
          <button type="submit">Add Schedule</button>
        </form>
      </section>

      <section>
        <h2>Active Schedules</h2>
        <table>
          <thead>
            <tr>
              <th>Point</th>
              <th>Waste type</th>
              <th>Time</th>
              <th>Days</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {schedules.length === 0 && (
              <tr>
                <td colSpan={5}>No active schedules yet.</td>
              </tr>
            )}
            {schedules.map((s) => (
              <tr key={s.schedule_id}>
                <td>{pointName(s.point_id)}</td>
                <td>{s.waste_type ?? 'All'}</td>
                <td>{s.time_slot}</td>
                <td>{s.days ? s.days.split(',').join(', ') : '-'}</td>
                <td>
                  <button onClick={() => handleDelete(s.schedule_id)}>Deactivate</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Tasks</h2>
        <button onClick={handleGenerate}>Generate Today's Tasks From Schedules</button>
      </section>
    </div>
  );
}
