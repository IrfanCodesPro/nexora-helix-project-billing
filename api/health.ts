import { isMongoConfigured, pingMongoDB } from './_lib/mongodb.js';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const shouldPing = req.query?.db === '1';
  const dbStatus = shouldPing ? await pingMongoDB() : null;

  return res.status(200).json({
    status: 'ok',
    service: 'Nexora Helix Billing Engine',
    whatsapp: '+91 7200621273',
    mongodb: isMongoConfigured() ? 'configured' : 'not_configured',
    ...(dbStatus ? { db: dbStatus } : {}),
  });
}
