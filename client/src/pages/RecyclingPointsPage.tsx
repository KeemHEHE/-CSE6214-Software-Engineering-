import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import type { Bin, RecyclingPoint } from '../api';
import { binCode, titleCase } from '../format';

// FR-12: every user can browse the active recycling points and their bins.
export function RecyclingPointsPage() {
  const [points, setPoints] = useState<RecyclingPoint[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [bins, setBins] = useState<Bin[]>([]);
  const [q, setQ] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getPoints().then(setPoints).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (selected === null) return;
    api.getBins(selected).then(setBins).catch((e) => setError(e.message));
  }, [selected]);

  const visible = points.filter((p) => `${p.name} ${p.building}`.toLowerCase().includes(q.toLowerCase()));
  const point = points.find((p) => p.point_id === selected);

  return (
    <div>
      <h1>Recycling points</h1>
      {error && <p className="error">{error}</p>}
      <div className="toolbar">
        <input placeholder="Search by name or building" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="split">
        <table>
          <thead>
            <tr>
              <th>Point</th>
              <th>Building</th>
              <th>Bins</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td colSpan={3}>No recycling points found.</td>
              </tr>
            )}
            {visible.map((p) => (
              <tr key={p.point_id} className={`selectable${p.point_id === selected ? ' selected' : ''}`} onClick={() => setSelected(p.point_id)}>
                <td>{p.name}</td>
                <td>{p.building}</td>
                <td>{p.bin_count ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {point && (
          <aside className="panel">
            <h2>{point.name}</h2>
            <p className="hint">
              {point.building}
              {point.area_description ? ` · ${point.area_description}` : ''}
            </p>
            <table>
              <thead>
                <tr>
                  <th>Bin</th>
                  <th>Waste type</th>
                  <th>Fill</th>
                </tr>
              </thead>
              <tbody>
                {bins.length === 0 && (
                  <tr>
                    <td colSpan={3}>No bins at this point.</td>
                  </tr>
                )}
                {bins.map((b) => (
                  <tr key={b.bin_id}>
                    <td>{binCode(b.bin_id)}</td>
                    <td>{titleCase(b.waste_type)}</td>
                    <td>{titleCase(b.fill_status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Link to={`/report?point=${point.point_id}`}>
              <button type="button">Report a problem here</button>
            </Link>
          </aside>
        )}
      </div>
    </div>
  );
}
