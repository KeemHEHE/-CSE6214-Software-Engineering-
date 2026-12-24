import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../api';
import type { Bin, RecyclingPoint } from '../api';
import { binCode, titleCase } from '../format';
import { QrPrintDialog } from '../components/QrPrintDialog';

const WASTE_TYPES = ['PAPER', 'PLASTIC', 'METAL', 'GLASS', 'EWASTE', 'GENERAL'];

interface PointForm {
  name: string;
  building: string;
  area: string;
  latitude: string;
  longitude: string;
}

const EMPTY: PointForm = { name: '', building: '', area: '', latitude: '', longitude: '' };

// UC-05, UC-06 (Wireframe 12): recycling points on the left, the selected point's form and bins on the right.
export function PointsBinsPage() {
  const [points, setPoints] = useState<RecyclingPoint[]>([]);
  const [selected, setSelected] = useState<number | 'new' | null>(null);
  const [form, setForm] = useState<PointForm>(EMPTY);
  const [bins, setBins] = useState<Bin[]>([]);
  const [newBinType, setNewBinType] = useState('PAPER');
  const [newBinCapacity, setNewBinCapacity] = useState('120');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmText, setConfirmText] = useState<string | null>(null);
  const [printBins, setPrintBins] = useState<Bin[] | null>(null);

  const refresh = useCallback(async () => {
    setPoints(await api.getPoints(true));
  }, []);

  useEffect(() => {
    refresh().catch((err) => setError(err.message));
  }, [refresh]);

  const point = typeof selected === 'number' ? points.find((p) => p.point_id === selected) : undefined;
  const inactive = point ? point.is_active === 0 : false;

  function openPoint(p: RecyclingPoint) {
    setSelected(p.point_id);
    setForm({
      name: p.name,
      building: p.building,
      area: p.area_description ?? '',
      latitude: p.latitude === null ? '' : String(p.latitude),
      longitude: p.longitude === null ? '' : String(p.longitude),
    });
    setError(null);
    setMessage(null);
    setConfirmText(null);
    api.getBins(p.point_id).then(setBins).catch((err) => setError(err.message));
  }

  function openNew() {
    setSelected('new');
    setForm(EMPTY);
    setBins([]);
    setError(null);
    setMessage(null);
    setConfirmText(null);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const lat = Number(form.latitude);
    const lng = Number(form.longitude);
    if (!form.name.trim()) return setError('Name is required');
    if (!form.building.trim()) return setError('Building is required');
    if (form.latitude.trim() === '' || Number.isNaN(lat) || lat < -90 || lat > 90) {
      return setError('Enter a latitude between -90 and 90');
    }
    if (form.longitude.trim() === '' || Number.isNaN(lng) || lng < -180 || lng > 180) {
      return setError('Enter a longitude between -180 and 180');
    }
    const data = {
      name: form.name.trim(),
      building: form.building.trim(),
      area_description: form.area.trim() || undefined,
      latitude: lat,
      longitude: lng,
    };
    try {
      if (selected === 'new') {
        const { pointId } = await api.createPoint(data);
        await refresh();
        setSelected(Number(pointId));
        setMessage('Point created. You can now add bins.');
      } else if (typeof selected === 'number') {
        await api.updatePoint(selected, data);
        await refresh();
        setMessage('Point saved.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save point');
    }
  }

  async function handleDeactivate(confirm: boolean) {
    if (typeof selected !== 'number') return;
    setError(null);
    try {
      await api.deactivatePoint(selected, confirm);
      setConfirmText(null);
      setMessage('Point deactivated. Its history is kept.');
      await refresh();
    } catch (err) {
      const text = err instanceof Error ? err.message : 'Failed to deactivate point';
      if (text.includes('active schedule')) setConfirmText(text);
      else setError(text);
    }
  }

  async function handleAddBin() {
    if (typeof selected !== 'number') return;
    setError(null);
    const capacity = Number(newBinCapacity);
    if (!Number.isInteger(capacity) || capacity <= 0) return setError('Capacity must be a whole number of litres');
    try {
      await api.createBin(selected, { waste_type: newBinType, capacity_litres: capacity });
      setBins(await api.getBins(selected));
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add bin');
    }
  }

  async function handleRemoveBin(binId: number) {
    if (typeof selected !== 'number') return;
    setError(null);
    try {
      await api.deactivateBin(binId);
      setBins(await api.getBins(selected));
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove bin');
    }
  }

  const fillBadge = (status: string) =>
    status === 'FULL' ? 'warn' : status === 'OVERFLOWING' || status === 'DAMAGED' ? 'danger' : '';

  return (
    <div>
      <div className="page-head">
        <h1>Recycling points</h1>
        <button onClick={openNew}>+ Add point</button>
      </div>
      {error && selected === null && <p className="error">{error}</p>}

      <div className="split">
        <table>
          <thead>
            <tr>
              <th>Point</th>
              <th>Building</th>
              <th>Bins</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {points.length === 0 && (
              <tr>
                <td colSpan={4}>No recycling points yet.</td>
              </tr>
            )}
            {points.map((p) => (
              <tr
                key={p.point_id}
                className={`selectable ${selected === p.point_id ? 'selected' : ''} ${p.is_active ? '' : 'dim'}`}
                onClick={() => openPoint(p)}
              >
                <td>{p.name}</td>
                <td>{p.building}</td>
                <td>{p.bin_count ?? 0}</td>
                <td>
                  <span className={`badge ${p.is_active ? '' : 'muted'}`}>{p.is_active ? 'ACTIVE' : 'INACTIVE'}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {selected !== null && (
          <div>
            <form className="panel" onSubmit={handleSave}>
              <h2>{selected === 'new' ? 'New recycling point' : form.name || 'Recycling point'}</h2>
              <label>
                Name *
                <input value={form.name} disabled={inactive} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label>
                Building *
                <input value={form.building} disabled={inactive} onChange={(e) => setForm({ ...form, building: e.target.value })} />
              </label>
              <label>
                Floor / area
                <input
                  value={form.area}
                  placeholder="e.g. Level 1, near the lifts"
                  disabled={inactive}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                />
              </label>
              <div>
                <div>Map coordinates *</div>
                <div className="toolbar">
                  <input
                    placeholder="Latitude, e.g. 2.9276"
                    value={form.latitude}
                    disabled={inactive}
                    onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                  />
                  <input
                    placeholder="Longitude, e.g. 101.6413"
                    value={form.longitude}
                    disabled={inactive}
                    onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                  />
                </div>
              </div>

              {error && <p className="error">{error}</p>}
              {message && <p>{message}</p>}
              {confirmText && (
                <div className="panel">
                  <p>{confirmText}</p>
                  <div className="row-actions">
                    <button type="button" onClick={() => setConfirmText(null)}>
                      Keep point
                    </button>
                    <button type="button" onClick={() => handleDeactivate(true)}>
                      Confirm deactivate
                    </button>
                  </div>
                </div>
              )}

              <div className="row-actions">
                {typeof selected === 'number' && !inactive && (
                  <button type="button" onClick={() => handleDeactivate(false)}>
                    Deactivate point
                  </button>
                )}
                {!inactive && <button type="submit">Save</button>}
              </div>
              {inactive && <p className="hint">This point is inactive. It is hidden from students and from new schedules.</p>}
            </form>

            {typeof selected === 'number' && (
              <section className="panel">
                <h3>Bins at this point</h3>
                <table className="compact">
                  <thead>
                    <tr>
                      <th>Bin</th>
                      <th>Waste type</th>
                      <th>Capacity</th>
                      <th>Fill status</th>
                      <th>QR code</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bins.length === 0 && (
                      <tr>
                        <td colSpan={5}>No bins yet.</td>
                      </tr>
                    )}
                    {bins.map((b) => (
                      <tr key={b.bin_id}>
                        <td>{binCode(b.bin_id)}</td>
                        <td>{titleCase(b.waste_type)}</td>
                        <td>{b.capacity_litres} L</td>
                        <td>
                          <span className={`badge ${fillBadge(b.fill_status)}`}>{b.fill_status}</span>
                        </td>
                        <td>
                          <div className="row-actions" style={{ flexWrap: 'nowrap' }}>
                            <button type="button" onClick={() => setPrintBins([b])}>
                              Print QR
                            </button>
                            {!inactive && <button onClick={() => handleRemoveBin(b.bin_id)}>Remove</button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {bins.length > 1 && (
                  <p>
                    <button type="button" onClick={() => setPrintBins(bins)}>
                      Print all QR codes
                    </button>
                  </p>
                )}
                {!inactive && (
                  <div className="toolbar">
                    <select value={newBinType} onChange={(e) => setNewBinType(e.target.value)}>
                      {WASTE_TYPES.map((w) => (
                        <option key={w} value={w}>
                          {titleCase(w)}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      aria-label="Capacity in litres"
                      value={newBinCapacity}
                      onChange={(e) => setNewBinCapacity(e.target.value)}
                    />
                    <span className="hint">litres</span>
                    <button onClick={handleAddBin}>+ Add bin</button>
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </div>
      {printBins && <QrPrintDialog pointName={form.name || 'Recycling point'} bins={printBins} onClose={() => setPrintBins(null)} />}
    </div>
  );
}
