import { randomUUID } from "crypto";

export function newId(): string {
  try {
    return randomUUID();
  } catch {
    return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  }
}

export function asString(value: unknown, max = 500): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function asInt(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

export function isEmail(value: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value);
}

export function cleanPagePath(value: unknown): string {
  const raw = asString(value, 500) || "/";
  let path = raw.split("#")[0];
  if (!path.startsWith("/")) path = "/" + path;
  // Never accept admin/agent/API paths into visitor tracking.
  const base = path.split("?")[0];
  if (base === "/admin" || base.startsWith("/admin/") || base === "/agent" || base.startsWith("/agent/") || base.startsWith("/api/")) {
    return "/";
  }
  return path.slice(0, 300);
}

export function safeTitle(value: unknown): string {
  return asString(value, 160).replace(/\s+/g, " ");
}

export function cleanVisitorId(value: unknown): string {
  const id = asString(value, 80);
  return /^[a-zA-Z0-9_-]{8,80}$/.test(id) ? id : newId();
}

export function getClientIp(headers: Headers): string {
  const candidates = [
    headers.get("cf-connecting-ip"),
    headers.get("x-vercel-forwarded-for"),
    headers.get("x-real-ip"),
    headers.get("x-forwarded-for"),
  ];
  for (const value of candidates) {
    if (!value) continue;
    const first = value.split(",")[0].trim();
    if (first) return first.slice(0, 64);
  }
  return "";
}

export type ParsedUa = { deviceType: "mobile" | "tablet" | "desktop"; browser: string; os: string };

export function parseUserAgent(uaInput: string | null | undefined): ParsedUa {
  const ua = uaInput || "";
  const isTablet = /ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua);
  const isMobile = /mobi|iphone|ipod|android.*mobile|windows phone|blackberry|opera mini/i.test(ua);
  const deviceType = isTablet ? "tablet" : isMobile ? "mobile" : "desktop";

  let browser = "Unknown browser";
  if (/edg\//i.test(ua)) browser = "Microsoft Edge";
  else if (/opr\/|opera/i.test(ua)) browser = "Opera";
  else if (/samsungbrowser/i.test(ua)) browser = "Samsung Internet";
  else if (/ucbrowser/i.test(ua)) browser = "UC Browser";
  else if (/firefox\/|fxios/i.test(ua)) browser = "Firefox";
  else if (/crios|chrome\//i.test(ua)) browser = "Chrome";
  else if (/safari\//i.test(ua)) browser = "Safari";
  else if (/msie|trident/i.test(ua)) browser = "Internet Explorer";

  let os = "Unknown OS";
  if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
  else if (/android/i.test(ua)) os = "Android";
  else if (/windows nt/i.test(ua)) os = "Windows";
  else if (/mac os x|macintosh/i.test(ua)) os = "macOS";
  else if (/cros/i.test(ua)) os = "ChromeOS";
  else if (/linux/i.test(ua)) os = "Linux";

  return { deviceType, browser, os };
}

export type GeoInfo = {
  country: string;
  region: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
};

const geoCache: Map<string, GeoInfo> = ((globalThis as unknown as { __rcGeoCache?: Map<string, GeoInfo> }).__rcGeoCache ??= new Map());

function isPublicIp(ip: string): boolean {
  if (!ip) return false;
  if (ip === "::1" || ip.startsWith("127.") || ip.startsWith("10.") || ip.startsWith("192.168.") || ip.startsWith("169.254.")) return false;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return false;
  if (ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("fe80")) return false;
  return /^[0-9a-fA-F:.]+$/.test(ip);
}

/**
 * Resolve a visitor's approximate location. Edge/CDN geo headers are used first (instant);
 * otherwise a public IP geolocation service is queried with a short timeout and cached.
 */
export async function resolveGeo(headers: Headers, ip: string): Promise<GeoInfo> {
  const h = (name: string) => (headers.get(name) || "").trim();
  const latRaw = h("x-vercel-ip-latitude") || h("cf-iplatitude");
  const lonRaw = h("x-vercel-ip-longitude") || h("cf-iplongitude");
  const headerGeo: GeoInfo = {
    country: h("x-vercel-ip-country") || h("cf-ipcountry") || h("x-country-code") || "",
    region: h("x-vercel-ip-country-region") || h("cf-region") || "",
    city: h("x-vercel-ip-city") || h("cf-ipcity") || "",
    latitude: latRaw && Number.isFinite(Number(latRaw)) ? Number(latRaw) : null,
    longitude: lonRaw && Number.isFinite(Number(lonRaw)) ? Number(lonRaw) : null,
  };
  if (headerGeo.city || headerGeo.country) {
    try {
      headerGeo.city = decodeURIComponent(headerGeo.city);
      headerGeo.region = decodeURIComponent(headerGeo.region);
    } catch {
      /* keep raw */
    }
    return headerGeo;
  }
  if (!isPublicIp(ip)) return headerGeo;
  const hit = geoCache.get(ip);
  if (hit) return hit;
  try {
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country,region,city,latitude,longitude`, {
      cache: "no-store",
      signal: AbortSignal.timeout(2600),
      headers: { Accept: "application/json" },
    });
    if (res.ok) {
      const data = (await res.json()) as {
        success?: boolean;
        country?: string;
        region?: string;
        city?: string;
        latitude?: number;
        longitude?: number;
      };
      if (data.success !== false) {
        const geo: GeoInfo = {
          country: asString(data.country, 80),
          region: asString(data.region, 80),
          city: asString(data.city, 80),
          latitude: typeof data.latitude === "number" ? data.latitude : null,
          longitude: typeof data.longitude === "number" ? data.longitude : null,
        };
        if (geoCache.size > 2000) geoCache.clear();
        geoCache.set(ip, geo);
        return geo;
      }
    }
  } catch {
    /* geolocation is best-effort */
  }
  return headerGeo;
}

export function requestOrigin(req: Request): string {
  const h = req.headers;
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.includes("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

export function maskIp(ip: string): string {
  if (!ip) return "";
  if (ip.includes(".")) {
    const parts = ip.split(".");
    return parts.length === 4 ? `${parts[0]}.${parts[1]}.${parts[2]}.x` : ip;
  }
  return ip;
}

export function timeAgoShort(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return "";
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return "";
  const diff = Math.max(0, Math.floor((now - t) / 1000));
  if (diff < 5) return "just now";
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}
