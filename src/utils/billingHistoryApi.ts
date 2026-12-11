import {
  BillingHistoryPayload,
  BillingHistoryRecord,
  BillingStatus,
} from '../types';

export interface DbHealthStatus {
  configured: boolean;
  connected: boolean;
  database: string;
  error?: string;
}

export async function fetchBillingHistory(params?: {
  search?: string;
  status?: string;
  check?: boolean;
}): Promise<{ records: BillingHistoryRecord[]; db?: DbHealthStatus }> {
  const query = new URLSearchParams();
  if (params?.search?.trim()) query.set('search', params.search.trim());
  if (params?.status && params.status !== 'all') query.set('status', params.status);
  if (params?.check) query.set('check', '1');

  const qs = query.toString();
  const response = await fetch(`/api/billing-history${qs ? `?${qs}` : ''}`);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.details || data.error || 'Failed to load billing history');
  }

  return {
    records: data.records || [],
    db: data.db,
  };
}

export async function saveBillingHistoryRecord(
  payload: BillingHistoryPayload
): Promise<BillingHistoryRecord> {
  const response = await fetch('/api/billing-history', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.details || data.error || 'Failed to save billing history');
  }

  return data.record;
}

export async function updateBillingHistoryStatus(
  id: string,
  status: BillingStatus
): Promise<BillingHistoryRecord> {
  const response = await fetch(`/api/billing-history?id=${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, status }),
  });
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.details || data.error || 'Failed to update billing status');
  }

  return data.record;
}

export async function deleteBillingHistoryRecord(id: string): Promise<void> {
  const response = await fetch(`/api/billing-history?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id }),
  });
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.details || data.error || 'Failed to delete billing record');
  }
}
