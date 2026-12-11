import {
  createBillingHistory,
  deleteBillingHistory,
  HttpError,
  listBillingHistory,
  updateBillingHistory,
} from './_lib/billingHistoryService.js';
import { pingMongoDB } from './_lib/mongodb.js';

function parseBody(body: unknown): any {
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body || {};
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    if (req.method === 'GET') {
      const search = typeof req.query?.search === 'string' ? req.query.search : undefined;
      const status = typeof req.query?.status === 'string' ? req.query.status : undefined;
      const limit = req.query?.limit ? Number(req.query.limit) : undefined;
      const checkDb = req.query?.check === '1';

      const [records, dbStatus] = await Promise.all([
        listBillingHistory({ search, status, limit }),
        checkDb ? pingMongoDB() : Promise.resolve(null),
      ]);

      return res.status(200).json({
        success: true,
        records,
        ...(dbStatus ? { db: dbStatus } : {}),
      });
    }

    if (req.method === 'POST') {
      const body = parseBody(req.body);
      const record = await createBillingHistory(body);
      return res.status(201).json({
        success: true,
        record,
      });
    }

    if (req.method === 'PATCH') {
      const body = parseBody(req.body);
      const id =
        (typeof req.query?.id === 'string' && req.query.id) ||
        (typeof body?.id === 'string' && body.id) ||
        '';
      const record = await updateBillingHistory(id, {
        status: body?.status,
        notes: body?.notes,
      });
      return res.status(200).json({
        success: true,
        record,
      });
    }

    if (req.method === 'DELETE') {
      const body = parseBody(req.body);
      const id =
        (typeof req.query?.id === 'string' && req.query.id) ||
        (typeof body?.id === 'string' && body.id) ||
        '';
      const result = await deleteBillingHistory(id);
      return res.status(200).json({
        success: true,
        ...result,
      });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (error: any) {
    if (error instanceof HttpError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    console.error('Billing history API error:', error);
    const message = error?.message || 'Database request failed';
    const isConnectionError =
      message.includes('MONGODB_URI') ||
      message.includes('Server selection') ||
      message.includes('ECONNREFUSED') ||
      message.includes('ENOTFOUND') ||
      message.includes('authentication failed');

    return res.status(isConnectionError ? 503 : 500).json({
      error: isConnectionError ? 'MongoDB Atlas connection unavailable' : 'Billing history operation failed',
      details: message,
    });
  }
}
