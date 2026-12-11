import { ObjectId, WithId } from 'mongodb';
import type {
  BillingChannel,
  BillingComponent,
  BillingHistoryPayload,
  BillingHistoryRecord,
  BillingStatus,
  BillingSummary,
} from '../../src/types.js';
import { getBillingHistoryCollection } from './mongodb.js';

interface BillingHistoryDocument {
  _id?: ObjectId;
  docId: string;
  clientName: string;
  projectName: string;
  date: string;
  clientEmail?: string;
  recipientEmail?: string;
  logoPreset?: BillingHistoryRecord['logoPreset'];
  logoFileName?: string;
  customLogoUrl?: string;
  components: BillingComponent[];
  summary: BillingSummary;
  themeMode: 'dark' | 'light';
  channel: BillingChannel;
  status: BillingStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

const VALID_CHANNELS: BillingChannel[] = ['manual', 'pdf', 'email', 'whatsapp'];
const VALID_STATUSES: BillingStatus[] = ['saved', 'sent', 'paid'];

export class HttpError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function sanitizeComponents(rawComponents: unknown): BillingComponent[] {
  if (!Array.isArray(rawComponents) || rawComponents.length === 0) {
    throw new HttpError(400, 'At least one billing component is required');
  }

  return rawComponents.map((item: any, idx: number) => {
    const actualPrice = Math.max(0, Number(item?.actualPrice) || 0);
    const discount = Math.min(actualPrice, Math.max(0, Number(item?.discount) || 0));
    const finalPrice = Math.max(0, actualPrice - discount);
    return {
      id: typeof item?.id === 'string' && item.id.trim() ? item.id.trim() : `comp-${idx + 1}`,
      name: typeof item?.name === 'string' ? item.name.trim().slice(0, 200) : `Component ${idx + 1}`,
      actualPrice,
      discount,
      finalPrice,
    };
  });
}

function computeSummary(components: BillingComponent[]): BillingSummary {
  return components.reduce<BillingSummary>(
    (acc, item) => ({
      overallPrice: acc.overallPrice + item.actualPrice,
      totalDiscount: acc.totalDiscount + item.discount,
      finalPrice: acc.finalPrice + item.finalPrice,
    }),
    { overallPrice: 0, totalDiscount: 0, finalPrice: 0 }
  );
}

function sanitizeLogoUrl(url: unknown): string | undefined {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  // Avoid storing oversized inline base64 images inside MongoDB documents
  if (trimmed.startsWith('data:') && trimmed.length > 65536) {
    return undefined;
  }
  return trimmed.slice(0, 65536);
}

function serializeDocument(doc: WithId<BillingHistoryDocument>): BillingHistoryRecord {
  const { _id, ...rest } = doc;
  return {
    _id: _id.toString(),
    ...rest,
  };
}

export async function listBillingHistory(options?: {
  search?: string;
  status?: string;
  limit?: number;
}): Promise<BillingHistoryRecord[]> {
  const collection = await getBillingHistoryCollection<BillingHistoryDocument>();
  const query: Record<string, any> = {};

  const status = options?.status?.trim().toLowerCase();
  if (status && status !== 'all' && VALID_STATUSES.includes(status as BillingStatus)) {
    query.status = status;
  }

  const search = options?.search?.trim();
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    query.$or = [
      { clientName: pattern },
      { projectName: pattern },
      { docId: pattern },
      { recipientEmail: pattern },
      { clientEmail: pattern },
    ];
  }

  const parsedLimit = Math.min(200, Math.max(1, Number(options?.limit) || 100));
  const docs = await collection
    .find(query)
    .sort({ createdAt: -1 })
    .limit(parsedLimit)
    .toArray();

  return docs.map(serializeDocument);
}

