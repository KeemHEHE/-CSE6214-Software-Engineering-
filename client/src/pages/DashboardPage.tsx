import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { titleCase } from '../format';

type DashboardData = Awaited<ReturnType<typeof api.getDashboard>>;
type TrendData = Awaited<ReturnType<typeof api.getTrends>>;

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

// Weekly totals as SVG bars (OPT-03).
function TrendChart({ weeks }: { weeks: TrendData['weeks'] }) {
  if (weeks.length === 0) return <p>No weekly data in this period.</p>;
  const W = 480;
  const H = 140;
  const max = Math.max(...weeks.map((p) => p.total_kg), 1);
  const slot = W / weeks.length;
  const barW = Math.min(36, slot * 0.7);
  return (
    <svg viewBox={`0 0 ${W} ${H + 24}`} role="img" aria-label="Weekly weight collected" style={{ width: '100%', maxWidth: 560 }}>
      {weeks.map((p, i) => {
        const h = (p.total_kg / max) * H;
        const x = i * slot + (slot - barW) / 2;
        return (
          <g key={p.week}>
            <title>{`Week ${p.week}: ${fmt(p.total_kg)} kg`}</title>
            <rect x={x} y={H - h} width={barW} height={h} rx={3} fill="var(--accent)" />
            <text x={x + barW / 2} y={H + 14} textAnchor="middle" fontSize={10} fill="var(--text-muted)">
              Wk {p.week.slice(5)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// UC-14, UC-15, OPT-03 (Wireframe 4): performance dashboard for officers and admins.
export function DashboardPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [from, setFrom] = useState(`${today.slice(0, 7)}-01`);
  const [to, setTo] = useState(today);
  const [data, setData] = useState<DashboardData | null>(null);
  const [trends, setTrends] = useState<TrendData>({ weeks: [], flags: [] });
  const [error, setError] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

  // The monthly export uses the month of the range's start date.
  const exportMonth = from.slice(0, 7);

  const load = useCallback(async (f: string, t: string) => {
    setError(null);
    try {
      const [d, tr] = await Promise.all([api.getDashboard(f, t), api.getTrends(f, t)]);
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

  async function handleCsv() {
    setExportOpen(false);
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

  function handlePdf() {
    setExportOpen(false);
    window.print();
  }

  return (
    <div>
      <div className="page-head">
        <h1>Dashboard</h1>
        <div className="toolbar">
          <input type="date" aria-label="From" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
          <span>–</span>
          <input type="date" aria-label="To" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
          <div className="user-menu">
            <button type="button" aria-haspopup="menu" aria-expanded={exportOpen} onClick={() => setExportOpen((o) => !o)}>
              Export ▾
            </button>
            {exportOpen && (
              <div className="menu" role="menu">
                <button type="button" onClick={handlePdf}>
                  Monthly report (PDF)
                </button>
                <button type="button" onClick={handleCsv}>
                  Raw data (CSV)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {error && <p className="error">{error}</p>}

      {data && (
        <>
          <div className="stats">
            <div className="stat-card">
              <strong>{fmt(data.totalKg)} kg</strong>
              <span>Collected</span>
            </div>
            <div className="stat-card">
              <strong>{data.openReports}</strong>
              <span>Open reports</span>
            </div>
            <div className="stat-card">
              <strong>{data.overdueTasks}</strong>
              <span>Overdue tasks</span>
            </div>
            <div className="stat-card">
              <strong>{data.avgResolutionHours.toFixed(1)} h</strong>
              <span>Avg resolution time</span>
            </div>
          </div>

          <div className="split">
            <section className="panel">
              <h2>Weight by waste type (kg)</h2>
              <BarList rows={data.weightByType.map((w) => ({ label: titleCase(w.waste_type), value: w.total_kg }))} />
            </section>

            <section className="panel">
              <h2>Top points by weight</h2>
              {data.weightByPoint.length === 0 ? (
                <p>No collections recorded in this period.</p>
              ) : (
                <ol>
                  {data.weightByPoint.map((p) => (
                    <li key={p.point_name}>
                      {p.point_name} — {fmt(p.total_kg)} kg
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>

          <section className="panel">
            <h2>Weekly trend (OPT-03)</h2>
            <TrendChart weeks={trends.weeks} />
            {trends.flags.map((f) => (
              <p key={f.point_name} className="error">
                ⚠ {f.point_name} +{f.percent}%
              </p>
            ))}
            <p className="hint">Points whose latest weekly weight is more than 30% above their previous 4-week average are flagged.</p>
          </section>
        </>
      )}
    </div>
  );
}
