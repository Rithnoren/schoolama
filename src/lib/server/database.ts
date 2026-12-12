import "server-only";
import { Pool, type PoolClient } from "pg";

const globalForDatabase = globalThis as typeof globalThis & {
  schoolPool?: Pool;
};

export function getPool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");
  if (!globalForDatabase.schoolPool) {
    globalForDatabase.schoolPool = new Pool({ connectionString: process.env.DATABASE_URL });
  }
  return globalForDatabase.schoolPool;
}

export class RequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function transaction<T>(work: (client: PoolClient) => Promise<T>) {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export function errorResponse(error: unknown) {
  if (error instanceof RequestError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof Error && "code" in error) {
    if (error.code === "23505") {
      return Response.json(
        { error: "A record with the same unique value already exists." },
        { status: 409 },
      );
    }
    if (error.code === "23503") {
      return Response.json(
        { error: "This record is referenced by other records and cannot be changed." },
        { status: 409 },
      );
    }
  }
  console.error("Database request failed:", error);
  return Response.json({ error: "Database request failed." }, { status: 500 });
}