export async function createBillingHistory(
  payload: BillingHistoryPayload
): Promise<BillingHistoryRecord> {
  if (!payload || typeof payload !== 'object') {
    throw new HttpError(400, 'Invalid billing history payload');
  }

  const clientName =
    typeof payload.clientName === 'string' && payload.clientName.trim()
      ? payload.clientName.trim().slice(0, 200)
      : 'Valued Client';
  const projectName =
    typeof payload.projectName === 'string' && payload.projectName.trim()
      ? payload.projectName.trim().slice(0, 200)
      : 'Autonomous Project';
  const date =
    typeof payload.date === 'string' && payload.date.trim()
      ? payload.date.trim().slice(0, 32)
      : new Date().toISOString().split('T')[0];

  const components = sanitizeComponents(payload.components);
  const summary = computeSummary(components);

  const channel: BillingChannel = VALID_CHANNELS.includes(payload.channel as BillingChannel)
    ? (payload.channel as BillingChannel)
    : 'manual';

  const defaultStatus: BillingStatus =
    channel === 'email' || channel === 'whatsapp' ? 'sent' : 'saved';

  const status: BillingStatus = VALID_STATUSES.includes(payload.status as BillingStatus)
    ? (payload.status as BillingStatus)
    : defaultStatus;

  const docId =
    typeof payload.docId === 'string' && payload.docId.trim()
      ? payload.docId.trim().slice(0, 64)
      : `NXH-${Math.abs(projectName.length * 37 + 1042)}`;

  const now = new Date().toISOString();

  const newDoc: BillingHistoryDocument = {
    docId,
    clientName,
    projectName,
    date,
    clientEmail:
      typeof payload.clientEmail === 'string' && payload.clientEmail.trim()
        ? payload.clientEmail.trim().slice(0, 200)
        : undefined,
    recipientEmail:
      typeof payload.recipientEmail === 'string' && payload.recipientEmail.trim()
        ? payload.recipientEmail.trim().slice(0, 200)
        : undefined,
    logoPreset: payload.logoPreset,
    logoFileName:
      typeof payload.logoFileName === 'string' && payload.logoFileName.trim()
        ? payload.logoFileName.trim().slice(0, 120)
        : undefined,
    customLogoUrl: sanitizeLogoUrl(payload.customLogoUrl),
    components,
    summary,
    themeMode: payload.themeMode === 'light' ? 'light' : 'dark',
    channel,
    status,
    notes:
      typeof payload.notes === 'string' && payload.notes.trim()
        ? payload.notes.trim().slice(0, 500)
        : undefined,
    createdAt: now,
    updatedAt: now,
  };

  const collection = await getBillingHistoryCollection<BillingHistoryDocument>();
  const result = await collection.insertOne(newDoc);

  return {
    _id: result.insertedId.toString(),
    ...newDoc,
  };
}

export async function updateBillingHistory(
  id: string,
  updates: { status?: BillingStatus; notes?: string }
): Promise<BillingHistoryRecord> {
  if (!id || !ObjectId.isValid(id)) {
    throw new HttpError(400, 'Valid record id is required');
  }

  const setFields: Partial<BillingHistoryDocument> = {
    updatedAt: new Date().toISOString(),
  };

  if (updates.status !== undefined) {
    if (!VALID_STATUSES.includes(updates.status)) {
      throw new HttpError(400, 'Invalid status value');
    }
    setFields.status = updates.status;
  }

  if (updates.notes !== undefined) {
    setFields.notes = typeof updates.notes === 'string' ? updates.notes.trim().slice(0, 500) : '';
  }

  const collection = await getBillingHistoryCollection<BillingHistoryDocument>();
  const updatedDoc = await collection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: setFields },
    { returnDocument: 'after' }
  );

  if (!updatedDoc) {
    throw new HttpError(404, 'Billing history record not found');
  }

  return serializeDocument(updatedDoc);
}

export async function deleteBillingHistory(id: string): Promise<{ deleted: true; id: string }> {
  if (!id || !ObjectId.isValid(id)) {
    throw new HttpError(400, 'Valid record id is required');
  }

  const collection = await getBillingHistoryCollection<BillingHistoryDocument>();
  const result = await collection.deleteOne({ _id: new ObjectId(id) });

  if (result.deletedCount === 0) {
    throw new HttpError(404, 'Billing history record not found');
  }

  return { deleted: true, id };
}
