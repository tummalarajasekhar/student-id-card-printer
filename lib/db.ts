import { Pool } from "@neondatabase/serverless";

// Cache the database connection pool in development
// This prevents Next.js HMR (Hot Module Replacement) from opening too many connections
const globalForDb = global as unknown as { pool: Pool };

export const pool =
  globalForDb.pool ||
  new Pool({
    connectionString: process.env.DATABASE_URL,
  });

if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;

/**
 * A helper function to execute queries easily.
 * For transactions, you should use `pool.connect()` to get a dedicated client.
 */
export const query = async (text: string, params?: any[]) => {
  return pool.query(text, params);
};