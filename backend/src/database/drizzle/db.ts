import { drizzle } from "drizzle-orm/node-postgres";
import { config } from "./db.keys";
import { Pool } from "pg";
import * as schema from "./schema";
import * as relations from "./relations";

const pool = new Pool({
    host: config.DB_HOST,
    port: config.DB_PORT,
    user: config.DB_USERNAME,
    database: config.DB_NAME,
    password: config.DB_PASSWORD,
});

pool.on('connect', () => {
  console.log('✅ PostgreSQL connected');
});

pool.on('release', () => {
  console.log('✅ PostgreSQL released');
})

export const db = drizzle(pool, { schema: { ...schema, ...relations } });