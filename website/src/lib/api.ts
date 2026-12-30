export interface ReleaseInfo {
  id?: number;
  app: string;
  packageId: string;
  version: string;
  versionCode: number;
  minAndroid: string;
  abi: string;
  apkUrl: string;
  mirrorUrl: string | null;
  apkFilename: string;
  sizeBytes: number;
  sha256: string;
  releasedAt: string;
  mandatory: boolean;
  isLatest: boolean;
  changelog: string[];
  createdAt?: string;
}

export type ReviewCategory = 'review' | 'feature' | 'bug';
export type ReviewStatus = 'visible' | 'hidden';

export interface ReviewItem {
  id: number;
  author: string;
  category: ReviewCategory;
  rating: number | null;
  deviceModel: string | null;
  appVersion: string;
  message: string;
  status: ReviewStatus;
  createdAt: string;
}

export interface ReviewSummary {
  totalVisible: number;
  reviewCount: number;
  featureCount: number;
  bugCount: number;
  avgRating: number | null;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'open' | 'archived';
  createdAt: string;
}

export interface AdminOverview {
  totalDownloads: number;
  totalReviews: number;
  visibleReviews: number;
  hiddenReviews: number;
  avgRating: number | null;
  openMessages: number;
  latestVersion: string;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

export async function fetchLatestVersion(): Promise<ReleaseInfo> {
  try {
    const res = await fetch(apiUrl('/api/version'), { headers: { Accept: 'application/json' } });
    if (res.ok) {
      return (await res.json()) as ReleaseInfo;
    }
  } catch {
    // Fall through to static version.json manifest when hosted statically or API is offline.
  }
  const fallback = await fetch('/version.json', { headers: { Accept: 'application/json' } });
  if (!fallback.ok) {
    throw new Error('Could not load release metadata.');
  }
  return (await fallback.json()) as ReleaseInfo;
}

export async function fetchReleases(): Promise<ReleaseInfo[]> {
  try {
    const res = await fetch(apiUrl('/api/releases'), { headers: { Accept: 'application/json' } });
    if (res.ok) {
      const data = (await res.json()) as { releases: ReleaseInfo[] };
      return data.releases;
    }
  } catch {
    // Fall back to latest static manifest
  }
  const latest = await fetchLatestVersion();
  return [latest];
}

export function trackDownload(version: string, source: 'primary' | 'mirror'): void {
  fetch(apiUrl('/api/downloads/track'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ version, source }),
    keepalive: true,
  }).catch(() => {
    // Non-blocking analytics call
  });
}

export async function fetchReviews(category: 'all' | ReviewCategory = 'all'): Promise<{
  reviews: ReviewItem[];
  summary: ReviewSummary;
}> {
  const qs = category === 'all' ? '' : `?category=${encodeURIComponent(category)}`;
  const res = await fetch(apiUrl(`/api/reviews${qs}`), { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error('Could not load community feedback.');
  }
  return (await res.json()) as { reviews: ReviewItem[]; summary: ReviewSummary };
}

export async function submitReview(payload: {
  author: string;
  category: ReviewCategory;
  rating: number | null;
  deviceModel: string;
  appVersion: string;
  message: string;
  website?: string;
}): Promise<ReviewItem> {
  const res = await fetch(apiUrl('/api/reviews'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string; review?: ReviewItem };
  if (!res.ok || !data.review) {
    throw new Error(data.error || 'Could not post feedback right now.');
  }
  return data.review;
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}): Promise<void> {
  const res = await fetch(apiUrl('/api/contact'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Could not send message right now.');
  }
}

// ---------- Admin API ----------

async function adminFetch<T>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(apiUrl(path), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init.headers || {}),
    },
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function fetchAdminOverview(token: string): Promise<AdminOverview> {
  return adminFetch<AdminOverview>('/api/admin/overview', token);
}

export function fetchAdminReviews(
  token: string,
  status: 'all' | ReviewStatus = 'all'
): Promise<{ reviews: ReviewItem[] }> {
  const qs = status === 'all' ? '' : `?status=${status}`;
  return adminFetch<{ reviews: ReviewItem[] }>(`/api/admin/reviews${qs}`, token);
}

export function updateAdminReviewStatus(
  token: string,
  id: number,
  status: ReviewStatus
): Promise<{ ok: boolean }> {
  return adminFetch<{ ok: boolean }>(`/api/admin/reviews/${id}/status`, token, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function deleteAdminReview(token: string, id: number): Promise<{ ok: boolean }> {
  return adminFetch<{ ok: boolean }>(`/api/admin/reviews/${id}`, token, {
    method: 'DELETE',
  });
}

export function fetchAdminReleases(token: string): Promise<{ releases: ReleaseInfo[] }> {
  return adminFetch<{ releases: ReleaseInfo[] }>('/api/admin/releases', token);
}

export function createAdminRelease(
  token: string,
  payload: Omit<ReleaseInfo, 'id' | 'app' | 'packageId' | 'createdAt'>
): Promise<{ release: ReleaseInfo }> {
  return adminFetch<{ release: ReleaseInfo }>('/api/admin/releases', token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function setAdminLatestRelease(token: string, id: number): Promise<{ ok: boolean }> {
  return adminFetch<{ ok: boolean }>(`/api/admin/releases/${id}/latest`, token, {
    method: 'PATCH',
  });
}

export function deleteAdminRelease(token: string, id: number): Promise<{ ok: boolean }> {
  return adminFetch<{ ok: boolean }>(`/api/admin/releases/${id}`, token, {
    method: 'DELETE',
  });
}

export function fetchAdminMessages(token: string): Promise<{ messages: ContactMessage[] }> {
  return adminFetch<{ messages: ContactMessage[] }>('/api/admin/messages', token);
}

export function updateAdminMessageStatus(
  token: string,
  id: number,
  status: 'open' | 'archived'
): Promise<{ ok: boolean }> {
  return adminFetch<{ ok: boolean }>(`/api/admin/messages/${id}/status`, token, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export interface AdminAuditLog {
  id: number;
  action: string;
  targetType: string;
  targetId: number | null;
  details: Record<string, unknown> | null;
  ipHash: string | null;
  createdAt: string;
}

export function deleteAdminMessage(token: string, id: number): Promise<{ ok: boolean }> {
  return adminFetch<{ ok: boolean }>(`/api/admin/messages/${id}`, token, {
    method: 'DELETE',
  });
}

export function fetchAdminAuditLogs(token: string): Promise<{ logs: AdminAuditLog[] }> {
  return adminFetch<{ logs: AdminAuditLog[] }>('/api/admin/audit-logs', token);
}
