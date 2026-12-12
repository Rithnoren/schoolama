import { z } from "zod";
import { RequestError } from "./database";

export async function readInput<T extends z.ZodType>(request: Request, schema: T) {
  const contentType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    throw new RequestError("Content-Type must be application/json.", 415);
  }
  let value: unknown;
  try {
    value = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) throw new RequestError("Invalid JSON.", 400);
    throw error;
  }
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new RequestError(parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; "), 400);
  }
  return parsed.data;
}

export async function routeId(context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) throw new RequestError("Invalid record ID.", 400);
  return id;
}
