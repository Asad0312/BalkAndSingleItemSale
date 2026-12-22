/**
 * Shared constants and validators for homepage video ads.
 * Safe to import from both client and server code.
 */

export const AD_VIDEO_MAX_BYTES = 100 * 1024 * 1024;
export const AD_VIDEO_LOCAL_PREFIX = "/api/ad-media/";

export const AD_VIDEO_MIME_EXTENSIONS: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
  "video/ogg": "ogv",
  "video/x-m4v": "m4v",
};

export const AD_VIDEO_ALLOWED_TYPES = Object.keys(AD_VIDEO_MIME_EXTENSIONS);

export const AD_VIDEO_ACCEPT =
  ".mp4,.webm,.mov,.ogv,.m4v,video/mp4,video/webm,video/quicktime,video/ogg,video/x-m4v";

const ALLOWED_EXTENSIONS = ["mp4", "webm", "mov", "ogv", "m4v"];

export function isAllowedAdVideoMime(type: string) {
  return Object.prototype.hasOwnProperty.call(AD_VIDEO_MIME_EXTENSIONS, type);
}

export function isAllowedAdVideoFilename(name: string) {
  const ext = name.split(".").pop()?.toLowerCase();
  return Boolean(ext && ALLOWED_EXTENSIONS.includes(ext));
}

/** Infers the video MIME type from its filename extension. */
export function adVideoMimeFromFilename(name: string): string | null {
  const ext = name.split(".").pop()?.toLowerCase();
  if (!ext) return null;
  const match = Object.entries(AD_VIDEO_MIME_EXTENSIONS).find(([, value]) => value === ext);
  return match ? match[0] : null;
}

/**
 * Some browsers/OS setups report an empty or generic MIME type for video
 * files (especially .mov / .m4v). Accept the declared type when allowed, and
 * otherwise fall back to the filename extension.
 */
export function resolveAdVideoMime(fileName: string, declaredType: string) {
  const type = declaredType.trim().toLowerCase();
  if (isAllowedAdVideoMime(type)) return type;
  return adVideoMimeFromFilename(fileName);
}

/** Accepts HTTPS links or locally uploaded ad media paths. Blocks javascript:, data:, etc. */
export function isSafeVideoUrl(value: string) {
  if (!value || value.length > 2000) return false;
  if (value.startsWith(AD_VIDEO_LOCAL_PREFIX)) {
    return /^\/api\/ad-media\/[A-Za-z0-9._-]+$/.test(value);
  }
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

/** Ad button link: HTTPS URL or an internal site path. */
export function isSafeAdLink(value: string) {
  if (!value || value.length > 500) return false;
  if (value.startsWith("/")) {
    return (
      !value.startsWith("//") &&
      !value.includes("\\") &&
      !/[\u0000-\u001f\u007f]/.test(value)
    );
  }
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function videoMimeForFilename(name: string) {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "webm") return "video/webm";
  if (ext === "mov") return "video/quicktime";
  if (ext === "ogv" || ext === "ogg") return "video/ogg";
  if (ext === "m4v") return "video/x-m4v";
  return "video/mp4";
}

const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;
const EXPIRY_MIN_DATE = "2000-01-01";
const EXPIRY_MAX_DATE = "2100-12-31";

/** Converts a stored expiry instant to the YYYY-MM-DD date shown in admin (Pakistan time). */
export function expiryDateToInput(date: Date | string | null | undefined) {
  if (!date) return "";
  const value = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return "";
  return new Date(value.getTime() + PKT_OFFSET_MS).toISOString().slice(0, 10);
}

/**
 * Parses an admin expiry date. Ads stay live through the end of the chosen day
 * in Pakistan time (UTC+5); an empty value means no expiry.
 */
export function parseExpiryDateInput(
  raw: string
): { ok: true; value: Date | null } | { ok: false } {
  const value = raw.trim();
  if (!value) return { ok: true, value: null };
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value < EXPIRY_MIN_DATE ||
    value > EXPIRY_MAX_DATE
  ) {
    return { ok: false };
  }
  const parsed = new Date(`${value}T23:59:59.999+05:00`);
  if (Number.isNaN(parsed.getTime()) || expiryDateToInput(parsed) !== value) {
    return { ok: false };
  }
  return { ok: true, value: parsed };
}

export function formatAdExpiryDate(date: Date | string | null | undefined) {
  if (!date) return "";
  const value = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return "";
  return new Intl.DateTimeFormat("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Karachi",
  }).format(value);
}

export function isAdExpired(
  expiresAt: Date | string | null | undefined,
  now = new Date()
) {
  if (!expiresAt) return false;
  const value = typeof expiresAt === "string" ? new Date(expiresAt) : expiresAt;
  return !Number.isNaN(value.getTime()) && value.getTime() <= now.getTime();
}
