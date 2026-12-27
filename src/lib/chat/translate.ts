import { LANGUAGES, LANGUAGE_BY_CODE } from "../languages";

type CacheGlobal = { __rcTranslateCache?: Map<string, string> };
const g = globalThis as unknown as CacheGlobal;
const cache: Map<string, string> = (g.__rcTranslateCache ??= new Map());
const MAX_CACHE = 5000;

/** Normalise a language tag to one of the 80+ languages supported by Recoverly. */
export function normalizeChatLanguage(code: string | null | undefined): string {
  const raw = String(code || "").trim();
  if (!raw) return "en";
  if (LANGUAGE_BY_CODE.has(raw)) return raw;
  const lower = raw.toLowerCase();
  if (lower === "zh" || lower.startsWith("zh-hans") || lower === "zh_cn") return "zh-CN";
  if (lower.startsWith("zh-hant") || lower === "zh_tw" || lower === "zh-hk") return "zh-TW";
  if (lower === "pt-br" || lower.startsWith("pt-")) return "pt";
  const exact = LANGUAGES.find((l) => l.code.toLowerCase() === lower);
  if (exact) return exact.code;
  const base = lower.split("-")[0];
  const baseMatch = LANGUAGES.find((l) => l.code.toLowerCase() === base);
  return baseMatch?.code || "en";
}

export function languageLabel(code: string): string {
  const lang = LANGUAGE_BY_CODE.get(normalizeChatLanguage(code));
  return lang ? `${lang.flag} ${lang.native}` : "🇬🇧 English";
}

export function languageName(code: string): string {
  return LANGUAGE_BY_CODE.get(normalizeChatLanguage(code))?.name || "English";
}

function extract(data: unknown): string {
  if (!Array.isArray(data)) return "";
  if (typeof data[0] === "string") return data[0];
  if (Array.isArray(data[0])) {
    return (data[0] as unknown[])
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : ""))
      .join("");
  }
  return "";
}

function splitForTranslation(text: string, max = 850): string[] {
  if (text.length <= max) return [text];
  const parts: string[] = [];
  let rest = text;
  while (rest.length > max) {
    let cut = rest.lastIndexOf("\n", max);
    if (cut < max * 0.5) cut = rest.lastIndexOf(". ", max);
    if (cut < max * 0.5) cut = rest.lastIndexOf(" ", max);
    if (cut < max * 0.5) cut = max;
    parts.push(rest.slice(0, cut + (rest[cut] === "." || rest[cut] === "\n" ? 1 : 0)).trim());
    rest = rest.slice(cut + (rest[cut] === "." || rest[cut] === "\n" ? 1 : 0)).trim();
  }
  if (rest) parts.push(rest);
  return parts.filter(Boolean);
}

async function translateChunk(text: string, tl: string, sl: string): Promise<string | null> {
  const q = encodeURIComponent(text);
  const code = encodeURIComponent(tl);
  const src = encodeURIComponent(sl);
  const endpoints = [
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${src}&tl=${code}&dt=t&q=${q}`,
    `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${src}&tl=${code}&q=${q}`,
    `https://translate.google.com/translate_a/single?client=gtx&sl=${src}&tl=${code}&dt=t&q=${q}`,
  ];
  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0 RecoverlyLiveChat/2.0" },
        cache: "no-store",
        signal: AbortSignal.timeout(6500),
      });
      if (!res.ok) continue;
      const out = extract(await res.json()).trim();
      if (out) return out;
    } catch {
      /* try next endpoint */
    }
  }
  return null;
}

/** Translate text between languages. Falls back to the original text when no provider is reachable. */
export async function translateText(text: string, tlInput: string, slInput = "auto"): Promise<string> {
  const source = String(text ?? "");
  const tl = normalizeChatLanguage(tlInput);
  const sl = slInput === "auto" ? "auto" : normalizeChatLanguage(slInput);
  if (!source.trim()) return source;
  if (tl === sl) return source;
  if (tl === "en" && sl === "en") return source;
  // Never send very long messages to the public endpoint — translate in bounded chunks.
  const chunks = splitForTranslation(source.slice(0, 6000));
  const out: string[] = [];
  for (const chunk of chunks) {
    const key = `${sl}:${tl}:${chunk}`;
    const hit = cache.get(key);
    if (hit !== undefined) {
      out.push(hit);
      continue;
    }
    if (/^[\d\s.,:%$€£¥+\-/()#&]+$/.test(chunk) || /^https?:\/\/\S+$/.test(chunk)) {
      out.push(chunk);
      continue;
    }
    const translated = await translateChunk(chunk, tl, sl);
    if (translated) {
      if (cache.size > MAX_CACHE) cache.clear();
      cache.set(key, translated);
      out.push(translated);
    } else {
      out.push(chunk);
    }
  }
  return out.join(" ").replace(/\s+([,.!?;:])/g, "$1").trim();
}

export async function translateBatch(texts: string[], tlInput: string, slInput = "auto"): Promise<string[]> {
  const tl = normalizeChatLanguage(tlInput);
  const sl = slInput === "auto" ? "auto" : normalizeChatLanguage(slInput);
  if (tl === sl) return texts;
  const results: string[] = new Array(texts.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(4, texts.length) }, async () => {
    while (cursor < texts.length) {
      const idx = cursor;
      cursor += 1;
      const text = texts[idx];
      if (!text?.trim()) {
        results[idx] = text ?? "";
        continue;
      }
      try {
        results[idx] = await translateText(text, tl, sl);
      } catch {
        results[idx] = text;
      }
    }
  });
  await Promise.all(workers);
  return results;
}

/** Translate into the visitor's language. Returns translation metadata for persistence. */
export async function translateForVisitor(
  englishText: string,
  visitorLanguage: string,
): Promise<{ text: string; translated: boolean; error: string }> {
  const lang = normalizeChatLanguage(visitorLanguage);
  if (lang === "en") return { text: englishText, translated: false, error: "" };
  try {
    const translated = await translateText(englishText, lang, "en");
    const ok = Boolean(translated.trim()) && translated.trim() !== englishText.trim();
    return { text: ok ? translated : englishText, translated: ok, error: ok ? "" : "Translation unavailable" };
  } catch {
    return { text: englishText, translated: false, error: "Translation unavailable" };
  }
}

/** Translate a visitor message into English for agents and the AI engine. */
export async function translateToEnglish(text: string, sourceLanguage: string): Promise<{ text: string; translated: boolean }> {
  const lang = normalizeChatLanguage(sourceLanguage);
  if (lang === "en") return { text, translated: false };
  try {
    const translated = await translateText(text, "en", lang);
    const ok = Boolean(translated.trim()) && translated.trim() !== text.trim();
    return { text: ok ? translated : text, translated: ok };
  } catch {
    return { text, translated: false };
  }
}
