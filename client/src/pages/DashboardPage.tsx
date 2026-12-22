import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';

type DashboardData = Awaited<ReturnType<typeof api.getDashboard>>;
type TrendPoint = Awaited<ReturnType<typeof api.getTrends>>[number];

const fmt = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 1 });

// Horizontal bar list, bars scaled to the largest value.
function BarList({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(...rows.map((r) => r.value), 0);
  if (rows.length === 0) return <p>No collections recorded in this period.</p>;
  return (
    <div>
      {rows.map((r) => (
        <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '4px 0' }}>
          <span style={{ width: 80, fontSize: 13 }}>{r.label}</span>
          <div style={{ flex: 1, background: 'var(--primary-light)', borderRadius: 4, height: 16 }}>
            <div
              style={{
                width: `${max > 0 ? (r.value / max) * 100 : 0}%`,
                background: 'var(--accent)',
                height: '100%',
                borderRadius: 4,
              }}
            />
          </div>
          <span style={{ width: 80, textAlign: 'right', fontSize: 13 }}>{fmt(r.value)} kg</span>
        </div>
      ))}
    </div>
  );
}

// Weekly totals as SVG bars; weeks flagged as a spike (>30% over the trailing average) are highlighted.
function TrendChart({ points }: { points: TrendPoint[] }) {
  if (points.length === 0) return <p>No weekly data yet.</p>;
  const W = 480;
  const H = 140;
  const max = Math.max(...points.map((p) => p.total_kg), 1);
  const slot = W / points.length;
  const barW = Math.min(36, slot * 0.7);
  return (
    <svg viewBox={`0 0 ${W} ${H + 24}`} role="img" aria-label="Weekly weight collected" style={{ width: '100%', maxWidth: 560 }}>
      {points.map((p, i) => {
        const h = (p.total_kg / max) * H;
        const x = i * slot + (slot - barW) / 2;
        return (
          <g key={p.week}>
            <title>{`${p.week}: ${fmt(p.total_kg)} kg${p.spike ? ' (spike)' : ''}`}</title>
            <rect x={x} y={H - h} width={barW} height={h} rx={3} fill={p.spike ? 'var(--danger)' : 'var(--accent)'} />
            <text x={x + barW / 2} y={H + 14} textAnchor="middle" fontSize={10} fill="var(--text-muted)">
              {p.week.slice(5)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// UC-14, UC-15: performance dashboard for officers and admins.
export function DashboardPage() {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const [from, setFrom] = useState(`${today.slice(0, 7)}-01`);
  const [to, setTo] = useState(today);
  const [exportMonth, setExportMonth] = useState(today.slice(0, 7));
  const [data, setData] = useState<DashboardData | null>(null);
  const [trends, setTrends] = useState<TrendPoint[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (f: string, t: string) => {
    setError(null);
    try {
      const [d, tr] = await Promise.all([api.getDashboard(f, t), api.getTrends()]);
      setData(d);
      setTrends(tr);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    }
  }, []);

  useEffect(() => {
    if (from && to && from <= to) load(from, to);
    else if (from && to) setError('The start date must not be after the end date');
  }, [from, to, load]);

  async function handleExport() {
    setError(null);
    try {
      const blob = await api.exportCsv(exportMonth);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `collection-report-${exportMonth}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    }
  }

  return (
    <div>
      <h1>Performance Dashboard</h1>
      {error && <p className="error">{error}</p>}

      <div>
        <label>
          From <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
        </label>{' '}
        <label>
          To <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
        </label>
      </div>

      {data && (
        <>
          <div className="stats">
            <div className="stat-card">
              <strong>{fmt(data.totalKg)} kg</strong>
              <span>Collected (selected range)</span>
            </div>
            <div className="stat-card">
              <strong>{data.openReports}</strong>
              <span>Open reports (now)</span>
            </div>
            <div className="stat-card">
              <strong>{data.overdueTasks}</strong>
              <span>Overdue tasks (now)</span>
            </div>
            <div className="stat-card">
              <strong>{data.avgResolutionHours.toFixed(1)} h</strong>
              <span>Avg resolution time</span>
            </div>
          </div>

          <section>
            <h2>Weight by waste type</h2>
            <BarList rows={data.weightByType.map((w) => ({ label: w.waste_type, value: w.total_kg }))} />
          </section>

          <section>
            <h2>Top 5 points by weight</h2>
            {data.weightByPoint.length === 0 ? (
              <p>No collections recorded in this period.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Point</th>
                    <th>Weight (kg)</th>
                  </tr>
                </thead>
                <tbody>
                  {data.weightByPoint.map((p, i) => (
                    <tr key={p.point_name}>
                      <td>{i + 1}</td>
                      <td>{p.point_name}</td>
                      <td>{fmt(p.total_kg)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section>
            <h2>Weekly trend</h2>
            <TrendChart points={trends} />
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              Red bars are weeks more than 30% above the trailing 4-week average. Trend covers all recorded weeks.
            </p>
          </section>
        </>
      )}

      <section>
        <h2>Export</h2>
        <label>
          Month <input type="month" value={exportMonth} onChange={(e) => setExportMonth(e.target.value)} />
        </label>{' '}
        <button onClick={handleExport} disabled={!exportMonth}>
          Download raw data (CSV)
        </button>{' '}
        <button onClick={() => window.print()}>Print / save as PDF</button>
      </section>
    </div>
  );
}
