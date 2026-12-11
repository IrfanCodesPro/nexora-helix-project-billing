import { Collection, Db, Document, MongoClient } from 'mongodb';
import dns from 'dns';

try {
  dns.setDefaultResultOrder('ipv4first');
} catch {
  // Ignored if not supported in node runtime
}

const DEFAULT_DB_NAME = 'nexora_helix_billing';
const COLLECTION_NAME = 'billing_history';

interface GlobalMongoCache {
  _nexoraMongoClientPromise?: Promise<MongoClient>;
  _nexoraMongoIndexReady?: boolean;
}

const globalCache = globalThis as unknown as GlobalMongoCache;

export function getMongoUri(): string | null {
  const directUri = process.env.MONGODB_URI?.trim();
  if (directUri) {
    return directUri;
  }

  const user = process.env.MONGODB_USERNAME?.trim();
  const pass = process.env.MONGODB_PASSWORD?.trim();
  if (user && pass) {
    return `mongodb+srv://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@cluster0.lrr4xzv.mongodb.net`;
  }

  return null;
}

export function isMongoConfigured(): boolean {
  return Boolean(getMongoUri());
}

export async function getMongoClient(): Promise<MongoClient> {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error('MONGODB_URI is not configured in environment variables');
  }

  if (!globalCache._nexoraMongoClientPromise) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      maxPoolSize: 10,
    });
    globalCache._nexoraMongoClientPromise = client.connect().catch((err) => {
      globalCache._nexoraMongoClientPromise = undefined;
      throw err;
    });
  }

  return globalCache._nexoraMongoClientPromise;
}

export async function getMongoDatabase(): Promise<Db> {
  const client = await getMongoClient();
  const dbName = process.env.MONGODB_DB_NAME?.trim() || DEFAULT_DB_NAME;
  return client.db(dbName);
}

export async function getBillingHistoryCollection<T extends Document = Document>(): Promise<Collection<T>> {
  const db = await getMongoDatabase();
  const collection = db.collection<T>(COLLECTION_NAME);

  if (!globalCache._nexoraMongoIndexReady) {
    globalCache._nexoraMongoIndexReady = true;
    try {
      await collection.createIndex({ createdAt: -1 });
      await collection.createIndex({ clientName: 1, projectName: 1 });
    } catch {
      // Non-fatal if index creation is skipped
    }
  }

  return collection;
}

export async function pingMongoDB(): Promise<{
  configured: boolean;
  connected: boolean;
  database: string;
  error?: string;
}> {
  const database = process.env.MONGODB_DB_NAME?.trim() || DEFAULT_DB_NAME;
  if (!isMongoConfigured()) {
    return {
      configured: false,
      connected: false,
      database,
      error: 'MONGODB_URI is not configured',
    };
  }

  try {
    const db = await getMongoDatabase();
    await db.command({ ping: 1 });
    return {
      configured: true,
      connected: true,
      database,
    };
  } catch (err: any) {
    return {
      configured: true,
      connected: false,
      database,
      error: err?.message || 'Unable to connect to MongoDB Atlas',
    };
  }
}
