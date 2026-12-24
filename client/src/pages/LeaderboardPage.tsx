import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import type { LeaderboardResponse } from '../api';

// Wireframe 8 (OPT-01): Leaderboard.
export function LeaderboardPage() {
  const [period, setPeriod] = useState<'month' | 'all'>('month');
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setData(null);
    api.getLeaderboard(period).then(setData).catch((e) => setError(e.message));
  }, [period]);

  const me = data?.me ?? null;

  return (
    <div>
      <div className="page-head">
        <h1>Recycling leaderboard</h1>
        <div className="toolbar" style={{ margin: 0 }}>
          <button type="button" aria-pressed={period === 'month'} disabled={period === 'month'} onClick={() => setPeriod('month')}>
            This month
          </button>
          <button type="button" aria-pressed={period === 'all'} disabled={period === 'all'} onClick={() => setPeriod('all')}>
            All time
          </button>
        </div>
      </div>
      <p className="hint">10 points for every report that is resolved. Rejected and duplicate reports earn none.</p>
      {error && <p className="error">{error}</p>}

      <div className="split">
        <div>
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Name</th>
                <th>Reports resolved</th>
                <th>Points</th>
              </tr>
            </thead>
            <tbody>
              {data && data.entries.length === 0 && (
                <tr>
                  <td colSpan={4}>No points earned yet. Resolved reports will appear here.</td>
                </tr>
              )}
              {data?.entries.map((e) => (
                <tr key={`${e.rank}-${e.name}-${e.is_me}`} className={e.is_me ? 'selected' : undefined} style={e.is_me ? { fontWeight: 700 } : undefined}>
                  <td>{e.rank}</td>
                  <td>{e.is_me ? `You (${e.name})` : e.name}</td>
                  <td>{e.reports_resolved}</td>
                  <td>{e.total_points} pts</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="hint">Showing top 20 · names only, no student IDs</p>
        </div>

        <aside className="panel">
          <h2>Your position</h2>
          {me ? (
            <>
              <p style={{ fontSize: 28, margin: 0 }}>#{me.rank}</p>
              <p>{me.total_points} points</p>
              {me.reports_to_next_rank !== null && (
                <p className="hint">
                  {me.reports_to_next_rank} more resolved report{me.reports_to_next_rank === 1 ? '' : 's'} to move up.
                </p>
              )}
              {me.reports_to_next_rank === null && me.total_points > 0 && <p className="hint">You are at the top.</p>}
            </>
          ) : (
            <p className="hint">Not ranked yet.</p>
          )}
          <Link to="/report">
            <button type="button">+ Report a Problem</button>
          </Link>
        </aside>
      </div>
    </div>
  );
}
