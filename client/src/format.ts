// Display helpers shared by the pages, matching the codes used in the wireframes (T-311, B-014, #1042).

export const taskCode = (id: number) => `T-${id}`;
export const binCode = (id: number) => `B-${String(id).padStart(3, '0')}`;

export const label = (value: string) => value.replace(/_/g, ' ');

export const titleCase = (value: string) => value.charAt(0) + value.slice(1).toLowerCase();

const DAY_LABEL: Record<string, string> = { MON: 'Mon', TUE: 'Tue', WED: 'Wed', THU: 'Thu', FRI: 'Fri', SAT: 'Sat' };
const DAY_ORDER = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

// "MON,THU" -> "Mon, Thu"; a run of three or more consecutive days -> "Mon–Sat".
export function formatDays(days: string | null): string {
  if (!days) return '-';
  const picked = DAY_ORDER.filter((d) => days.split(',').includes(d));
  const idx = picked.map((d) => DAY_ORDER.indexOf(d));
  const consecutive = idx.length >= 3 && idx.every((v, i) => i === 0 || v === idx[i - 1] + 1);
  if (consecutive) return `${DAY_LABEL[picked[0]]}–${DAY_LABEL[picked[picked.length - 1]]}`;
  return picked.map((d) => DAY_LABEL[d]).join(', ');
}

// The database stores UTC as "YYYY-MM-DD HH:MM:SS".
export function parseDbTime(value: string): Date {
  return new Date(`${value.replace(' ', 'T')}Z`);
}

// Notification-style time: a time for today, "Yesterday", otherwise the date.
export function friendlyTime(value: string): string {
  const d = parseDbTime(value);
  if (Number.isNaN(d.getTime())) return value;
  const today = new Date();
  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffDays = Math.round((startOfDay(today) - startOfDay(d)) / 86_400_000);
  if (diffDays === 0) return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (diffDays === 1) return 'Yesterday';
  return d.toLocaleDateString();
}

// The server generates tasks by UTC date, so "today" uses the same date.
export const todayIso = () => new Date().toISOString().slice(0, 10);

export function addDaysIso(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function prettyDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
}

export const reportCode = (id: number) => `R-${id}`;

// "07/01 09:15" as in the history lists of the wireframes.
export function shortDateTime(value: string): string {
  const d = parseDbTime(value);
  if (Number.isNaN(d.getTime())) return value;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function hoursAgo(value: string): string {
  const mins = Math.max(0, Math.round((Date.now() - parseDbTime(value).getTime()) / 60000));
  if (mins < 60) return `${mins} minute${mins === 1 ? '' : 's'} ago`;
  const h = Math.round(mins / 60);
  return `${h} hour${h === 1 ? '' : 's'} ago`;
}
