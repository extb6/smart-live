import { NextResponse } from "next/server";

export function ok<T extends Record<string, unknown>>(data: T, status = 200): NextResponse {
  return NextResponse.json({ ok: true, ...data }, { status });
}

export function fail(message: string, status = 400, extra: Record<string, unknown> = {}): NextResponse {
  return NextResponse.json({ ok: false, error: message, ...extra }, { status });
}

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T> {
  try {
    const data = await req.json();
    return (data && typeof data === "object" ? data : {}) as T;
  } catch {
    return {} as T;
  }
}

const buckets: Map<string, number[]> = ((globalThis as unknown as { __rcChatRate?: Map<string, number[]> }).__rcChatRate ??= new Map());

/** Small in-memory rate limiter for public widget endpoints. Returns true when the call is allowed. */
export function allowRate(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const list = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    buckets.set(key, list);
    return false;
  }
  list.push(now);
  buckets.set(key, list);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      if (!v.length || now - v[v.length - 1] > windowMs) buckets.delete(k);
    }
  }
  return true;
}
