type SqlError = {
  kind?: string;
  sqlState?: string;
  cause?: unknown;
};

export class RequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

function sqlState(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;
  const candidate = error as SqlError;
  if (candidate.kind === "sql_query" && candidate.sqlState) return candidate.sqlState;
  return sqlState(candidate.cause);
}

export function errorResponse(error: unknown) {
  if (error instanceof RequestError) {
    return Response.json({ error: error.message }, { status: error.status });
  }

  const state = sqlState(error);
  if (state === "23505") {
    return Response.json(
      { error: "A record with the same unique value already exists." },
      { status: 409 },
    );
  }
  if (state === "23503") {
    return Response.json(
      { error: "This record is referenced by other records and cannot be changed." },
      { status: 409 },
    );
  }

  console.error("Database request failed:", error);
  return Response.json({ error: "Database request failed." }, { status: 500 });
}
