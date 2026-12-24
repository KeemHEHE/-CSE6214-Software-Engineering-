import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import type { MapPoint } from '../api';
import { binCode, titleCase } from '../format';

// Wireframe 11 (OPT-02): Campus Map. Pins use each point's coordinates and show the worst bin there.
const WASTE_TYPES = ['PAPER', 'PLASTIC', 'METAL', 'GLASS', 'EWASTE', 'GENERAL'];
const COLLECTION_TEXT: Record<string, string> = {
  NONE_SCHEDULED: 'No collection scheduled today',
  UNASSIGNED: 'Scheduled',
  ASSIGNED: 'Scheduled',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Collected',
  MISSED: 'Missed',
};

type Level = 'ok' | 'full' | 'bad' | 'none';
const LEVEL_COLOUR: Record<Level, string> = { ok: '#2e7d32', full: '#f9a825', bad: '#c62828', none: '#9aa5a0' };
const LEVEL_TEXT: Record<Level, string> = { ok: 'OK', full: 'Full', bad: 'Overflowing / damaged', none: 'No bins' };

function worst(bins: { fill_status: string }[]): Level {
  if (bins.length === 0) return 'none';
  if (bins.some((b) => b.fill_status === 'OVERFLOWING' || b.fill_status === 'DAMAGED')) return 'bad';
  if (bins.some((b) => b.fill_status === 'FULL')) return 'full';
  return 'ok';
}

export function MapPage() {
  const [points, setPoints] = useState<MapPoint[]>([]);
  const [waste, setWaste] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [asList, setAsList] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getMap().then(setPoints).catch((e) => setError(e.message));
  }, []);

  // With a waste type chosen, only points that have that bin type stay, and the pin colour considers only those bins.
  const shown = useMemo(
    () =>
      points
        .map((p) => ({ ...p, bins: waste ? p.bins.filter((b) => b.waste_type === waste) : p.bins }))
        .filter((p) => !waste || p.bins.length > 0),
    [points, waste]
  );
  const point = shown.find((p) => p.point_id === selected);

  const located = shown.filter((p) => p.latitude != null && p.longitude != null);
  const lats = located.map((p) => p.latitude);
  const lons = located.map((p) => p.longitude);
  const [minLat, maxLat, minLon, maxLon] = [Math.min(...lats), Math.max(...lats), Math.min(...lons), Math.max(...lons)];
  const W = 560;
  const H = 360;
  const pad = 50;
  const x = (lon: number) => (maxLon === minLon ? W / 2 : pad + ((lon - minLon) / (maxLon - minLon)) * (W - 2 * pad));
  const y = (lat: number) => (maxLat === minLat ? H / 2 : H - pad - ((lat - minLat) / (maxLat - minLat)) * (H - 2 * pad));

  return (
    <div>
      <div className="page-head">
        <h1>Campus map</h1>
        <select value={waste} onChange={(e) => setWaste(e.target.value)} aria-label="Filter by waste type" style={{ width: 'auto' }}>
          <option value="">All waste types</option>
          {WASTE_TYPES.map((w) => (
            <option key={w} value={w}>
              {titleCase(w)}
            </option>
          ))}
        </select>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="toolbar hint">
        {(['ok', 'full', 'bad'] as Level[]).map((l) => (
          <span key={l}>
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 999, background: LEVEL_COLOUR[l], marginRight: 4 }} />
            {LEVEL_TEXT[l]}
          </span>
        ))}
      </div>

      <div className="split">
        <div>
          {asList ? (
            <table>
              <thead>
                <tr>
                  <th>Point</th>
                  <th>Building</th>
                  <th>Bin status</th>
                  <th>Today</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((p) => (
                  <tr key={p.point_id} className={`selectable${p.point_id === selected ? ' selected' : ''}`} onClick={() => setSelected(p.point_id)}>
                    <td>{p.name}</td>
                    <td>{p.building}</td>
                    <td>{LEVEL_TEXT[worst(p.bins)]}</td>
                    <td>{COLLECTION_TEXT[p.collectionStatusToday] ?? p.collectionStatusToday}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Campus map" style={{ width: '100%', background: '#eef4ee', border: '1px solid var(--border)', borderRadius: 8 }}>
              {located.map((p) => {
                const level = worst(p.bins);
                const isSel = p.point_id === selected;
                return (
                  <g key={p.point_id} style={{ cursor: 'pointer' }} onClick={() => setSelected(p.point_id)} tabIndex={0} role="button" aria-label={`${p.name}: ${LEVEL_TEXT[level]}`}
                    onKeyDown={(e) => e.key === 'Enter' && setSelected(p.point_id)}>
                    <circle cx={x(p.longitude)} cy={y(p.latitude)} r={isSel ? 14 : 10} fill={LEVEL_COLOUR[level]} stroke="#fff" strokeWidth={3} />
                    <text x={x(p.longitude)} y={y(p.latitude) + 26} textAnchor="middle" fontSize={12} fill="#33403a">
                      {p.name}
                    </text>
                  </g>
                );
              })}
              {located.length === 0 && (
                <text x={W / 2} y={H / 2} textAnchor="middle" fill="#6b7a72">
                  No points to show
                </text>
              )}
            </svg>
          )}
          <p className="hint">
            <button type="button" onClick={() => setAsList((v) => !v)}>
              {asList ? 'Show the map' : "Can't use the map? Show as a list ›"}
            </button>{' '}
            <Link to="/recycling-points">Recycling Points list</Link>
          </p>
        </div>

        <aside className="panel">
          {!point && <p className="hint">Select a pin to see its bins and today's collection.</p>}
          {point && (
            <>
              <h2>{point.name}</h2>
              <p className="hint">{point.building}</p>
              <h3>Bins</h3>
              <ul>
                {point.bins.length === 0 && <li>No bins</li>}
                {point.bins.map((b) => (
                  <li key={b.bin_id}>
                    {binCode(b.bin_id)} · {titleCase(b.waste_type)} — <strong>{b.fill_status}</strong>
                  </li>
                ))}
              </ul>
              <h3>Today's collection</h3>
              <p>
                <span className="badge">{COLLECTION_TEXT[point.collectionStatusToday] ?? point.collectionStatusToday}</span>
              </p>
              <Link to={`/report?point=${point.point_id}`}>
                <button type="button">Report a problem here</button>
              </Link>
              <p className="hint">Opens Report a Problem with this point filled in.</p>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
