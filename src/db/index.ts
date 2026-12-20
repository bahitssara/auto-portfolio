import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

// Local file by default (self-hosting). Set DATABASE_URL to a libsql:// URL
// (e.g. Turso) plus DATABASE_AUTH_TOKEN for serverless / multi-instance setups.
const client = createClient({
  url: process.env.DATABASE_URL ?? "file:./data/portfolio.db",
  authToken: process.env.DATABASE_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });
