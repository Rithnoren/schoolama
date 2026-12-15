export async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
    cache: options?.method && options.method !== "GET" ? "no-store" : "default",
  });
  if (!response.ok) {
    if (response.headers.get("content-type")?.includes("application/json")) {
      const body: { error?: string } = await response.json();
      throw new Error(body.error || `Request failed (${response.status}).`);
    }
    throw new Error(`Request failed (${response.status}).`);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}
