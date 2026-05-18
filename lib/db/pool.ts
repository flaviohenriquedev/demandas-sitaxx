import { Pool } from "pg";
import { getServerEnv } from "@/lib/config/env";

declare global {
  // eslint-disable-next-line no-var
  var pgPool: Pool | undefined;
}

export function getPool(): Pool {
  if (!global.pgPool) {
    const env = getServerEnv();
    global.pgPool = new Pool({
      host: env.DB_HOST,
      port: env.DB_PORT,
      database: env.DB_NAME,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
      max: 10,
      idleTimeoutMillis: 30_000,
    });
  }
  return global.pgPool;
}
