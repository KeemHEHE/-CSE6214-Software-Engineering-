const API_BASE = 'http://localhost:4000/api';
// Uploaded photos are served from the server root, not under /api.
export const photoUrl = (path: string) => `${API_BASE.replace(/\/api$/, '')}${path}`;

// Carries the server's JSON body so pages can read fields such as `field` or `existingReportId`.
export class ApiError extends Error {
  status: number;
  body: Record<string, unknown>;
  constructor(message: string, status: number, body: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

export type Role = 'STUDENT_STAFF' | 'WORKER' | 'OFFICER' | 'ADMIN';

function getToken(): string | null {
  return localStorage.getItem('token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(body.error || `Request failed with status ${res.status}`, res.status, body);
  }

  return res.json() as Promise<T>;
}

export const api = {
  // M1
  register: (data: { name: string; email: string; phone?: string; password: string }) =>
    request<{ userId: number; message: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<{ token: string }>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),

  verify: (data: { email: string; token: string }) =>
    request<{ verified: boolean }>('/auth/verify', { method: 'POST', body: JSON.stringify(data) }),

  requestReset: (email: string) =>
    request<{ message: string }>('/auth/request-reset', { method: 'POST', body: JSON.stringify({ email }) }),

  resetPassword: (data: { email: string; token: string; newPassword: string }) =>
    request<{ reset: boolean }>('/auth/reset-password', { method: 'POST', body: JSON.stringify(data) }),

  getMe: () => request<Profile>('/users/me'),

  updateMe: (data: {
    name?: string;
    phone?: string | null;
    email_notify?: boolean;
    current_password?: string;
    password?: string;
  }) => request<{ updated: boolean }>('/users/me', { method: 'PATCH', body: JSON.stringify(data) }),

  // M2
  // Officers and admins can include inactive points (WF12); everyone else only gets active ones.
  getPoints: (includeInactive = false) => request<RecyclingPoint[]>(`/points${includeInactive ? '?all=1' : ''}`),

  getBins: (pointId: number) => request<Bin[]>(`/points/${pointId}/bins`),

  createPoint: (data: PointInput) =>
    request<{ pointId: number }>('/points', { method: 'POST', body: JSON.stringify(data) }),

  updatePoint: (id: number, data: PointInput) =>
    request<{ updated: boolean }>(`/points/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  deactivatePoint: (id: number, confirm = false) =>
    request<{ deactivated: boolean }>(`/points/${id}${confirm ? '?confirm=1' : ''}`, { method: 'DELETE' }),

  deactivateBin: (binId: number) =>
    request<{ deactivated: boolean }>(`/points/bins/${binId}`, { method: 'DELETE' }),

  createBin: (pointId: number, data: { waste_type: string; capacity_litres?: number }) =>
    request<{ binId: number; qrCode: string }>(`/points/${pointId}/bins`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // M3
  getReports: () => request<WasteReport[]>('/reports'),

  submitReport: (data: {
    point_id: number;
    bin_id?: number;
    category: string;
    description: string;
    photo?: string;
    confirmDuplicate?: boolean;
  }) => request<{ reportId: number }>('/reports', { method: 'POST', body: JSON.stringify(data) }),

  resolveReport: (id: number) => request<{ resolved: boolean }>(`/reports/${id}/resolve`, { method: 'PATCH' }),

  rejectReport: (id: number, reason?: string) =>
    request<{ rejected: boolean }>(`/reports/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ reason }) }),

  setReportPriority: (id: number, priority: 'LOW' | 'MEDIUM' | 'HIGH') =>
    request<{ updated: boolean }>(`/reports/${id}/priority`, { method: 'PATCH', body: JSON.stringify({ priority }) }),

  getReport: (id: number) => request<ReportDetail>(`/reports/${id}`),

  getReportHistory: (id: number) => request<StatusLogEntry[]>(`/reports/${id}/history`),

  markDuplicate: (id: number, duplicateOfId: number) =>
    request<{ markedDuplicate: boolean }>(`/reports/${id}/mark-duplicate`, {
      method: 'PATCH',
      body: JSON.stringify({ duplicateOfId }),
    }),

  createTaskFromReport: (reportId: number) =>
    request<{ taskId: number }>(`/reports/${reportId}/convert-to-task`, { method: 'POST', body: JSON.stringify({}) }),

  getLeaderboard: (period: 'month' | 'all') => request<LeaderboardResponse>(`/reports/leaderboard?period=${period}`),

  getBinByQr: (qr: string) => request<Bin>(`/points/bins/qr/${encodeURIComponent(qr)}`),

  // M4
  createSchedule: (data: ScheduleInput) =>
    request<{ scheduleId: number }>('/scheduling/schedules', { method: 'POST', body: JSON.stringify(data) }),

  updateSchedule: (id: number, data: ScheduleInput) =>
    request<{ updated: boolean }>(`/scheduling/schedules/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  activateSchedule: (id: number) =>
    request<{ activated: boolean }>(`/scheduling/schedules/${id}/activate`, { method: 'PATCH' }),

  getSchedules: () => request<Schedule[]>('/scheduling/schedules'),

  deleteSchedule: (id: number) =>
    request<{ deactivated: boolean }>(`/scheduling/schedules/${id}`, { method: 'DELETE' }),

  generateTasks: (date?: string) =>
    request<{ generated: number; date: string }>('/scheduling/tasks/generate', {
      method: 'POST',
      body: JSON.stringify({ date }),
    }),

  getTasks: () => request<CollectionTask[]>('/scheduling/tasks'),

  startTask: (id: number) => request<{ started: boolean }>(`/scheduling/tasks/${id}/start`, { method: 'PATCH' }),

  completeTask: (
    id: number,
    records: { bin_id: number; weight_kg: number; fill_status_after: string }[],
    remarks?: string
  ) =>
    request<{ completed: boolean }>(`/scheduling/tasks/${id}/complete`, {
      method: 'POST',
      body: JSON.stringify({ records, remarks }),
    }),

  missTask: (id: number, remarks: string) =>
    request<{ missed: boolean }>(`/scheduling/tasks/${id}/miss`, { method: 'PATCH', body: JSON.stringify({ remarks }) }),

  assignTask: (id: number, workerId: number) =>
    request<{ assigned: boolean }>(`/scheduling/tasks/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ worker_id: workerId }),
    }),

  getSuggestedOrder: () => request<CollectionTask[]>('/scheduling/tasks/suggested-order'),

  // M5
  getDashboard: (from?: string, to?: string) =>
    request<{
      totalKg: number;
      weightByType: { waste_type: string; total_kg: number }[];
      weightByPoint: { point_name: string; total_kg: number }[];
      openReports: number;
      overdueTasks: number;
      avgResolutionHours: number;
    }>(`/reporting/dashboard${from && to ? `?from=${from}&to=${to}` : ''}`),

  // Fetch the monthly CSV with the auth header and return it as a Blob for download.
  exportCsv: async (month: string): Promise<Blob> => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_BASE}/reporting/export.csv?month=${month}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || `Export failed with status ${res.status}`);
    }
    return res.blob();
  },

  getTrends: (from?: string, to?: string) =>
    request<{
      weeks: { week: string; total_kg: number }[];
      flags: { point_name: string; week: string; total_kg: number; average_kg: number; percent: number }[];
    }>(`/reporting/trends${from && to ? `?from=${from}&to=${to}` : ''}`),

  getNotifications: (unreadOnly = false) =>
    request<Notification[]>(`/reporting/notifications${unreadOnly ? '?unread=1' : ''}`),

  getUnreadCount: () => request<{ count: number }>('/reporting/notifications/unread-count'),

  markNotificationRead: (id: number) =>
    request<{ updated: boolean }>(`/reporting/notifications/${id}/read`, { method: 'PATCH' }),

  markAllNotificationsRead: () =>
    request<{ updated: number }>('/reporting/notifications/read-all', { method: 'PATCH' }),

  // OPT-02
  getMap: () => request<MapPoint[]>('/map'),

  // M1 admin
  getUsers: (q: { q?: string; role?: string; status?: string; page?: number; pageSize?: number }) => {
    const p = new URLSearchParams();
    Object.entries(q).forEach(([k, v]) => v !== undefined && v !== '' && p.set(k, String(v)));
    return request<UserPage>(`/users?${p.toString()}`);
  },
  getWorkers: () => request<{ user_id: number; name: string }[]>('/users/workers'),

  createUser: (data: { name: string; email: string; role: Role; phone?: string }) =>
    request<{ userId: number }>('/users', { method: 'POST', body: JSON.stringify(data) }),

  setUserRole: (id: number, role: Role) =>
    request<{ updated: boolean }>(`/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),

  setUserStatus: (id: number, status: 'ACTIVE' | 'INACTIVE') =>
    request<{ updated: boolean }>(`/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

export interface Profile {
  user_id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  status: string;
  email_notify: number;
  created_at: string;
}

export interface UserPage {
  users: AppUser[];
  total: number;
  page: number;
  pages: number;
  pageSize: number;
}

export interface AppUser {
  user_id: number;
  name: string;
  email: string;
  role: Role;
  status: string;
}

export interface RecyclingPoint {
  point_id: number;
  name: string;
  building: string;
  area_description: string | null;
  latitude: number | null;
  longitude: number | null;
  is_active: number;
  bin_count?: number;
}

export interface Bin {
  bin_id: number;
  point_id: number;
  waste_type: string;
  capacity_litres: number;
  fill_status: string;
  qr_code: string;
  is_active: number;
}

export interface WasteReport {
  report_id: number;
  reporter_id: number;
  point_id: number;
  bin_id: number | null;
  category: string;
  description: string;
  priority: string;
  status: string;
  created_at: string;
  resolved_at: string | null;
  photo_path?: string | null;
  point_name?: string;
  bin_waste_type?: string | null;
  points_earned?: number | null;
}

export interface Schedule {
  schedule_id: number;
  point_id: number;
  point_name: string;
  building: string;
  waste_type: string | null;
  time_slot: string;
  is_active: number;
  days: string | null; // comma-separated day codes in week order, e.g. "MON,WED"
}

export interface ScheduleInput {
  point_id: number;
  waste_type: string;
  time_slot: string;
  days: string[];
}

export interface PointInput {
  name: string;
  building: string;
  area_description?: string;
  latitude: number;
  longitude: number;
}

export interface ReportDetail extends WasteReport {
  reporter_name: string;
  point_name: string;
  bin_waste_type: string | null;
  photo_path: string | null;
  duplicate_of_id: number | null;
}

export interface StatusLogEntry {
  log_id: number;
  old_status: string | null;
  new_status: string;
  changed_by: number | null;
  changed_by_name: string | null;
  changed_at: string;
}

export interface CollectionTask {
  task_id: number;
  point_id: number;
  worker_id: number | null;
  report_id?: number | null;
  waste_type: string | null;
  time_slot?: string | null;
  remarks?: string | null;
  scheduled_date: string;
  priority: string;
  status: string;
  point_name?: string;
  worker_name?: string | null;
  started_at?: string | null;
}

export interface Notification {
  notification_id: number;
  user_id: number;
  type: string;
  message: string;
  link: string | null;
  is_read: number;
  created_at: string;
}

export interface LeaderboardEntry {
  name: string;
  total_points: number;
  reports_resolved: number;
  rank: number;
  is_me: boolean;
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  me: { rank: number; total_points: number; reports_resolved: number; reports_to_next_rank: number | null } | null;
}

export interface MapPoint {
  point_id: number;
  name: string;
  building: string;
  latitude: number;
  longitude: number;
  bins: { bin_id: number; waste_type: string; fill_status: string }[];
  collectionStatusToday: string;
}
