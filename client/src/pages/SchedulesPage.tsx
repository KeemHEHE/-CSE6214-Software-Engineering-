import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../api';
import type { RecyclingPoint, Schedule } from '../api';
import { formatDays, titleCase } from '../format';

// Matches the CHECK constraint on SCHEDULE_DAY (no Sunday collections).
const DAYS = [
  ['MON', 'Mon'],
  ['TUE', 'Tue'],
  ['WED', 'Wed'],
  ['THU', 'Thu'],
  ['FRI', 'Fri'],
  ['SAT', 'Sat'],
] as const;
const WASTE_TYPES = ['PAPER', 'PLASTIC', 'METAL', 'GLASS', 'EWASTE', 'GENERAL'];

interface FormState {
  editingId: number | null;
  pointId: number | '';
  wasteType: string;
  timeSlot: string;
  days: string[];
}

const EMPTY_FORM: FormState = { editingId: null, pointId: '', wasteType: '', timeSlot: '09:00', days: [] };

// UC-09 (Wireframe 5): list of schedules with an Add Schedule form that opens beside it.
export function SchedulesPage() {
  const [points, setPoints] = useState<RecyclingPoint[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [filter, setFilter] = useState<'ACTIVE' | 'INACTIVE' | 'ALL'>('ACTIVE');
  const [form, setForm] = useState<FormState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<'point' | 'waste' | 'days' | 'time' | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function refresh() {
    const [p, s] = await Promise.all([api.getPoints(), api.getSchedules()]);
    setPoints(p);
    setSchedules(s);
  }

  useEffect(() => {
    refresh().catch((err) => setError(err.message));
  }, []);

  const visible = useMemo(
    () =>
      schedules.filter((s) => (filter === 'ALL' ? true : filter === 'ACTIVE' ? s.is_active === 1 : s.is_active === 0)),
    [schedules, filter]
  );

  function openAdd() {
    setForm({ ...EMPTY_FORM });
    setError(null);
    setFieldError(null);
    setMessage(null);
  }

  function openEdit(s: Schedule) {
    setForm({
      editingId: s.schedule_id,
      pointId: s.point_id,
      wasteType: s.waste_type ?? '',
      timeSlot: s.time_slot,
      days: s.days ? s.days.split(',') : [],
    });
    setError(null);
    setFieldError(null);
    setMessage(null);
  }

  function toggleDay(day: string) {
    setForm((f) => f && { ...f, days: f.days.includes(day) ? f.days.filter((d) => d !== day) : [...f.days, day] });
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setError(null);
    setMessage(null);
    setFieldError(null);

    if (!form.pointId) {
      setFieldError('point');
      return setError('Select a recycling point');
    }
    if (!form.wasteType) {
      setFieldError('waste');
      return setError('Select a waste type');
    }
    if (form.days.length === 0) {
      setFieldError('days');
      return setError('Select at least one day');
    }
    if (!form.timeSlot) {
      setFieldError('time');
      return setError('Select a time slot');
    }

    const data = { point_id: Number(form.pointId), waste_type: form.wasteType, time_slot: form.timeSlot, days: form.days };
    try {
      if (form.editingId) await api.updateSchedule(form.editingId, data);
      else await api.createSchedule(data);
      setMessage(form.editingId ? 'Schedule updated. Edits only affect tasks not yet generated.' : 'Schedule saved as Active.');
      setForm(null);
      await refresh();
    } catch (err) {
      const text = err instanceof Error ? err.message : 'Failed to save schedule';
      if (text.startsWith('A schedule')) setFieldError('time');
      setError(text);
    }
  }

  async function toggleActive(s: Schedule) {
    setError(null);
    setMessage(null);
    try {
      if (s.is_active) await api.deleteSchedule(s.schedule_id);
      else await api.activateSchedule(s.schedule_id);
      setMessage(s.is_active ? 'Schedule deactivated. Existing tasks and records are kept.' : 'Schedule activated.');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update schedule');
    }
  }

  return (
    <div>
      <div className="page-head">
        <h1>Collection schedules</h1>
        <button onClick={openAdd}>+ Add Schedule</button>
      </div>

      {message && <p>{message}</p>}
      {error && !form && <p className="error">{error}</p>}

      <div className="split">
        <div>
          <div className="toolbar">
            <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="ALL">All</option>
            </select>
          </div>
          <table>
            <thead>
              <tr>
                <th>Point</th>
                <th>Waste type</th>
                <th>Days</th>
                <th>Time</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr>
                  <td colSpan={6}>No {filter === 'ALL' ? '' : filter.toLowerCase()} schedules.</td>
                </tr>
              )}
              {visible.map((s) => (
                <tr key={s.schedule_id} className={s.is_active ? undefined : 'dim'}>
                  <td>{s.point_name}</td>
                  <td>{s.waste_type ? titleCase(s.waste_type) : 'All'}</td>
                  <td>{formatDays(s.days)}</td>
                  <td>{s.time_slot}</td>
                  <td>
                    <span className={`badge ${s.is_active ? '' : 'muted'}`}>{s.is_active ? 'ACTIVE' : 'INACTIVE'}</span>
                  </td>
                  <td>
                    <div className="row-actions">
                      {s.is_active === 1 && <button onClick={() => openEdit(s)}>Edit</button>}
                      <button onClick={() => toggleActive(s)}>{s.is_active ? 'Deactivate' : 'Activate'}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {form && (
          <form className="panel" onSubmit={handleSave}>
            <h2>{form.editingId ? 'Edit schedule' : 'Add schedule'}</h2>

            <label>
              Recycling point *
              <select
                className={fieldError === 'point' ? 'field-error' : undefined}
                value={form.pointId}
                onChange={(e) => setForm({ ...form, pointId: Number(e.target.value) || '' })}
              >
                <option value="">Select a point</option>
                {points.map((p) => (
                  <option key={p.point_id} value={p.point_id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Waste type *
              <select
                className={fieldError === 'waste' ? 'field-error' : undefined}
                value={form.wasteType}
                onChange={(e) => setForm({ ...form, wasteType: e.target.value })}
              >
                <option value="">Select a waste type</option>
                {WASTE_TYPES.map((w) => (
                  <option key={w} value={w}>
                    {titleCase(w)}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <div>Days of the week *</div>
              <div className={`check-group ${fieldError === 'days' ? 'field-error' : ''}`}>
                {DAYS.map(([code, text]) => (
                  <label key={code} className="check-row">
                    <input type="checkbox" checked={form.days.includes(code)} onChange={() => toggleDay(code)} /> {text}
                  </label>
                ))}
              </div>
            </div>

            <label>
              Time slot *
              <input
                type="time"
                className={fieldError === 'time' ? 'field-error' : undefined}
                value={form.timeSlot}
                onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
              />
            </label>

            {error && <p className="error">{error}</p>}
            <p className="hint">Tasks are generated on the chosen days at 06:00. Only points with an active bin of this waste type can be scheduled.</p>

            <div className="row-actions">
              <button type="button" onClick={() => setForm(null)}>
                Cancel
              </button>
              <button type="submit">Save</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
